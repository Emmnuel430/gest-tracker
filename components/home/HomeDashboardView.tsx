'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
import { UpcomingRecurrencesModal } from '@/components/home/UpcomingRecurrencesModal';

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
  const [selectedPeriod, setSelectedPeriod] = useState<HomePeriod>('month');
  const [isUpcomingModalOpen, setIsUpcomingModalOpen] = useState<boolean>(false);
  const { isHidden, togglePrivacy } = usePrivacyMode();

  // Toutes les récurrences actives non traitées du mois (entrées + sorties)
  const [pendingRules, setPendingRules] = useState<RecurringRuleItem[]>(initialDueRules);

  useEffect(() => {
    setPendingRules(initialDueRules);
  }, [initialDueRules]);

  // Sous-ensemble urgent/proche (J <= 7) pour le slot prioritaire du Home
  const urgentRules = useMemo(
    () => filterAndSortUrgentRecurringRules(pendingRules),
    [pendingRules]
  );

  const hasCriticalRecurring = useMemo(
    () => urgentRules.some((r) => (r.daysUntilDue ?? 99) <= 0),
    [urgentRules]
  );

  const handleRuleProcessed = (ruleId: string) => {
    setPendingRules((prev) => prev.filter((r) => r.id !== ruleId));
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
        urgentRecurringCount={pendingRules.length}
        hasCriticalRecurring={hasCriticalRecurring}
        onBellClick={() => setIsUpcomingModalOpen(true)}
      />

      {/* Zone 2 : Carte Hero Financière unifiée (4-en-1) */}
      <BalanceSummary
        globalBalance={globalBalance}
        summaries={summaries}
        selectedPeriod={selectedPeriod}
        isAmountHidden={isHidden}
      />

      {/* Zone 3 : Actions rapides compactes (4 icônes horizontales néobrutalistes) */}
      <HomeActions urgentRecurringCount={urgentRules.length} />

      {/* Zone 4 : Slot contextuel dynamique avec carrousel (Échéances urgentes OU Insights fermables) */}
      <div className="w-full">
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

      {/* Popup instantané de la cloche : toutes les récurrences à venir (entrées et sorties) */}
      <UpcomingRecurrencesModal
        isOpen={isUpcomingModalOpen}
        onClose={() => setIsUpcomingModalOpen(false)}
        rules={pendingRules}
        isAmountHidden={isHidden}
        onRuleProcessed={handleRuleProcessed}
      />
    </div>
  );
}
