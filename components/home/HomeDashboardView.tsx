'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FinancialSummary } from '@/types/statistics';
import { Transaction } from '@/types/transaction';
import { RecurringRuleItem } from '@/actions/recurring';
import { FinancialInsight } from '@/lib/insights';
import { filterAndSortUrgentRecurringRules } from '@/lib/recurring';
import { usePrivacyMode } from '@/lib/hooks/usePrivacyMode';
import { HomeUtilityHeader, HomePeriod } from '@/components/home/HomeUtilityHeader';
import { BalanceSummary } from '@/components/home/BalanceSummary';
import { HomeActions } from '@/components/home/HomeActions';
import { HomeContextualSlot } from '@/components/home/HomeContextualSlot';
import { RecentTransactionsList } from '@/components/home/RecentTransactionsList';

interface HomeDashboardViewProps {
  globalBalance: number;
  summaries: {
    today: FinancialSummary;
    week: FinancialSummary;
    month: FinancialSummary;
    year: FinancialSummary;
  };
  initialDueRules: RecurringRuleItem[];
  insights: FinancialInsight[];
  recentTransactions: Transaction[];
  currentMonth: string;
  currentMonthLabel: string;
}

export function HomeDashboardView({
  globalBalance,
  summaries,
  initialDueRules,
  insights,
  recentTransactions,
  currentMonth,
  currentMonthLabel,
}: HomeDashboardViewProps) {
  const router = useRouter();
  const [selectedPeriod, setSelectedPeriod] = useState<HomePeriod>('month');
  const { isHidden, togglePrivacy } = usePrivacyMode();
  const slotRef = useRef<HTMLDivElement>(null);

  const initialUrgentRules = useMemo(
    () => filterAndSortUrgentRecurringRules(initialDueRules),
    [initialDueRules]
  );

  const [urgentRules, setUrgentRules] = useState<RecurringRuleItem[]>(initialUrgentRules);

  useEffect(() => {
    setUrgentRules(initialUrgentRules);
  }, [initialUrgentRules]);

  const hasCriticalRecurring = useMemo(
    () => urgentRules.some((r) => (r.daysUntilDue ?? 99) <= 0),
    [urgentRules]
  );

  const handleRuleProcessed = (ruleId: string) => {
    setUrgentRules((prev) => prev.filter((r) => r.id !== ruleId));
  };

  const handleBellClick = () => {
    if (urgentRules.length > 0 && slotRef.current) {
      slotRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    router.push('/recurrences');
  };

  return (
    <div className="flex flex-col items-center space-y-3.5 sm:space-y-4">
      {/* Zone 1 : Header utilitaire compact (~48px) */}
      <HomeUtilityHeader
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
        currentMonthLabel={currentMonthLabel}
        isAmountHidden={isHidden}
        onTogglePrivacy={togglePrivacy}
        urgentRecurringCount={urgentRules.length}
        hasCriticalRecurring={hasCriticalRecurring}
        onBellClick={handleBellClick}
      />

      {/* Zone 2 : Carte Hero Financière unifiée (4-en-1) */}
      <BalanceSummary
        globalBalance={globalBalance}
        summaries={summaries}
        selectedPeriod={selectedPeriod}
        isAmountHidden={isHidden}
      />

      {/* Zone 3 : Actions rapides compactes (4 icônes horizontales) */}
      <HomeActions urgentRecurringCount={urgentRules.length} />

      {/* Zone 4 : Slot contextuel unique (Échéances urgentes OU Insight fermable) */}
      <div ref={slotRef} className="w-full">
        <HomeContextualSlot
          urgentRules={urgentRules}
          insights={insights}
          currentMonth={currentMonth}
          isAmountHidden={isHidden}
          onRuleProcessed={handleRuleProcessed}
        />
      </div>

      {/* Zone 5 : Dernières opérations (3 dernières opérations visibles au-dessus du fold) */}
      <RecentTransactionsList
        transactions={recentTransactions}
        isAmountHidden={isHidden}
        maxItems={3}
        variant="compact"
      />
    </div>
  );
}
