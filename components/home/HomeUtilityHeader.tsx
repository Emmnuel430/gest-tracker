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
      ? `Afficher les ${urgentRecurringCount} récurrence${urgentRecurringCount > 1 ? 's' : ''} à venir`
      : 'Afficher les récurrences à venir';

  return (
    <header className="w-full flex items-center justify-between gap-2 min-h-[48px] py-0.5">
      {/* Gauche : Marque néobrutaliste compacte */}
      <div className="flex items-center gap-2 min-w-0">
        <span
          aria-hidden="true"
          className="w-8 h-8 bg-[#111827] dark:bg-[#F8FAFC] text-white dark:text-[#111827] font-black text-sm flex items-center justify-center rounded-lg border-2 border-[#111827] dark:border-[#334155] shadow-[2px_2px_0px_0px_#2563EB] shrink-0"
        >
          G
        </span>
        <span className="font-black text-sm sm:text-base uppercase tracking-tight text-[#111827] dark:text-[#F8FAFC] truncate">
          Gest Tracker
        </span>
      </div>

      {/* Droite : Pilule période + Confidentialité + Cloche récurrences (popup instantané) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Pilule néobrutaliste de sélection de période */}
        <div className="relative">
          <select
            value={selectedPeriod}
            onChange={(e) => onPeriodChange(e.target.value as HomePeriod)}
            aria-label="Choisir la période du tableau de bord"
            className="appearance-none min-h-[38px] bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC] font-black text-xs pl-3 pr-7 py-1.5 border-2 border-[#111827] dark:border-[#475569] rounded-xl shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] cursor-pointer transition-all hover:-translate-x-[1px] hover:-translate-y-[1px] focus-visible:outline-none"
          >
            <option value="today">Aujourd&apos;hui</option>
            <option value="week">Semaine</option>
            <option value="month">{currentMonthLabel}</option>
            <option value="year">Année</option>
          </select>
          <ChevronDown
            aria-hidden="true"
            className="w-3.5 h-3.5 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[#111827] dark:text-[#F8FAFC] stroke-[2.75]"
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
            'w-10 h-10 rounded-xl flex items-center justify-center border-2 shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all cursor-pointer shrink-0',
            isAmountHidden
              ? 'bg-[#FFE600] text-[#111827] border-[#111827]'
              : 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC] border-[#111827] dark:border-[#475569] hover:bg-neutral-50 dark:hover:bg-slate-800'
          )}
        >
          {isAmountHidden ? (
            <EyeOff className="w-4 h-4 stroke-[2.5]" />
          ) : (
            <Eye className="w-4 h-4 stroke-[2.5]" />
          )}
        </button>

        {/* Bouton Cloche (Ouvre instantanément le popup des récurrences à venir) */}
        <button
          type="button"
          onClick={onBellClick}
          aria-label={bellAriaLabel}
          title={bellAriaLabel}
          className="relative w-10 h-10 rounded-xl bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC] border-2 border-[#111827] dark:border-[#475569] shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:bg-neutral-50 dark:hover:bg-slate-800 flex items-center justify-center transition-all cursor-pointer shrink-0"
        >
          <Bell className="w-4 h-4 stroke-[2.5]" />
          {urgentRecurringCount > 0 && (
            <span
              aria-hidden="true"
              className={cn(
                'absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full text-[10px] font-black flex items-center justify-center border-2 border-[#111827] dark:border-[#0F172A] tabular-nums',
                hasCriticalRecurring
                  ? 'bg-[#DC2626] text-white'
                  : 'bg-[#FFE600] text-[#111827]'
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
