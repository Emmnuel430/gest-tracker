import { Metadata } from 'next';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { getDashboardDataAction } from '@/actions/transactions';
import { getDueRecurringRulesAction } from '@/actions/recurring';
import { getFinancialInsightsAction } from '@/actions/insights';
import { HomeDashboardView } from '@/components/home/HomeDashboardView';
import { requireOnboarding } from '@/lib/onboarding';
import { getTodayInTimeZone, formatCurrentMonthISO } from '@/lib/recurring';

export const metadata: Metadata = {
  title: 'GEST TRACKER — Tableau de bord',
  description: 'Tableau de bord financier personnel et suivi des dépenses et revenus',
};

export const dynamic = 'force-dynamic';

function formatShortMonthLabel(date: Date): string {
  const raw = format(date, 'MMM yyyy', { locale: fr });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export default async function AuthenticatedDashboardPage() {
  await requireOnboarding();

  const [result, dueRulesRes, insightsRes] = await Promise.all([
    getDashboardDataAction(),
    getDueRecurringRulesAction(),
    getFinancialInsightsAction(),
  ]);

  const today = getTodayInTimeZone();
  const currentMonth = formatCurrentMonthISO(today);
  const currentMonthLabel = formatShortMonthLabel(today);

  const dueRules =
    dueRulesRes.success && dueRulesRes.data ? dueRulesRes.data : [];
  const insights =
    insightsRes.success && insightsRes.data ? insightsRes.data : [];

  const emptySummary = {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    transactionCount: 0,
  };

  const globalBalance = result.success ? (result.data.globalBalance ?? 0) : 0;
  const summaries =
    result.success && result.data.summaries
      ? result.data.summaries
      : {
          today: emptySummary,
          week: emptySummary,
          month: result.success ? result.data.summary : emptySummary,
          year: emptySummary,
        };

  const recentTransactions = result.success
    ? result.data.recentTransactions
    : [];

  return (
    <HomeDashboardView
      globalBalance={globalBalance}
      summaries={summaries}
      initialDueRules={dueRules}
      insights={insights}
      recentTransactions={recentTransactions}
      currentMonth={currentMonth}
      currentMonthLabel={currentMonthLabel}
    />
  );
}
