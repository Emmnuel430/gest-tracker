'use client';

import React from 'react';
import { Bell, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

export type HomePeriod = 'today' | 'week' | 'month' | 'year';

interface HomeUtilityHeaderProps {
  selectedPeriod: HomePeriod;
  onPeriodChange: (period: HomePeriod) => void;
  currentMonthLabel: string;
  isAmountHidden: boolean;
  onTogglePrivacy: () => void;
  urgentRecurringCount: number;
  hasCriticalRecurring: boolean;
  onBellClick: () => void;
}

export function HomeUtilityHeader({
  selectedPeriod,
  onPeriodChange,
  currentMonthLabel,
  isAmountHidden,
  onTogglePrivacy,
  urgentRecurringCount,
  hasCriticalRecurring,
  onBellClick,
}: HomeUtilityHeaderProps) {
  const bellAriaLabel =
    urgentRecurringCount > 0
      ? `${urgentRecurringCount} échéance${urgentRecurringCount > 1 ? 's' : ''} récurrente${urgentRecurringCount > 1 ? 's' : ''} en attente`
      : 'Voir les paiements récurrents';

  return (
    <header className="w-full flex items-center justify-between gap-2 min-h-[48px] py-0.5">
      {/* Gauche : Marque compacte */}
      <div className="flex items-center gap-2 min-w-0">
        <span
          aria-hidden="true"
          className="w-7 h-7 bg-[#111827] dark:bg-[#F8FAFC] text-white dark:text-[#111827] font-black text-sm flex items-center justify-center rounded-lg border-2 border-[#111827] dark:border-[#334155] shrink-0"
        >
          G
        </span>
        <span className="font-black text-sm sm:text-base uppercase tracking-tight text-[#111827] dark:text-[#F8FAFC] truncate">
          Gest Tracker
        </span>
      </div>

      {/* Droite : Pilule période + Confidentialité + Cloche échéances */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Pilule de sélection de période */}
        <div className="relative">
          <select
            value={selectedPeriod}
            onChange={(e) => onPeriodChange(e.target.value as HomePeriod)}
            aria-label="Choisir la période du tableau de bord"
            className="appearance-none min-h-[40px] bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC] font-bold text-xs pl-3 pr-7 py-1.5 border border-neutral-300 dark:border-[#334155] rounded-full cursor-pointer transition-colors hover:border-[#111827] dark:hover:border-slate-400 focus-visible:outline-none"
          >
            <option value="today">Aujourd&apos;hui</option>
            <option value="week">Semaine</option>
            <option value="month">{currentMonthLabel}</option>
            <option value="year">Année</option>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-600 dark:text-neutral-300 stroke-[2.5]"
          />
        </div>

        {/* Bouton Confidentialité (Masquer / Afficher les montants) */}
        <button
          type="button"
          onClick={onTogglePrivacy}
          aria-pressed={isAmountHidden}
          aria-label={isAmountHidden ? 'Afficher les montants' : 'Masquer les montants'}
          title={isAmountHidden ? 'Afficher les montants' : 'Masquer les montants'}
          className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center border transition-colors cursor-pointer shrink-0',
            isAmountHidden
              ? 'bg-[#DBEAFE] dark:bg-[#1E3A8A] text-[#1D4ED8] dark:text-[#93C5FD] border-[#2563EB]'
              : 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC] border-neutral-300 dark:border-[#334155] hover:border-[#111827] dark:hover:border-slate-400'
          )}
        >
          {isAmountHidden ? (
            <EyeOff className="w-4 h-4 stroke-[2.25]" />
          ) : (
            <Eye className="w-4 h-4 stroke-[2.25]" />
          )}
        </button>

        {/* Bouton Cloche (Échéances récurrentes en attente) */}
        <button
          type="button"
          onClick={onBellClick}
          aria-label={bellAriaLabel}
          title={bellAriaLabel}
          className="relative w-10 h-10 rounded-full bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC] border border-neutral-300 dark:border-[#334155] hover:border-[#111827] dark:hover:border-slate-400 flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <Bell className="w-4 h-4 stroke-[2.25]" />
          {urgentRecurringCount > 0 && (
            <span
              aria-hidden="true"
              className={cn(
                'absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-[#0F172A] tabular-nums',
                hasCriticalRecurring
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#F59E0B] text-[#111827]'
              )}
            >
              {urgentRecurringCount > 9 ? '9+' : urgentRecurringCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
