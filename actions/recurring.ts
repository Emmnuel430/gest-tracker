'use server';

import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';
import { RecurringRuleSchema } from '@/lib/validations';
import { ActionResponse } from '@/types/transaction';
import { getErrorMessage } from '@/lib/utils';
import {
  resolveDueDate,
  getTodayInTimeZone,
  formatCurrentMonthISO,
  classifyMonthlyRecurringRule,
  RecurringUrgency,
} from '@/lib/recurring';

export interface RecurringRuleItem {
  id: string;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  amount: number;
  category: string;
  categoryId?: string | null;
  payment: string;
  walletId?: string | null;
  dayOfMonth: number;
  frequency: 'MONTHLY' | 'WEEKLY' | 'YEARLY';
  note?: string | null;
  isActive: boolean;
  remindersEnabled: boolean;
  lastProcessedMonth?: string | null;
  createdAt: string;
  dueDateISO?: string;
  daysUntilDue?: number;
  urgency?: RecurringUrgency;
  relativeLabel?: string;
  isUrgentForHome?: boolean;
}

function revalidateRecurringPaths() {
  revalidatePath('/');
  revalidatePath('/app');
  revalidatePath('/recurrences');
  revalidatePath('/gestion');
  revalidatePath('/budgets');
  revalidatePath('/portefeuilles');
  revalidatePath('/historique');
}

/**
 * Récupère toutes les règles récurrentes de l'utilisateur
 */
export async function getRecurringRulesAction(): Promise<ActionResponse<RecurringRuleItem[]>> {
  try {
    const user = await getAuthenticatedUser();

    if (!prisma?.recurringRule?.findMany) {
      return { success: true, data: [] };
    }

    const rules = await prisma.recurringRule.findMany({
      where: { userId: user.id },
      orderBy: { dayOfMonth: 'asc' },
    });

    return {
      success: true,
      data: rules.map((r) => ({
        id: r.id,
        type: r.type,
        amount: Number(r.amount),
        category: r.category,
        categoryId: r.categoryId,
        payment: r.payment,
        walletId: r.walletId,
        dayOfMonth: r.dayOfMonth,
        frequency: r.frequency,
        note: r.note,
        isActive: r.isActive,
        remindersEnabled: r.remindersEnabled,
        lastProcessedMonth: r.lastProcessedMonth,
        createdAt: r.createdAt.toISOString(),
      })),
    };
  } catch (error: unknown) {
    console.error('Erreur getRecurringRulesAction :', error);
    return {
      success: false,
      error: getErrorMessage(error) || 'Impossible de récupérer les règles récurrentes',
    };
  }
}

/**
 * Enregistre ou met à jour une règle récurrente
 */
export async function upsertRecurringRuleAction(rawData: unknown): Promise<ActionResponse> {
  try {
    const user = await getAuthenticatedUser();
    const parseResult = RecurringRuleSchema.safeParse(rawData);

    if (!parseResult.success) {
      return {
        success: false,
        error: parseResult.error.issues[0]?.message || 'Données invalides',
      };
    }

    const {
      id,
      type,
      amount,
      category,
      payment,
      dayOfMonth,
      frequency,
      note,
      isActive,
      remindersEnabled,
      categoryId,
      walletId,
    } = parseResult.data;

    if (id) {
      const existingRule = await prisma.recurringRule.findFirst({
        where: { id, userId: user.id },
      });
      if (!existingRule) {
        return { success: false, error: 'Règle récurrente introuvable ou non autorisée' };
      }
    }

    let resolvedCategoryId = categoryId || null;
    if (resolvedCategoryId) {
      const cat = await prisma.category.findUnique({ where: { id: resolvedCategoryId } });
      if (!cat || cat.userId !== user.id) {
        return { success: false, error: 'Catégorie non autorisée' };
      }
      if (cat.kind !== 'BOTH' && cat.kind !== type) {
        return { success: false, error: 'Catégorie incompatible avec ce type d’opération' };
      }
    } else if (category) {
      const cat = await prisma.category.findUnique({
        where: { userId_name: { userId: user.id, name: category } },
      });
      if (cat) {
        if (cat.kind !== 'BOTH' && cat.kind !== type) {
          return { success: false, error: 'Catégorie incompatible avec ce type d’opération' };
        }
        resolvedCategoryId = cat.id;
      }
    }

    // Résolution et validation stricte du portefeuille (actif, non supprimé, non archivé)
    let resolvedWalletId: string | null = walletId || null;
    let resolvedPaymentName: string = payment;

    if (resolvedWalletId) {
      const w = await prisma.wallet.findFirst({
        where: { id: resolvedWalletId, userId: user.id, deletedAt: null },
      });
      if (!w) {
        return { success: false, error: 'Portefeuille non autorisé ou introuvable' };
      }
      if (w.isArchived) {
        return {
          success: false,
          error: 'Ce portefeuille est archivé. Veuillez sélectionner un portefeuille actif.',
        };
      }
      resolvedPaymentName = w.name;
    } else if (payment) {
      const w = await prisma.wallet.findFirst({
        where: {
          userId: user.id,
          deletedAt: null,
          isArchived: false,
          name: { equals: payment, mode: 'insensitive' },
        },
      });
      if (w) {
        resolvedWalletId = w.id;
        resolvedPaymentName = w.name;
      }
    }

    const decimalAmount = new Prisma.Decimal(amount);

    let savedRule;
    if (id) {
      // Modification
      savedRule = await prisma.recurringRule.update({
        where: { id, userId: user.id },
        data: {
          type,
          amount: decimalAmount,
          category,
          categoryId: resolvedCategoryId,
          payment: resolvedPaymentName,
          walletId: resolvedWalletId,
          dayOfMonth,
          frequency,
          note: note || null,
          isActive: isActive ?? true,
          remindersEnabled: remindersEnabled ?? true,
        },
      });
    } else {
      // Création
      savedRule = await prisma.recurringRule.create({
        data: {
          userId: user.id,
          type,
          amount: decimalAmount,
          category,
          categoryId: resolvedCategoryId,
          payment: resolvedPaymentName,
          walletId: resolvedWalletId,
          dayOfMonth,
          frequency,
          note: note || null,
          isActive: isActive ?? true,
          remindersEnabled: remindersEnabled ?? true,
        },
      });
    }

    revalidateRecurringPaths();

    return {
      success: true,
      data: { id: savedRule.id },
      message: id
        ? `Règle récurrente pour ${category} mise à jour`
        : `Règle récurrente pour ${category} enregistrée`,
    };
  } catch (error: unknown) {
    console.error('Erreur upsertRecurringRuleAction :', error);
    return {
      success: false,
      error: getErrorMessage(error) || 'Impossible d’enregistrer la règle',
    };
  }
}

