'use client';

import React, { useState, useEffect, useCallback, useTransition } from 'react';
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
  ArrowDownLeft,
} from 'lucide-react';
import { RecurringRuleItem, processRecurringRuleAction } from '@/actions/recurring';
import { FinancialInsight } from '@/lib/insights';
import { formatDayOfMonthLabel } from '@/lib/recurring';
import { MASKED_COMPACT_PLACEHOLDER } from '@/lib/hooks/usePrivacyMode';
import { useReducedMotion } from '@/lib/hooks/useReducedMotion';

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
  const prefersReducedMotion = useReducedMotion();
  const [ruleIndex, setRuleIndex] = useState(0);
  const [insightIndex, setInsightIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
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

  const visibleInsights = insights.filter(
    (item) => !dismissedInsightIds.includes(item.id)
  );

  const isRecurringMode = urgentRules.length > 0;
  const activeCount = isRecurringMode ? urgentRules.length : visibleInsights.length;

  // Défilement automatique fluide du carrousel (6 s) avec pause au survol/focus/action et respect reduced-motion
  useEffect(() => {
    if (activeCount <= 1 || isPaused || isPending || prefersReducedMotion) {
      return;
    }

    const timer = setInterval(() => {
      if (isRecurringMode) {
        setRuleIndex((prev) => (prev + 1) % urgentRules.length);
      } else {
        setInsightIndex((prev) => (prev + 1) % visibleInsights.length);
      }
    }, 6000);

    return () => clearInterval(timer);
  }, [
    activeCount,
    isPaused,
    isPending,
    prefersReducedMotion,
    isRecurringMode,
    urgentRules.length,
    visibleInsights.length,
  ]);

  const handlePrev = useCallback(() => {
    setErrorMessage(null);
    if (isRecurringMode) {
      setRuleIndex((prev) => (prev === 0 ? urgentRules.length - 1 : prev - 1));
    } else if (visibleInsights.length > 0) {
      setInsightIndex((prev) =>
        prev === 0 ? visibleInsights.length - 1 : prev - 1
      );
    }
  }, [isRecurringMode, urgentRules.length, visibleInsights.length]);

  const handleNext = useCallback(() => {
    setErrorMessage(null);
    if (isRecurringMode) {
      setRuleIndex((prev) => (prev + 1) % urgentRules.length);
    } else if (visibleInsights.length > 0) {
      setInsightIndex((prev) => (prev + 1) % visibleInsights.length);
    }
  }, [isRecurringMode, urgentRules.length, visibleInsights.length]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (activeCount <= 1) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setTouchStartX(e.touches[0].clientX);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || activeCount <= 1) return;
    const deltaX = touchStartX - e.changedTouches[0].clientX;
    if (deltaX > 40) handleNext();
    else if (deltaX < -40) handlePrev();
    setTouchStartX(null);
  };

  // CAS 1 — Priorité haute : Carrousel d'échéances récurrentes urgentes/proches (J <= 7)
  if (isRecurringMode) {
    const safeRuleIndex = Math.min(ruleIndex, urgentRules.length - 1);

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

    return (
      <section
        aria-label="Carrousel des échéances récurrentes prioritaires"
        aria-roledescription="carousel"
        aria-live="polite"
        tabIndex={urgentRules.length > 1 ? 0 : undefined}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="w-full rounded-2xl border-2 border-[#111827] dark:border-[#F59E0B] bg-[#FFFBEB] dark:bg-[#1E293B] p-3.5 shadow-[4px_4px_0px_0px_#111827] dark:shadow-[4px_4px_0px_0px_#000000] transition-colors"
      >
        {/* Piste glissante du carrousel */}
        <div className="overflow-hidden">
          <div
            className={`flex ${
              prefersReducedMotion
                ? ''
                : 'transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)]'
            }`}
            style={{ transform: `translateX(-${safeRuleIndex * 100}%)` }}
          >
            {urgentRules.map((rule, idx) => {
              const isIncome = rule.type === 'INCOME';
              const isCritical = (rule.daysUntilDue ?? 99) <= 0;
              const dueLabel =
                rule.relativeLabel || formatDayOfMonthLabel(rule.dayOfMonth);

              return (
                <div
                  key={rule.id}
                  className="w-full shrink-0"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`Échéance ${idx + 1} sur ${urgentRules.length}`}
                  aria-hidden={safeRuleIndex !== idx}
                >
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        aria-hidden="true"
                        className="w-9 h-9 rounded-xl bg-[#FFE600] text-[#111827] border-2 border-[#111827] shadow-[2px_2px_0px_0px_#111827] flex items-center justify-center shrink-0"
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="w-4 h-4 text-[#16A34A] stroke-[2.75]" />
                        ) : (
                          <Repeat className="w-4 h-4 stroke-[2.5]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-black text-[#111827] dark:text-[#F8FAFC] truncate">
                          {rule.category} —{' '}
                          <span className="tabular-nums">
                            {isAmountHidden
                              ? MASKED_COMPACT_PLACEHOLDER
                              : `${isIncome ? '+' : ''}${formatCompactAmount(rule.amount)}`}
                          </span>
                        </p>
                        <p className="text-[11px] font-semibold text-neutral-700 dark:text-slate-300 truncate mt-0.5">
                          <span
                            className={
                              isCritical
                                ? 'font-black text-[#DC2626] dark:text-[#F87171]'
                                : 'font-black text-[#B45309] dark:text-[#FBBF24]'
                            }
                          >
                            {dueLabel}
                          </span>
                          {rule.payment ? ` · ${rule.payment}` : ''}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleProcess(rule.id, 'CONFIRM')}
                      disabled={isPending}
                      className="min-h-[36px] px-3 py-1.5 bg-[#111827] hover:bg-black dark:bg-[#FFE600] dark:hover:bg-[#FACC15] text-white dark:text-[#111827] font-black text-xs uppercase rounded-xl border-2 border-[#111827] shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none inline-flex items-center gap-1 transition-all disabled:opacity-50 cursor-pointer shrink-0"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Valider</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-2.5 p-2 rounded-lg bg-[#FEE2E2] dark:bg-[#7F1D1D]/40 border-2 border-[#111827] dark:border-[#DC2626] text-[11px] font-bold text-[#991B1B] dark:text-[#FCA5A5] flex items-start gap-1.5"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Barre inférieure : Ignorer + Contrôles carrousel néobrutalistes */}
        <div className="mt-2.5 pt-2 border-t-2 border-[#111827]/15 dark:border-slate-700 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleProcess(urgentRules[safeRuleIndex].id, 'SKIP')}
            disabled={isPending}
            className="text-[11px] font-black uppercase text-neutral-700 dark:text-slate-300 hover:text-[#111827] dark:hover:text-white underline-offset-2 hover:underline disabled:opacity-50 cursor-pointer"
          >
            Ignorer ce mois
          </button>

          {urgentRules.length > 1 && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1" role="tablist" aria-label="Sélection d'échéance">
                {urgentRules.map((r, idx) => (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={safeRuleIndex === idx}
                    aria-label={`Aller à l'échéance ${idx + 1}`}
                    onClick={() => setRuleIndex(idx)}
                    className={`h-2 rounded-full border border-[#111827] dark:border-slate-400 transition-all cursor-pointer ${
                      safeRuleIndex === idx
                        ? 'w-5 bg-[#111827] dark:bg-[#FFE600]'
                        : 'w-2 bg-amber-300 dark:bg-slate-600'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] font-black text-[#111827] dark:text-slate-200 tabular-nums">
                {safeRuleIndex + 1}/{urgentRules.length}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Échéance précédente"
                  className="w-6 h-6 rounded-lg border-2 border-[#111827] dark:border-slate-500 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white shadow-[1px_1px_0px_0px_#111827] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Échéance suivante"
                  className="w-6 h-6 rounded-lg border-2 border-[#111827] dark:border-slate-500 bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white shadow-[1px_1px_0px_0px_#111827] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // CAS 2 — Aucune échéance urgente : Carrousel néobrutaliste dynamique des conseils financiers (fermables)
  if (visibleInsights.length === 0) {
    return null;
  }

  const safeInsightIndex = Math.min(insightIndex, visibleInsights.length - 1);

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

  return (
    <section
      aria-label="Carrousel des conseils financiers"
      aria-roledescription="carousel"
      aria-live="polite"
      tabIndex={visibleInsights.length > 1 ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full rounded-2xl border-2 border-[#111827] dark:border-[#475569] bg-white dark:bg-[#1E293B] p-3.5 shadow-[4px_4px_0px_0px_#111827] dark:shadow-[4px_4px_0px_0px_#000000] transition-colors"
    >
      {/* Piste glissante du carrousel d'insights */}
      <div className="overflow-hidden">
        <div
          className={`flex ${
            prefersReducedMotion
              ? ''
              : 'transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)]'
          }`}
          style={{ transform: `translateX(-${safeInsightIndex * 100}%)` }}
        >
          {visibleInsights.map((insight, idx) => {
            let iconEl = (
              <Info className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] stroke-[2.5]" />
            );
            let iconBg = 'bg-[#DBEAFE] dark:bg-[#1E3A8A]/60';

            if (insight.severity === 'danger') {
              iconEl = (
                <AlertTriangle className="w-4 h-4 text-[#DC2626] dark:text-[#F87171] stroke-[2.5]" />
              );
              iconBg = 'bg-[#FEE2E2] dark:bg-[#7F1D1D]/60';
            } else if (insight.severity === 'warning') {
              iconEl = (
                <TrendingUp className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24] stroke-[2.5]" />
              );
              iconBg = 'bg-[#FEF3C7] dark:bg-[#78350F]/60';
            } else if (insight.severity === 'success') {
              iconEl = (
                <Sparkles className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] stroke-[2.5]" />
              );
              iconBg = 'bg-[#DCFCE7] dark:bg-[#064E3B]/60';
            }

            return (
              <div
                key={insight.id}
                className="w-full shrink-0"
                role="group"
                aria-roledescription="slide"
                aria-label={`Conseil ${idx + 1} sur ${visibleInsights.length}`}
                aria-hidden={safeInsightIndex !== idx}
              >
                <div className="flex items-start gap-2.5">
                  <div
                    aria-hidden="true"
                    className={`w-9 h-9 rounded-xl ${iconBg} border-2 border-[#111827] dark:border-[#475569] shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    {iconEl}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-xs font-black uppercase tracking-tight text-[#111827] dark:text-[#F8FAFC] leading-snug">
                        {insight.title}
                      </h2>
                      <button
                        type="button"
                        onClick={() => handleDismissInsight(insight.id)}
                        aria-label="Fermer ce conseil"
                        title="Fermer ce conseil"
                        className="w-6 h-6 -mt-0.5 -mr-0.5 rounded-lg border border-transparent hover:border-[#111827] dark:hover:border-slate-500 text-neutral-500 hover:text-[#111827] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-slate-700 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>
                    </div>
                    <p className="text-xs font-medium text-neutral-600 dark:text-slate-300 mt-0.5 leading-snug">
                      {insight.message}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contrôles néobrutalistes du carrousel */}
      {visibleInsights.length > 1 && (
        <div className="mt-2.5 pt-2 border-t border-neutral-200 dark:border-slate-700/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Sélection du conseil financier">
            {visibleInsights.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={safeInsightIndex === idx}
                aria-label={`Aller au conseil ${idx + 1}`}
                onClick={() => setInsightIndex(idx)}
                className={`h-2 rounded-full border border-[#111827] dark:border-slate-400 transition-all cursor-pointer ${
                  safeInsightIndex === idx
                    ? 'w-6 bg-[#FFE600]'
                    : 'w-2 bg-neutral-300 dark:bg-slate-600 hover:bg-neutral-400'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-black px-1.5 py-0.5 bg-neutral-100 dark:bg-[#0F172A] text-[#111827] dark:text-[#F8FAFC] border border-[#111827] dark:border-[#475569] rounded tabular-nums">
              {safeInsightIndex + 1}/{visibleInsights.length}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Conseil précédent"
              className="w-6 h-6 rounded-lg border-2 border-[#111827] dark:border-[#475569] bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white shadow-[1px_1px_0px_0px_#111827] active:translate-y-0.5 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Conseil suivant"
              className="w-6 h-6 rounded-lg border-2 border-[#111827] dark:border-[#475569] bg-white dark:bg-[#0F172A] text-[#111827] dark:text-white shadow-[1px_1px_0px_0px_#111827] active:translate-y-0.5 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
