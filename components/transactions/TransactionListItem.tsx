'use client';

import React from 'react';
import { ArrowDownLeft, ArrowRightLeft, ArrowUpRight } from 'lucide-react';
import { Transaction } from '@/types/transaction';
import { formatCurrency } from '@/constants/config';
import { formatDisplayDate, formatTime } from '@/lib/dates';
import { useCategories } from '@/components/providers/ReferenceDataProvider';
import { MASKED_COMPACT_PLACEHOLDER } from '@/lib/hooks/usePrivacyMode';

interface TransactionListItemProps {
  transaction: Transaction;
  onClick: (transaction: Transaction) => void;
  variant?: 'card' | 'compact';
  isAmountHidden?: boolean;
}

export function TransactionListItem({
  transaction,
  onClick,
  variant = 'card',
  isAmountHidden = false,
}: TransactionListItemProps) {
  const { getCategoryColor } = useCategories();

  const isIncome = transaction.type === 'INCOME';
  const isTransfer = transaction.type === 'TRANSFER';
  const catColor = isTransfer ? '#2563EB' : getCategoryColor(transaction.category);

  // Construction du libellé pour l'accessibilité vocale (aria-label)
  const typeLabel = isIncome
    ? 'entrée'
    : isTransfer
    ? 'virement interne'
    : 'dépense';
  const displayCategory = isTransfer ? 'Virement interne' : transaction.category;
  const formattedDate = `${formatDisplayDate(transaction.date, 'dd/MM/yyyy')} à ${formatTime(transaction.date)}`;
  const amountForA11y = isAmountHidden
    ? 'montant masqué'
    : formatCurrency(transaction.amount);
  const ariaLabel = `Voir le détail : ${displayCategory}, ${typeLabel} de ${amountForA11y}, le ${formattedDate}`;

  const isCompact = variant === 'compact';

  return (
    <button
      type="button"
      onClick={() => onClick(transaction)}
      aria-label={ariaLabel}
      className={
        isCompact
          ? 'w-full text-left px-3.5 py-3 bg-transparent hover:bg-neutral-50 dark:hover:bg-slate-800/60 flex items-center justify-between gap-3 transition-colors focus-visible:outline-none cursor-pointer group'
          : 'w-full text-left bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] rounded-xl p-3 sm:p-3.5 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] flex items-center justify-between gap-3 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#2563EB] cursor-pointer group'
      }
    >
      {/* Partie gauche : Icône + Informations standardisées */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Logo / Icône du type d'opération */}
        <div
          className={
            isCompact
              ? `w-9 h-9 rounded-xl border-2 border-[#111827] dark:border-[#475569] shadow-[1.5px_1.5px_0px_0px_#111827] dark:shadow-[1.5px_1.5px_0px_0px_#000000] flex items-center justify-center shrink-0 ${
                  isIncome
                    ? 'bg-[#DCFCE7] dark:bg-[#064E3B]/70 text-[#16A34A] dark:text-[#4ADE80]'
                    : isTransfer
                    ? 'bg-[#DBEAFE] dark:bg-[#1E3A8A]/70 text-[#2563EB] dark:text-[#60A5FA]'
                    : 'bg-[#FEE2E2] dark:bg-[#7F1D1D]/60 text-[#DC2626] dark:text-[#F87171]'
                }`
              : `w-9 h-9 border-2 border-[#111827] dark:border-white rounded-lg flex items-center justify-center shadow-[1px_1px_0px_0px_#111827] dark:shadow-[1px_1px_0px_0px_#000000] shrink-0 ${
                  isIncome
                    ? 'bg-[#16A34A] text-white'
                    : isTransfer
                    ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A] text-[#2563EB] dark:text-[#93C5FD]'
                    : 'bg-[#FEF2F2] dark:bg-[#2C0B0E] text-[#DC2626]'
                }`
          }
        >
          {isIncome ? (
            <ArrowDownLeft
              className={
                isCompact
                  ? 'w-4 h-4 stroke-[2.5]'
                  : 'w-5 h-5 stroke-3 text-white'
              }
            />
          ) : isTransfer ? (
            <ArrowRightLeft className={isCompact ? 'w-4 h-4 stroke-[2.5]' : 'w-5 h-5 stroke-3'} />
          ) : (
            <ArrowUpRight
              className={
                isCompact
                  ? 'w-4 h-4 stroke-[2.5]'
                  : 'w-5 h-5 stroke-3 text-[#DC2626]'
              }
            />
          )}
        </div>

        {/* Détails : Catégorie (pastille + nom) et Jour & Heure */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 font-bold text-xs sm:text-sm text-[#111827] dark:text-[#F8FAFC]">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: catColor }}
              />
              <span className="truncate">{displayCategory}</span>
            </span>
          </div>

          <p className="text-[11px] font-medium text-neutral-500 dark:text-slate-400 mt-0.5">
            {formatDisplayDate(transaction.date, 'dd MMM yyyy')} · {formatTime(transaction.date)}
          </p>
        </div>
      </div>

      {/* Partie droite : Montant */}
      <div className="shrink-0 ml-2">
        <span
          className={`font-black text-xs sm:text-sm whitespace-nowrap tabular-nums ${
            isIncome
              ? 'text-[#16A34A] dark:text-[#4ADE80]'
              : isTransfer
              ? 'text-[#111827] dark:text-[#F8FAFC]'
              : 'text-[#DC2626] dark:text-[#F87171]'
          }`}
        >
          {isAmountHidden ? (
            MASKED_COMPACT_PLACEHOLDER
          ) : (
            <>
              {isIncome ? '+ ' : isTransfer ? '' : '- '}
              {formatCurrency(Math.abs(Number(transaction.amount)))}
            </>
          )}
        </span>
      </div>
    </button>
  );
}
