import { getHistoryDataAction } from '@/actions/transactions';
import { HistoryView } from '@/components/history/HistoryView';
import { HistoryFiltersSchema } from '@/lib/validations';
import { requireOnboarding } from '@/lib/onboarding';
import { PeriodType } from '@/types/period';
import { HistoryTypeFilter } from '@/lib/history-visibility';

export const dynamic = 'force-dynamic';

interface HistoriquePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function HistoriquePage({ searchParams }: HistoriquePageProps) {
  await requireOnboarding();

  const resolvedParams = await searchParams;
  const rawPeriod = typeof resolvedParams.period === 'string' ? resolvedParams.period : 'month';
  const rawType = typeof resolvedParams.type === 'string' ? resolvedParams.type : 'all';
  const rawCategory = typeof resolvedParams.category === 'string' ? resolvedParams.category : 'all';
  const rawPayment = typeof resolvedParams.payment === 'string' ? resolvedParams.payment : 'all';
  const rawSearch = typeof resolvedParams.q === 'string' ? resolvedParams.q : '';
  const rawTab = typeof resolvedParams.tab === 'string' ? resolvedParams.tab : 'list';
  const rawStart = typeof resolvedParams.start === 'string' ? resolvedParams.start : undefined;
  const rawEnd = typeof resolvedParams.end === 'string' ? resolvedParams.end : undefined;

  const parsedFilters = HistoryFiltersSchema.safeParse({
    period: rawPeriod,
    type: rawType,
    category: rawCategory,
    payment: rawPayment,
    search: rawSearch,
    tab: rawTab,
    startDate: rawStart,
    endDate: rawEnd,
  });

  const filters = parsedFilters.success
    ? parsedFilters.data
    : {
        period: 'month' as const,
        type: 'all' as const,
        category: 'all',
        payment: 'all',
        search: '',
        tab: 'list' as const,
      };

  const bundleRes = await getHistoryDataAction(filters, 20);

  const initialTransactions = bundleRes.success && bundleRes.data ? bundleRes.data.page.items : [];
  const initialNextCursor = bundleRes.success && bundleRes.data ? bundleRes.data.page.nextCursor : null;
  const initialTotalCount = bundleRes.success && bundleRes.data ? bundleRes.data.page.totalCount : 0;
  const initialStats = bundleRes.success && bundleRes.data ? bundleRes.data.stats : null;

  const normalizedType: HistoryTypeFilter =
    filters.type === 'INCOME' || filters.type === 'EXPENSE' || filters.type === 'TRANSFER'
      ? filters.type
      : 'all';

  return (
    <HistoryView
      initialFilters={{
        period: (filters.period as PeriodType) || 'month',
        type: normalizedType,
        category:
          normalizedType === 'all' || normalizedType === 'TRANSFER'
            ? 'all'
            : filters.category || 'all',
        payment: filters.payment || 'all',
        search: filters.search || '',
        tab:
          filters.tab === 'analytics' || filters.tab === 'comparison' ? filters.tab : 'list',
        startDate: filters.startDate,
        endDate: filters.endDate,
      }}
      initialTransactions={initialTransactions}
      initialNextCursor={initialNextCursor}
      initialTotalCount={initialTotalCount}
      initialStats={initialStats}
    />
  );
}
