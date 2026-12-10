'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowDownLeft, ArrowUpRight, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { formatCurrency } from '@/constants/config';
import { FinancialSummary } from '@/types/statistics';
import { getDateRangeForPeriod } from '@/lib/dates';
import { InfoTooltip } from '@/components/ui/InfoTooltip';
import { OdometerCounter } from '@/components/ui/OdometerCounter';
import { HomePeriod } from '@/components/home/HomeUtilityHeader';
import {
  MASKED_AMOUNT_PLACEHOLDER,
  MASKED_COMPACT_PLACEHOLDER,
} from '@/lib/hooks/usePrivacyMode';

interface BalanceSummaryProps {
  globalBalance: number;
  summaries: {
    today: FinancialSummary;
    week: FinancialSummary;
    month: FinancialSummary;
    year: FinancialSummary;
  };
  selectedPeriod?: HomePeriod;
  isAmountHidden?: boolean;
}

function formatCompactCFA(amount: number): string {
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${formatted} F`;
}

export function BalanceSummary({
  globalBalance,
  summaries,
  selectedPeriod = 'month',
  isAmountHidden = false,
}: BalanceSummaryProps) {
  const currentSummary = summaries[selectedPeriod] || summaries.month;
  const isPositiveGlobalBalance = globalBalance >= 0;
  const isNetPositive = currentSummary.balance >= 0;

  const weekRangeLabel = useMemo(() => {
    const range = getDateRangeForPeriod('week');
    return `du ${format(range.from, 'dd/MM')} au ${format(range.to, 'dd/MM')}`;
  }, []);

  return (
    <section
      aria-label="Synthèse financière"
      className="w-full bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#475569] rounded-2xl p-4 sm:p-5 shadow-[5px_5px_0px_0px_#111827] dark:shadow-[5px_5px_0px_0px_#000000] transition-colors"
    >
      {/* Ligne 1 : Label + Infobulle à gauche, lien Comptes néobrutaliste à droite */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[11px] font-black uppercase tracking-wider text-neutral-600 dark:text-slate-400 truncate">
            Solde total disponible
          </span>
          <InfoTooltip
            title="Solde total disponible"
            content="Trésorerie consolidée de l'ensemble de vos portefeuilles (actifs, archivés et historique)."
          />
        </div>

        <Link
          href="/portefeuilles"
          aria-label="Voir la répartition de mes comptes"
          className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg border-2 border-[#111827] dark:border-[#475569] bg-neutral-50 dark:bg-[#0F172A] shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] text-[11px] font-black uppercase text-[#111827] dark:text-[#F8FAFC] hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all shrink-0"
        >
          <span>Comptes</span>
          <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
        </Link>
      </div>

      {/* Ligne 2 : Montant principal + badge néobrutaliste du flux net */}
      <div className="mt-2.5 flex items-baseline flex-wrap gap-x-2.5 gap-y-1.5">
        <h1
          className={`text-2xl sm:text-3xl font-black tracking-tight tabular-nums ${
            isPositiveGlobalBalance
              ? 'text-[#111827] dark:text-[#F8FAFC]'
              : 'text-[#DC2626] dark:text-[#F87171]'
          }`}
        >
          {isAmountHidden ? (
            <span aria-label="Montant masqué">{MASKED_AMOUNT_PLACEHOLDER}</span>
          ) : (
            <OdometerCounter value={globalBalance} formatFn={formatCurrency} />
          )}
        </h1>

        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-lg border-2 border-[#111827] dark:border-[#475569] text-[11px] font-black tabular-nums shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] ${
            isNetPositive
              ? 'bg-[#DCFCE7] dark:bg-[#064E3B] text-[#15803D] dark:text-[#4ADE80]'
              : 'bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#B91C1C] dark:text-[#F87171]'
          }`}
          title="Flux net de la période sélectionnée (Entrées - Sorties)"
        >
          {isAmountHidden ? (
            MASKED_COMPACT_PLACEHOLDER
          ) : (
            <OdometerCounter
              value={currentSummary.balance}
              formatFn={(v) => `${v >= 0 ? '+' : ''}${formatCompactCFA(v)}`}
            />
          )}
        </span>
      </div>

      {selectedPeriod === 'week' && (
        <p className="text-[11px] font-bold text-neutral-500 dark:text-slate-400 mt-1">
          Semaine {weekRangeLabel}
        </p>
      )}

      {/* Ligne 3 : Pied de carte 2 colonnes minimalistes (Entrées / Sorties) */}
      <div className="mt-3.5 pt-3 border-t-2 border-[#111827]/15 dark:border-slate-700 grid grid-cols-2 gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wide text-neutral-500 dark:text-slate-400">
            <ArrowDownLeft
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80] stroke-[2.75] shrink-0"
            />
            <span>Entrées</span>
          </div>
          <p className="mt-0.5 text-sm sm:text-base font-black text-[#16A34A] dark:text-[#4ADE80] tabular-nums truncate">
            {isAmountHidden ? (
              MASKED_COMPACT_PLACEHOLDER
            ) : (
              <OdometerCounter
                value={currentSummary.totalIncome}
                prefix="+"
                formatFn={formatCompactCFA}
              />
            )}
          </p>
        </div>

        <div className="min-w-0 border-l-2 border-[#111827]/15 dark:border-slate-700 pl-3">
          <div className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wide text-neutral-500 dark:text-slate-400">
            <ArrowUpRight
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#F87171] stroke-[2.75] shrink-0"
            />
            <span>Sorties</span>
          </div>
          <p className="mt-0.5 text-sm sm:text-base font-black text-[#DC2626] dark:text-[#F87171] tabular-nums truncate">
            {isAmountHidden ? (
              MASKED_COMPACT_PLACEHOLDER
            ) : (
              <OdometerCounter
                value={currentSummary.totalExpense}
                prefix="-"
                formatFn={formatCompactCFA}
              />
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
