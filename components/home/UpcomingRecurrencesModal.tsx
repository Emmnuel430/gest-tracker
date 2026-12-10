'use client';

import React, { useState, useTransition, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  AlertCircle,
  CalendarClock,
  ChevronRight,
  Repeat,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { RecurringRuleItem, processRecurringRuleAction } from '@/actions/recurring';
import { formatDayOfMonthLabel } from '@/lib/recurring';
import { MASKED_COMPACT_PLACEHOLDER } from '@/lib/hooks/usePrivacyMode';
import { cn } from '@/lib/utils';

type RecurrenceFilter = 'ALL' | 'INCOME' | 'EXPENSE';

interface UpcomingRecurrencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: RecurringRuleItem[];
  isAmountHidden: boolean;
  onRuleProcessed: (ruleId: string) => void;
}

function formatCompactCFA(amount: number): string {
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${formatted} F`;
}

export function UpcomingRecurrencesModal({
  isOpen,
  onClose,
  rules,
  isAmountHidden,
  onRuleProcessed,
}: UpcomingRecurrencesModalProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<RecurrenceFilter>('ALL');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const sortedRules = useMemo(
    () =>
      [...rules].sort(
        (a, b) => (a.daysUntilDue ?? a.dayOfMonth) - (b.daysUntilDue ?? b.dayOfMonth)
      ),
    [rules]
  );

  const incomeRules = useMemo(
    () => sortedRules.filter((r) => r.type === 'INCOME'),
    [sortedRules]
  );
  const expenseRules = useMemo(
    () => sortedRules.filter((r) => r.type !== 'INCOME'),
    [sortedRules]
  );

  const totalIncoming = useMemo(
    () => incomeRules.reduce((acc, r) => acc + r.amount, 0),
    [incomeRules]
  );
  const totalOutgoing = useMemo(
    () => expenseRules.reduce((acc, r) => acc + r.amount, 0),
    [expenseRules]
  );

  const displayedRules = useMemo(() => {
    if (filter === 'INCOME') return incomeRules;
    if (filter === 'EXPENSE') return expenseRules;
    return sortedRules;
  }, [filter, incomeRules, expenseRules, sortedRules]);

  const handleProcess = (ruleId: string, mode: 'CONFIRM' | 'SKIP') => {
    setErrorMessage(null);
    setProcessingId(ruleId);
    startTransition(async () => {
      const res = await processRecurringRuleAction(ruleId, mode);
      setProcessingId(null);
      if (res.success) {
        onRuleProcessed(ruleId);
        router.refresh();
      } else {
        setErrorMessage(res.error);
      }
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Récurrences à venir"
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Synthèse rapide Entrées / Sorties prévues */}
        {sortedRules.length > 0 && (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 rounded-xl bg-[#F0FDF4] dark:bg-[#062413] border-2 border-[#111827] dark:border-[#334155] shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]">
              <div className="flex items-center gap-1 text-[10px] font-black uppercase text-neutral-600 dark:text-slate-300">
                <ArrowDownLeft className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80] stroke-[2.5]" />
                <span>Entrées ({incomeRules.length})</span>
              </div>
              <p className="mt-0.5 text-sm font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums truncate">
                {isAmountHidden
                  ? MASKED_COMPACT_PLACEHOLDER
                  : `+${formatCompactCFA(totalIncoming)}`}
              </p>
            </div>

            <div className="p-2.5 rounded-xl bg-[#FEF2F2] dark:bg-[#2C0B0E] border-2 border-[#111827] dark:border-[#334155] shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]">
              <div className="flex items-center gap-1 text-[10px] font-black uppercase text-neutral-600 dark:text-slate-300">
                <ArrowUpRight className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#F87171] stroke-[2.5]" />
                <span>Sorties ({expenseRules.length})</span>
              </div>
              <p className="mt-0.5 text-sm font-black text-[#DC2626] dark:text-[#F87171] tabular-nums truncate">
                {isAmountHidden
                  ? MASKED_COMPACT_PLACEHOLDER
                  : `-${formatCompactCFA(totalOutgoing)}`}
              </p>
            </div>
          </div>
        )}

        {/* Onglets de filtre néobrutalistes */}
        {sortedRules.length > 0 && (
          <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Filtrer par type">
            {(
              [
                { key: 'ALL', label: `Toutes (${sortedRules.length})` },
                { key: 'INCOME', label: `Entrées (${incomeRules.length})` },
                { key: 'EXPENSE', label: `Sorties (${expenseRules.length})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={cn(
                    'py-1.5 px-2 rounded-lg text-[11px] font-black uppercase border-2 transition-all cursor-pointer',
                    active
                      ? 'bg-[#111827] text-white dark:bg-[#2563EB] border-[#111827] dark:border-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]'
                      : 'bg-white dark:bg-[#0F172A] text-[#111827] dark:text-slate-300 border-[#111827] dark:border-[#334155] hover:bg-neutral-100 dark:hover:bg-slate-800'
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Erreur serveur éventuelle */}
        {errorMessage && (
          <div
            role="alert"
            className="p-2.5 rounded-xl bg-[#FEE2E2] dark:bg-[#7F1D1D]/40 border-2 border-[#111827] dark:border-[#DC2626] text-xs font-bold text-[#991B1B] dark:text-[#FCA5A5] flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Liste des récurrences */}
        {displayedRules.length === 0 ? (
          <div className="p-6 text-center rounded-xl border-2 border-dashed border-[#111827]/40 dark:border-slate-600 bg-neutral-50 dark:bg-[#0F172A]/60">
            <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] dark:bg-[#1E3A8A]/50 border-2 border-[#111827] dark:border-[#334155] flex items-center justify-center mx-auto mb-2">
              <CalendarClock className="w-5 h-5 text-[#2563EB] dark:text-[#60A5FA]" />
            </div>
            <p className="text-xs font-black uppercase text-[#111827] dark:text-[#F8FAFC]">
              Aucune récurrence en attente
            </p>
            <p className="text-xs font-medium text-neutral-600 dark:text-slate-400 mt-1">
              Toutes vos échéances de cette catégorie sont à jour pour ce mois.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[45vh] overflow-y-auto pr-0.5">
            {displayedRules.map((rule) => {
              const isIncome = rule.type === 'INCOME';
              const isCritical = (rule.daysUntilDue ?? 99) <= 0;
              const isRowBusy = isPending && processingId === rule.id;
              const dueText =
                rule.relativeLabel || formatDayOfMonthLabel(rule.dayOfMonth);

              return (
                <div
                  key={rule.id}
                  className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border-2 border-[#111827] dark:border-[#334155] shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-lg border-2 border-[#111827] dark:border-[#475569] flex items-center justify-center shrink-0 mt-0.5',
                          isIncome
                            ? 'bg-[#DCFCE7] dark:bg-[#064E3B] text-[#16A34A] dark:text-[#4ADE80]'
                            : 'bg-[#FEE2E2] dark:bg-[#7F1D1D]/60 text-[#DC2626] dark:text-[#F87171]'
                        )}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="w-4 h-4 stroke-[2.5]" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-black text-[#111827] dark:text-[#F8FAFC] truncate">
                          {rule.category}
                        </p>
                        <p className="text-[11px] font-semibold text-neutral-600 dark:text-slate-400 truncate">
                          <span
                            className={cn(
                              'font-black',
                              isCritical
                                ? 'text-[#DC2626] dark:text-[#F87171]'
                                : 'text-[#D97706] dark:text-[#FBBF24]'
                            )}
                          >
                            {dueText}
                          </span>
                          {rule.payment ? ` · ${rule.payment}` : ''}
                        </p>
                      </div>
                    </div>

                    <span
                      className={cn(
                        'text-xs sm:text-sm font-black whitespace-nowrap tabular-nums shrink-0',
                        isIncome
                          ? 'text-[#16A34A] dark:text-[#4ADE80]'
                          : 'text-[#DC2626] dark:text-[#F87171]'
                      )}
                    >
                      {isAmountHidden
                        ? MASKED_COMPACT_PLACEHOLDER
                        : `${isIncome ? '+' : '-'}${formatCompactCFA(rule.amount)}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-neutral-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleProcess(rule.id, 'CONFIRM')}
                      disabled={isPending}
                      className="flex-1 py-1.5 px-2.5 bg-[#111827] hover:bg-black dark:bg-[#2563EB] dark:hover:bg-[#1D4ED8] text-white font-black text-[11px] uppercase rounded-lg border-2 border-[#111827] dark:border-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none inline-flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>{isRowBusy ? 'Traitement...' : 'Valider'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleProcess(rule.id, 'SKIP')}
                      disabled={isPending}
                      className="py-1.5 px-2.5 bg-white dark:bg-[#1E293B] hover:bg-neutral-100 dark:hover:bg-slate-700 text-[#111827] dark:text-slate-200 font-black text-[11px] uppercase rounded-lg border-2 border-[#111827] dark:border-[#475569] disabled:opacity-50 cursor-pointer"
                    >
                      Ignorer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pied de popup : accès à la gestion complète */}
        <div className="pt-3 border-t-2 border-[#111827] dark:border-[#334155] flex items-center justify-between">
          <span className="text-[11px] font-bold text-neutral-500 dark:text-slate-400 inline-flex items-center gap-1">
            <Repeat className="w-3.5 h-3.5" />
            <span>Règles mensuelles</span>
          </span>
          <Link
            href="/recurrences"
            onClick={onClose}
            className="text-xs font-black uppercase text-[#2563EB] dark:text-[#60A5FA] hover:underline inline-flex items-center gap-0.5"
          >
            <span>Gérer tout</span>
            <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </Link>
        </div>
      </div>
    </Modal>
  );
}
