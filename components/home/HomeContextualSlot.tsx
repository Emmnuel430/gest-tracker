'use client';

import React, { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Repeat,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  Sparkles,
  Info,
} from 'lucide-react';
import { RecurringRuleItem, processRecurringRuleAction } from '@/actions/recurring';
import { FinancialInsight } from '@/lib/insights';
import { formatDayOfMonthLabel } from '@/lib/recurring';
import { MASKED_COMPACT_PLACEHOLDER } from '@/lib/hooks/usePrivacyMode';

interface HomeContextualSlotProps {
  urgentRules: RecurringRuleItem[];
  insights: FinancialInsight[];
  currentMonth: string;
  isAmountHidden: boolean;
  onRuleProcessed: (ruleId: string) => void;
}

function formatCompactAmount(amount: number): string {
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `${formatted} F`;
}

export function HomeContextualSlot({
  urgentRules,
  insights,
  currentMonth,
  isAmountHidden,
  onRuleProcessed,
}: HomeContextualSlotProps) {
  const router = useRouter();
  const [ruleIndex, setRuleIndex] = useState(0);
  const [insightIndex, setInsightIndex] = useState(0);
  const [dismissedInsightIds, setDismissedInsightIds] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const storageKey = `gt_dismissed_insights_${currentMonth}`;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.sessionStorage.getItem(storageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setDismissedInsightIds(parsed.filter((v): v is string => typeof v === 'string'));
        }
      }
    } catch {
      // Ignore storage parse errors
    }
  }, [storageKey]);

  const safeRuleIndex =
    urgentRules.length > 0 ? Math.min(ruleIndex, urgentRules.length - 1) : 0;

  // CAS 1 — Priorité haute : au moins une échéance récurrente urgente ou proche (J <= 7)
  if (urgentRules.length > 0) {
    const currentRule = urgentRules[safeRuleIndex];
    const isCritical = (currentRule.daysUntilDue ?? 99) <= 0;
    const dueLabel =
      currentRule.relativeLabel ||
      formatDayOfMonthLabel(currentRule.dayOfMonth);

    const handleProcess = (ruleId: string, mode: 'CONFIRM' | 'SKIP') => {
      setErrorMessage(null);
      startTransition(async () => {
        const res = await processRecurringRuleAction(ruleId, mode);
        if (res.success) {
          onRuleProcessed(ruleId);
          setRuleIndex(0);
          router.refresh();
        } else {
          setErrorMessage(res.error);
        }
      });
    };

    const handlePrevRule = () => {
      setErrorMessage(null);
      setRuleIndex((prev) => (prev === 0 ? urgentRules.length - 1 : prev - 1));
    };

    const handleNextRule = () => {
      setErrorMessage(null);
      setRuleIndex((prev) => (prev + 1) % urgentRules.length);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
      if (e.touches.length === 1) {
        setTouchStartX(e.touches[0].clientX);
      }
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
      if (touchStartX === null || urgentRules.length <= 1) return;
      const deltaX = touchStartX - e.changedTouches[0].clientX;
      if (deltaX > 40) handleNextRule();
      else if (deltaX < -40) handlePrevRule();
      setTouchStartX(null);
    };

    return (
      <section
        aria-label="Échéance récurrente prioritaire"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="w-full rounded-2xl border-2 border-[#111827] dark:border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#1E293B] p-3.5 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] transition-colors"
      >
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              aria-hidden="true"
              className="w-9 h-9 rounded-xl bg-[#FEF3C7] dark:bg-[#78350F]/60 text-[#B45309] dark:text-[#FBBF24] border border-[#F59E0B] flex items-center justify-center shrink-0"
            >
              <Repeat className="w-4 h-4 stroke-[2.5]" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-xs sm:text-sm font-black text-[#111827] dark:text-[#F8FAFC] truncate">
                  {currentRule.category} —{' '}
                  <span className="tabular-nums">
                    {isAmountHidden
                      ? MASKED_COMPACT_PLACEHOLDER
                      : formatCompactAmount(currentRule.amount)}
                  </span>
                </p>
              </div>
              <p className="text-[11px] font-semibold text-neutral-600 dark:text-slate-300 truncate mt-0.5">
                <span
                  className={
                    isCritical
                      ? 'font-black text-[#DC2626] dark:text-[#F87171]'
                      : 'font-bold text-[#B45309] dark:text-[#FBBF24]'
                  }
                >
                  {dueLabel}
                </span>
                {currentRule.payment ? ` · ${currentRule.payment}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleProcess(currentRule.id, 'CONFIRM')}
              disabled={isPending}
              className="min-h-[36px] px-3 py-1.5 bg-[#111827] hover:bg-black dark:bg-[#F59E0B] dark:hover:bg-[#D97706] text-white dark:text-[#111827] font-black text-xs rounded-xl inline-flex items-center gap-1 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>Valider</span>
            </button>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-2.5 p-2 rounded-lg bg-[#FEE2E2] dark:bg-[#7F1D1D]/40 border border-[#DC2626] text-[11px] font-bold text-[#991B1B] dark:text-[#FCA5A5] flex items-start gap-1.5"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mt-2.5 pt-2 border-t border-amber-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleProcess(currentRule.id, 'SKIP')}
            disabled={isPending}
            className="text-[11px] font-bold text-neutral-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white underline-offset-2 hover:underline disabled:opacity-50 cursor-pointer"
          >
            Ignorer ce mois
          </button>

          {urgentRules.length > 1 && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black text-neutral-600 dark:text-slate-300 tabular-nums">
                {safeRuleIndex + 1}/{urgentRules.length}
              </span>
              <button
                type="button"
                onClick={handlePrevRule}
                aria-label="Échéance précédente"
                className="w-6 h-6 rounded-lg border border-neutral-300 dark:border-slate-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNextRule}
                aria-label="Échéance suivante"
                className="w-6 h-6 rounded-lg border border-neutral-300 dark:border-slate-600 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // CAS 2 — Aucune échéance urgente : insight financier compact fermable
  const visibleInsights = insights.filter(
    (item) => !dismissedInsightIds.includes(item.id)
  );

  if (visibleInsights.length === 0) {
    return null;
  }

  const safeInsightIndex = Math.min(insightIndex, visibleInsights.length - 1);
  const activeInsight = visibleInsights[safeInsightIndex];

  const handleDismissInsight = (id: string) => {
    const nextDismissed = Array.from(new Set([...dismissedInsightIds, id]));
    setDismissedInsightIds(nextDismissed);
    setInsightIndex(0);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(storageKey, JSON.stringify(nextDismissed));
      } catch {
        // Ignore storage write errors
      }
    }
  };

  let iconEl = <Info className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] stroke-[2.25]" />;
  let iconBg = 'bg-[#DBEAFE] dark:bg-[#1E3A8A]/40';

  if (activeInsight.severity === 'danger') {
    iconEl = <AlertTriangle className="w-4 h-4 text-[#DC2626] dark:text-[#F87171] stroke-[2.25]" />;
    iconBg = 'bg-[#FEE2E2] dark:bg-[#7F1D1D]/40';
  } else if (activeInsight.severity === 'warning') {
    iconEl = <TrendingUp className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24] stroke-[2.25]" />;
    iconBg = 'bg-[#FEF3C7] dark:bg-[#78350F]/40';
  } else if (activeInsight.severity === 'success') {
    iconEl = <Sparkles className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] stroke-[2.25]" />;
    iconBg = 'bg-[#DCFCE7] dark:bg-[#064E3B]/40';
  }

  return (
    <section
      aria-label="Conseil financier contextuel"
      className="w-full rounded-2xl border border-neutral-200 dark:border-[#334155] bg-white dark:bg-[#1E293B] p-3.5 transition-colors"
    >
      <div className="flex items-start gap-2.5">
        <div
          aria-hidden="true"
          className={`w-8 h-8 rounded-xl ${iconBg} flex items-center justify-center shrink-0 mt-0.5`}
        >
          {iconEl}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-xs font-black text-[#111827] dark:text-[#F8FAFC] leading-snug">
              {activeInsight.title}
            </h2>
            <button
              type="button"
              onClick={() => handleDismissInsight(activeInsight.id)}
              aria-label="Fermer ce conseil"
              title="Fermer ce conseil"
              className="w-6 h-6 -mt-0.5 -mr-1 rounded-lg text-neutral-400 hover:text-[#111827] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-slate-700 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
          <p className="text-xs text-neutral-600 dark:text-slate-300 mt-0.5 leading-snug">
            {activeInsight.message}
          </p>

          {visibleInsights.length > 1 && (
            <div className="mt-2 flex items-center justify-end gap-1.5">
              <span className="text-[10px] font-bold text-neutral-500 dark:text-slate-400 tabular-nums">
                {safeInsightIndex + 1}/{visibleInsights.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setInsightIndex((prev) =>
                    prev === 0 ? visibleInsights.length - 1 : prev - 1
                  )
                }
                aria-label="Conseil précédent"
                className="w-6 h-6 rounded-lg border border-neutral-200 dark:border-slate-700 text-neutral-600 dark:text-slate-300 hover:text-[#111827] dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setInsightIndex((prev) => (prev + 1) % visibleInsights.length)
                }
                aria-label="Conseil suivant"
                className="w-6 h-6 rounded-lg border border-neutral-200 dark:border-slate-700 text-neutral-600 dark:text-slate-300 hover:text-[#111827] dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