/**
 * Met à jour une règle récurrente existante (action dédiée REC-04)
 */
export async function updateRecurringRuleAction(
  id: string,
  rawData: Record<string, unknown>
): Promise<ActionResponse> {
  if (!id) {
    return { success: false, error: 'Identifiant de la règle récurrente manquant' };
  }
  return upsertRecurringRuleAction({ ...rawData, id });
}

/**
 * Bascule l'état actif/inactif d'une règle récurrente
 */
export async function toggleRecurringRuleStatusAction(id: string): Promise<ActionResponse> {
  try {
    const user = await getAuthenticatedUser();

    const rule = await prisma.recurringRule.findFirst({
      where: { id, userId: user.id },
    });

    if (!rule) {
      return { success: false, error: 'Règle introuvable' };
    }

    const updated = await prisma.recurringRule.update({
      where: { id },
      data: { isActive: !rule.isActive },
    });

    revalidateRecurringPaths();

    return {
      success: true,
      data: { id: updated.id, isActive: updated.isActive },
      message: updated.isActive ? 'Règle activée' : 'Règle mise en pause',
    };
  } catch (error: unknown) {
    console.error('Erreur toggleRecurringRuleStatusAction :', error);
    return {
      success: false,
      error: getErrorMessage(error) || 'Impossible de modifier le statut',
    };
  }
}

/**
 * Supprime une règle récurrente
 */
export async function deleteRecurringRuleAction(id: string): Promise<ActionResponse> {
  try {
    const user = await getAuthenticatedUser();

    const result = await prisma.recurringRule.deleteMany({
      where: { id, userId: user.id },
    });

    if (result.count === 0) {
      return { success: false, error: 'Règle introuvable ou non autorisée' };
    }

    revalidateRecurringPaths();

    return {
      success: true,
      data: { id },
      message: 'Règle récurrente supprimée',
    };
  } catch (error: unknown) {
    console.error('Erreur deleteRecurringRuleAction :', error);
    return {
      success: false,
      error: getErrorMessage(error) || 'Erreur lors de la suppression',
    };
  }
}

/**
 * Récupère les règles récurrentes actives en attente de validation pour le mois en cours
 */
export async function getDueRecurringRulesAction(): Promise<ActionResponse<RecurringRuleItem[]>> {
  try {
    const user = await getAuthenticatedUser();

    const today = getTodayInTimeZone();
    const currentMonthStr = formatCurrentMonthISO(today);

    // Sécurité défensive : si le modèle prisma n'est pas encore instancié
    if (!prisma?.recurringRule?.findMany) {
      return { success: true, data: [] };
    }

    // On cherche les règles actives qui n'ont pas encore été traitées (validées ou ignorées) ce mois-ci
    const dueRules = await prisma.recurringRule.findMany({
      where: {
        userId: user.id,
        isActive: true,
        OR: [
          { lastProcessedMonth: null },
          { lastProcessedMonth: { not: currentMonthStr } },
        ],
      },
      orderBy: { dayOfMonth: 'asc' },
    });

    return {
      success: true,
      data: dueRules.map((r) => {
        const classified = classifyMonthlyRecurringRule(r.dayOfMonth, today);
        return {
          id: r.id,
          type: r.type,
          amount: Number(r.amount),
          category: r.category,
          categoryId: r.categoryId,
          payment: r.payment,
          walletId: r.walletId,
          dayOfMonth: r.dayOfMonth,
          frequency: r.frequency,
          note: r.note,
          isActive: r.isActive,
          remindersEnabled: r.remindersEnabled,
          lastProcessedMonth: r.lastProcessedMonth,
          createdAt: r.createdAt.toISOString(),
          dueDateISO: classified.dueDateISO,
          daysUntilDue: classified.daysUntilDue,
          urgency: classified.urgency,
          relativeLabel: classified.relativeLabel,
          isUrgentForHome: classified.isUrgentForHome,
        };
      }),
    };
  } catch (error: unknown) {
    console.error('Erreur getDueRecurringRulesAction :', error);
    return {
      success: false,
      error: getErrorMessage(error) || 'Impossible de récupérer les échéances dues',
    };
  }
}

/**
 * Valide (en créant la transaction réelle) ou ignore l'échéance d'une règle pour le mois en cours
 */
export async function processRecurringRuleAction(
  ruleId: string,
  mode: 'CONFIRM' | 'SKIP'
): Promise<ActionResponse> {
  try {
    const user = await getAuthenticatedUser();

    const rule = await prisma.recurringRule.findFirst({
      where: { id: ruleId, userId: user.id },
    });

    if (!rule) {
      return { success: false, error: 'Règle récurrente introuvable' };
    }

    if (!rule.isActive) {
      return {
        success: false,
        error: 'Cette règle récurrente est en pause et ne peut pas être traitée.',
      };
    }

    const today = getTodayInTimeZone();
    const currentMonthStr = formatCurrentMonthISO(today);

    // Garde d'idempotence mensuelle (REC-02)
    if (rule.lastProcessedMonth === currentMonthStr) {
      return {
        success: false,
        error: 'Cette échéance a déjà été enregistrée pour le mois en cours.',
      };
    }

    let resolvedWalletId = rule.walletId;
    let resolvedPaymentName = rule.payment;

    if (mode === 'CONFIRM') {
      if (resolvedWalletId) {
        const targetWallet = await prisma.wallet.findFirst({
          where: { id: resolvedWalletId, userId: user.id },
        });
        if (!targetWallet || targetWallet.deletedAt !== null) {
          return {
            success: false,
            error:
              'Le portefeuille associé à cette règle a été supprimé. Veuillez modifier la règle pour sélectionner un compte actif.',
          };
        }
        if (targetWallet.isArchived) {
          return {
            success: false,
            error:
              'Le portefeuille associé à cette règle est archivé. Veuillez désarchiver ce compte ou modifier la règle.',
          };
        }
        resolvedPaymentName = targetWallet.name;
      } else if (rule.payment) {
        const fallbackWallet = await prisma.wallet.findFirst({
          where: {
            userId: user.id,
            deletedAt: null,
            name: { equals: rule.payment, mode: 'insensitive' },
          },
        });
        if (fallbackWallet) {
          if (fallbackWallet.isArchived) {
            return {
              success: false,
              error:
                'Le portefeuille associé à cette règle est archivé. Veuillez désarchiver ce compte ou modifier la règle.',
            };
          }
          resolvedWalletId = fallbackWallet.id;
          resolvedPaymentName = fallbackWallet.name;
        }
      }
    }

    const transactionDate = resolveDueDate(
      today.getFullYear(),
      today.getMonth(),
      rule.dayOfMonth
    );

    await prisma.$transaction(async (tx) => {
      if (mode === 'CONFIRM') {
        await tx.transaction.create({
          data: {
            userId: user.id,
            type: rule.type,
            amount: rule.amount,
            category: rule.category,
            categoryId: rule.categoryId,
            payment: resolvedPaymentName,
            walletId: resolvedWalletId,
            note: rule.note
              ? `${rule.note} [Échéance récurrente]`
              : 'Échéance récurrente confirmée',
            date: transactionDate,
          },
        });
      }

      await tx.recurringRule.update({
        where: { id: rule.id },
        data: { lastProcessedMonth: currentMonthStr },
      });
    });

    revalidateRecurringPaths();

    return {
      success: true,
      data: { ruleId, mode },
      message:
        mode === 'CONFIRM'
          ? `Échéance "${rule.category}" confirmée et ajoutée aux transactions.`
          : `Échéance "${rule.category}" ignorée pour ce mois.`,
    };
  } catch (error: unknown) {
    console.error('Erreur processRecurringRuleAction :', error);
    return {
      success: false,
      error: getErrorMessage(error) || 'Erreur lors du traitement de l’échéance',
    };
  }
}
