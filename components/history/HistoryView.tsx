'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  Filter,
  SlidersHorizontal,
  Printer,
  ListOrdered,
  PieChart,
  GitCompare,
  Loader2,
  RotateCcw,
  Search,
  X,
  ArrowRightLeft,
} from 'lucide-react';
import Link from 'next/link';
import { Transaction } from '@/types/transaction';
import { PeriodType } from '@/types/period';
import { PeriodSelector } from './PeriodSelector';
import { CategoryRanking } from './ExpenseRanking';
import { CategoryChart } from './ExpenseChart';
import { PaymentMethodChart } from './PaymentMethodChart';
import { PeriodComparison } from './PeriodComparison';
import { TransactionListItem } from '@/components/transactions/TransactionListItem';
import { TransactionDetailsModal } from '@/components/transactions/TransactionDetailsModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency } from '@/constants/config';
import {
  calculateFinancialSummary,
  calculateCategoryBreakdown,
  calculatePaymentMethodBreakdown,
} from '@/lib/statistics';
import { getDateRangeForPeriod, formatPeriodLabel } from '@/lib/dates';
import { useCategories, useWallets } from '@/components/providers/ReferenceDataProvider';
import {
  getHistoryDataAction,
  getTransactionsPageAction,
  HistoryStatsResult,
} from '@/actions/transactions';
import { HistoryFiltersInput } from '@/lib/validations';
import { getHistoryVisibility, HistoryTypeFilter } from '@/lib/history-visibility';
import { filterCategoriesByType } from '@/lib/categories';

type ActiveTab = 'list' | 'analytics' | 'comparison';

export interface InitialHistoryFilters {
  period?: PeriodType;
  type?: HistoryTypeFilter;
  category?: string;
  payment?: string;
  search?: string;
  tab?: ActiveTab;
  startDate?: string;
  endDate?: string;
}

interface HistoryViewProps {
  initialFilters?: InitialHistoryFilters;
  initialTransactions?: Transaction[];
  initialNextCursor?: string | null;
  initialTotalCount?: number;
  initialStats?: HistoryStatsResult | null;
}

interface HistoryQueryState {
  period: PeriodType;
  type: HistoryTypeFilter;
  category: string;
  payment: string;
  search: string;
  tab: ActiveTab;
  startDate: string;
  endDate: string;
}

function getDefaultMonthStartISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
}

function getDefaultTodayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function HistoryView({
  initialFilters,
  initialTransactions = [],
  initialNextCursor = null,
  initialTotalCount = 0,
  initialStats = null,
}: HistoryViewProps) {
  const { categories, getCategoryColor } = useCategories();
  const { wallets } = useWallets({ includeArchived: true, includeDeleted: true });

  // Initialisation déterministe depuis les props SSR (aucun useSearchParams ni fetch au montage)
  const initialPeriod: PeriodType = initialFilters?.period || 'month';
  const rawType = initialFilters?.type || 'all';
  const initialType: HistoryTypeFilter =
    rawType === 'INCOME' || rawType === 'EXPENSE' || rawType === 'TRANSFER' ? rawType : 'all';

  const rawCategory = initialFilters?.category || 'all';
  const initialCategory =
    initialType === 'all' || initialType === 'TRANSFER' ? 'all' : rawCategory;

  const initialPayment = initialFilters?.payment || 'all';
  const initialSearch = initialFilters?.search || '';
  const initialTab: ActiveTab =
    initialFilters?.tab === 'analytics' || initialFilters?.tab === 'comparison'
      ? initialFilters.tab
      : 'list';
  const initialStart = initialFilters?.startDate || getDefaultMonthStartISO();
  const initialEnd = initialFilters?.endDate || getDefaultTodayISO();

  // États principaux
  const [period, setPeriod] = useState<PeriodType>(initialPeriod);
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialTab);
  const [typeFilter, setTypeFilter] = useState<HistoryTypeFilter>(initialType);
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory);
  const [paymentFilter, setPaymentFilter] = useState<string>(initialPayment);
  const [searchInput, setSearchInput] = useState<string>(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialSearch);
  const [analyticsMode, setAnalyticsMode] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');

  // Pagination et données serveur
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
  const [totalCount, setTotalCount] = useState<number>(initialTotalCount || initialTransactions.length);
  const [isLoadingPage, setIsLoadingPage] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [serverStats, setServerStats] = useState<HistoryStatsResult | null>(initialStats);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  // Dates personnalisées initialisées depuis les props SSR (plus de date codée en dur)
  const [customStartDate, setCustomStartDate] = useState<string>(initialStart);
  const [customEndDate, setCustomEndDate] = useState<string>(initialEnd);
  const [appliedCustomDates, setAppliedCustomDates] = useState<{
    start: string;
    end: string;
  }>({
    start: initialStart,
    end: initialEnd,
  });

  const [isLoadingCustom, setIsLoadingCustom] = useState<boolean>(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(
    initialType !== 'all' || initialCategory !== 'all' || initialPayment !== 'all'
  );

  const requestIdRef = useRef<number>(0);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const applyFilterUpdateRef = useRef<
    (overrides: Partial<HistoryQueryState>, shouldFetch?: boolean) => void
  >(() => {});

  // Nettoyage du timer de recherche au démontage
  useEffect(() => {
    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current);
      }
    };
  }, []);

  // Synchronisation URL déclenchée uniquement lors d'une interaction utilisateur explicite
  const syncUrlParams = useCallback((state: HistoryQueryState) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();

    if (state.period !== 'month') params.set('period', state.period);
    if (state.tab !== 'list') params.set('tab', state.tab);
    if (state.type !== 'all') params.set('type', state.type);
    if (state.category !== 'all') params.set('category', state.category);
    if (state.payment !== 'all') params.set('payment', state.payment);
    if (state.search) params.set('q', state.search);
    if (state.period === 'custom') {
      params.set('start', state.startDate);
      params.set('end', state.endDate);
    }

    const queryString = params.toString();
    const newUrl = queryString ? `/historique?${queryString}` : '/historique';
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== newUrl) {
      window.history.replaceState(window.history.state, '', newUrl);
    }
  }, []);

  // Chargement serveur unifié (1 seul POST /historique, déclenché uniquement sur action utilisateur)
  const loadDataForState = useCallback(async (state: HistoryQueryState) => {
    const reqId = ++requestIdRef.current;
    setIsLoadingPage(true);
    const filterParams: HistoryFiltersInput = {
      period: state.period,
      type: state.type,
      category: state.category,
      payment: state.payment,
      search: state.search,
      startDate: state.period === 'custom' ? state.startDate : undefined,
      endDate: state.period === 'custom' ? state.endDate : undefined,
      tab: 'list',
    };

    try {
      const bundleRes = await getHistoryDataAction(filterParams, 20);
      if (reqId !== requestIdRef.current) return;

      if (bundleRes.success && bundleRes.data) {
        setTransactions(bundleRes.data.page.items);
        setNextCursor(bundleRes.data.page.nextCursor);
        setTotalCount(bundleRes.data.page.totalCount);
        setServerStats(bundleRes.data.stats);
      }
    } finally {
      if (reqId === requestIdRef.current) {
        setIsLoadingPage(false);
      }
    }
  }, []);

  const buildCurrentState = useCallback(
    (overrides?: Partial<HistoryQueryState>): HistoryQueryState => {
      const nextPeriod = overrides?.period ?? period;
      const nextType = overrides?.type ?? typeFilter;
      const nextCategory = overrides?.category ?? categoryFilter;
      const nextPayment = overrides?.payment ?? paymentFilter;
      const nextSearch = overrides?.search ?? debouncedSearch;
      const rawNextTab = overrides?.tab ?? activeTab;
      const nextStartDate = overrides?.startDate ?? appliedCustomDates.start;
      const nextEndDate = overrides?.endDate ?? appliedCustomDates.end;

      const nextVisibility = getHistoryVisibility({
        period: nextPeriod,
        type: nextType,
        category: nextCategory,
        payment: nextPayment,
        activeTab: rawNextTab,
      });

      return {
        period: nextPeriod,
        type: nextType,
        category: nextCategory,
        payment: nextPayment,
        search: nextSearch,
        tab: nextVisibility.effectiveActiveTab,
        startDate: nextStartDate,
        endDate: nextEndDate,
      };
    },
    [period, typeFilter, categoryFilter, paymentFilter, debouncedSearch, activeTab, appliedCustomDates]
  );

  const applyFilterUpdate = useCallback(
    (overrides: Partial<HistoryQueryState>, shouldFetch = true) => {
      const nextState = buildCurrentState(overrides);
      setPeriod(nextState.period);
      setTypeFilter(nextState.type);
      setCategoryFilter(nextState.category);
      setPaymentFilter(nextState.payment);
      setDebouncedSearch(nextState.search);
      setActiveTab(nextState.tab);
      if (overrides.startDate !== undefined || overrides.endDate !== undefined) {
        setAppliedCustomDates({ start: nextState.startDate, end: nextState.endDate });
      }
      syncUrlParams(nextState);
      if (shouldFetch) {
        void loadDataForState(nextState);
      }
    },
    [buildCurrentState, syncUrlParams, loadDataForState]
  );

  useEffect(() => {
    applyFilterUpdateRef.current = applyFilterUpdate;
  }, [applyFilterUpdate]);

  // Nombre de filtres actifs
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (typeFilter !== 'all') count++;
    if (categoryFilter !== 'all') count++;
    if (paymentFilter !== 'all') count++;
    if (debouncedSearch.length > 0) count++;
    return count;
  }, [typeFilter, categoryFilter, paymentFilter, debouncedSearch]);

  const hasActiveFilters = activeFiltersCount > 0;

  const resetAllFilters = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchInput('');
    applyFilterUpdate({
      type: 'all',
      category: 'all',
      payment: 'all',
      search: '',
    });
  };

  // Catégories dépendantes du type sélectionné
  const availableCategories = useMemo(() => {
    if (typeFilter === 'all' || typeFilter === 'TRANSFER') return [];
    return filterCategoriesByType(categories, typeFilter);
  }, [categories, typeFilter]);

  const handlePeriodChange = (newPeriod: PeriodType) => {
    if (newPeriod === period) return;
    applyFilterUpdate({ period: newPeriod }, newPeriod !== 'custom');
  };

  const handleTypeChange = (newType: HistoryTypeFilter) => {
    let nextCategory = categoryFilter;
    if (newType === 'all' || newType === 'TRANSFER') {
      nextCategory = 'all';
    } else {
      const allowed = filterCategoriesByType(categories, newType);
      const stillValid = allowed.some(
        (c) => c.name.toLowerCase() === categoryFilter.toLowerCase()
      );
      if (!stillValid) {
        nextCategory = 'all';
      }
    }
    applyFilterUpdate({ type: newType, category: nextCategory });
  };

  const handleCategoryChange = (newCategory: string) => {
    applyFilterUpdate({ category: newCategory });
  };

  const handlePaymentChange = (newPayment: string) => {
    applyFilterUpdate({ payment: newPayment });
  };

  const handleSearchInputChange = (value: string) => {
    setSearchInput(value);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    const trimmed = value.trim();
    searchTimerRef.current = setTimeout(() => {
      searchTimerRef.current = null;
      applyFilterUpdateRef.current({ search: trimmed });
    }, 300);
  };

  const handleClearSearch = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchInput('');
    if (debouncedSearch !== '') {
      applyFilterUpdate({ search: '' });
    }
  };

  const handleTabChange = (nextTab: ActiveTab) => {
    if (nextTab === activeTab) return;
    applyFilterUpdate({ tab: nextTab }, false);
  };

  // Liste dynamique des portefeuilles disponibles (hors chaînes composites "A -> B")
  const availablePayments = useMemo(() => {
    const set = new Set<string>();
    for (const w of wallets) {
      if (w.name) set.add(w.name);
    }
    for (const t of initialTransactions) {
      if (t.payment && t.type !== 'TRANSFER' && !t.payment.includes(' -> ')) {
        set.add(t.payment);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [wallets, initialTransactions]);

  const walletStatusMap = useMemo(() => {
    const map = new Map<string, { isDeleted?: boolean; isArchived?: boolean }>();
    for (const w of wallets) {
      map.set(w.name.toLowerCase(), { isDeleted: w.isDeleted, isArchived: w.isArchived });
    }
    return map;
  }, [wallets]);

  // Matrice de visibilité étendue (v2.19.0)
  const visibility = useMemo(() => {
    return getHistoryVisibility({
      period,
      type: typeFilter,
      category: categoryFilter,
      payment: paymentFilter,
      activeTab,
    });
  }, [period, typeFilter, categoryFilter, paymentFilter, activeTab]);

  const currentRange = useMemo(() => {
    if (period === 'custom') {
      return getDateRangeForPeriod('custom', appliedCustomDates.start, appliedCustomDates.end);
    }
    return getDateRangeForPeriod(period);
  }, [period, appliedCustomDates]);

  const handleLoadMore = async () => {
    if (!nextCursor || isLoadingMore) return;
    setIsLoadingMore(true);
    const filterParams: HistoryFiltersInput = {
      period,
      type: typeFilter,
      category: categoryFilter,
      payment: paymentFilter,
      search: debouncedSearch,
      startDate: period === 'custom' ? appliedCustomDates.start : undefined,
      endDate: period === 'custom' ? appliedCustomDates.end : undefined,
      tab: 'list',
    };

    try {
      const res = await getTransactionsPageAction(filterParams, nextCursor, 20);
      if (res.success && res.data) {
        setTransactions((prev) => [...prev, ...res.data.items]);
        setNextCursor(res.data.nextCursor);
      }
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleTransactionDeleted = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setTotalCount((prev) => Math.max(0, prev - 1));
    void loadDataForState(buildCurrentState());
  };

  const handleTransactionUpdated = (updated: Transaction) => {
    setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    void loadDataForState(buildCurrentState());
  };

  const handleCustomDateChange = (start: string, end: string) => {
    setCustomStartDate(start);
    setCustomEndDate(end);
  };

  const handleApplyCustomRange = async () => {
    setIsLoadingCustom(true);
    const nextState = buildCurrentState({
      period: 'custom',
      startDate: customStartDate,
      endDate: customEndDate,
    });
    setPeriod('custom');
    setActiveTab(nextState.tab);
    setAppliedCustomDates({
      start: customStartDate,
      end: customEndDate,
    });
    syncUrlParams(nextState);
    try {
      await loadDataForState(nextState);
    } finally {
      setIsLoadingCustom(false);
    }
  };

  // Type effectif pour l'onglet Graphiques (explicitement basculable lorsque type === 'all')
  const effectiveAnalyticsType: 'INCOME' | 'EXPENSE' =
    typeFilter === 'INCOME'
      ? 'INCOME'
      : typeFilter === 'EXPENSE'
      ? 'EXPENSE'
      : analyticsMode;

  const summary = serverStats?.summary || calculateFinancialSummary(transactions);
  const transferVolume =
    serverStats?.transferVolume ??
    transactions
      .filter((t) => t.type === 'TRANSFER')
      .reduce((acc, t) => acc + Math.abs(Number(t.amount)), 0);
  const transferCount =
    serverStats?.transferCount ??
    transactions.filter((t) => t.type === 'TRANSFER').length;

  const categoryBreakdown =
    effectiveAnalyticsType === 'INCOME'
      ? serverStats?.incomeCategoryBreakdown ||
        calculateCategoryBreakdown(transactions, 'INCOME', getCategoryColor)
      : serverStats?.categoryBreakdown ||
        calculateCategoryBreakdown(transactions, 'EXPENSE', getCategoryColor);

  const paymentBreakdown =
    effectiveAnalyticsType === 'INCOME'
      ? serverStats?.incomePaymentBreakdown ||
        calculatePaymentMethodBreakdown(transactions.filter((t) => t.type === 'INCOME'))
      : serverStats?.paymentBreakdown ||
        calculatePaymentMethodBreakdown(transactions.filter((t) => t.type === 'EXPENSE'));

  const visibleTabsCount =
    1 + (visibility.showAnalyticsTab ? 1 : 0) + (visibility.showComparisonTab ? 1 : 0);

  const typeDisplayLabel: Record<HistoryTypeFilter, string> = {
    all: 'Tous',
    INCOME: 'Entrées',
    EXPENSE: 'Sorties',
    TRANSFER: 'Virements',
  };

  return (
    <div className="w-full space-y-4">
      {/* En-tête avec navigation retour, PDF et filtres */}
      <div className="flex items-center justify-between">
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 font-black text-xs uppercase px-3 py-1.5 bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] text-[#111827] dark:text-[#F8FAFC] rounded-lg shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all"
        >
          <ArrowLeft className="w-4 h-4 stroke-3" />
          Accueil
        </Link>

        <h1 className="text-lg font-black uppercase tracking-tight text-[#111827] dark:text-[#F8FAFC]">
          Historique
        </h1>

        <div className="flex items-center gap-1.5">
          <a
            href={`/api/export/pdf?period=${period}&type=${typeFilter}&category=${encodeURIComponent(
              categoryFilter
            )}&payment=${encodeURIComponent(paymentFilter)}${
              debouncedSearch ? `&q=${encodeURIComponent(debouncedSearch)}` : ''
            }${
              period === 'custom'
                ? `&start=${appliedCustomDates.start}&end=${appliedCustomDates.end}`
                : ''
            }`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 border-2 border-[#111827] dark:border-[#334155] rounded-lg bg-white dark:bg-[#1E293B] shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] hover:bg-[#DBEAFE] dark:hover:bg-[#1E3A8A] transition-all cursor-pointer flex items-center gap-1 font-black text-xs text-[#111827] dark:text-white"
            title="Exporter / Imprimer en PDF"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">PDF</span>
          </a>

          <button
            type="button"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            aria-pressed={showAdvancedFilters}
            className={`p-1.5 border-2 border-[#111827] dark:border-[#334155] rounded-lg shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] transition-all cursor-pointer flex items-center gap-1.5 ${
              hasActiveFilters
                ? 'bg-[#FFE600] text-[#111827] border-[#111827] dark:border-white'
                : showAdvancedFilters
                ? 'bg-[#DBEAFE] dark:bg-[#1E3A8A] text-[#1D4ED8] dark:text-white'
                : 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-[#F8FAFC]'
            }`}
            title="Filtres précis"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {hasActiveFilters && (
              <span className="w-4 h-4 text-[10px] font-black rounded-full bg-[#111827] text-white flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 1. Sélecteur de Période */}
      <PeriodSelector
        currentPeriod={period}
        onSelectPeriod={handlePeriodChange}
        customStartDate={customStartDate}
        customEndDate={customEndDate}
        onCustomDateChange={handleCustomDateChange}
        onApplyCustomRange={handleApplyCustomRange}
        isLoading={isLoadingCustom}
      />

      {/* 1 bis. Barre de recherche rapide */}
      <div className="relative">
        <Search
          aria-hidden="true"
          className="w-4 h-4 text-neutral-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
        />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => handleSearchInputChange(e.target.value)}
          placeholder="Rechercher une note, catégorie ou compte..."
          aria-label="Rechercher dans l'historique"
          className="w-full bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] rounded-xl pl-9 pr-9 py-2 text-xs sm:text-sm font-semibold text-[#111827] dark:text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] focus:outline-none"
        />
        {searchInput && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Effacer la recherche"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-neutral-500 hover:text-[#111827] dark:hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        )}
      </div>

      {/* Filtres avancés dépliables */}
      {showAdvancedFilters && (
        <div className="bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] rounded-xl p-4 shadow-[4px_4px_0px_0px_#111827] dark:shadow-[4px_4px_0px_0px_#000000] space-y-3">
          <div className="flex items-center justify-between border-b-2 border-[#111827] dark:border-[#334155] pb-2">
            <span className="font-black text-xs uppercase flex items-center gap-1.5 text-[#111827] dark:text-[#F8FAFC]">
              <Filter className="w-3.5 h-3.5" />
              Filtres Précis
            </span>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400 hover:text-[#111827] dark:hover:text-white underline cursor-pointer"
            >
              Réinitialiser
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Type d'opération (incluant TRANSFER) */}
            <div>
              <label className="block text-[11px] font-black uppercase mb-1 text-[#111827] dark:text-neutral-300">
                Type
              </label>
              <select
                value={typeFilter}
                onChange={(e) => handleTypeChange(e.target.value as HistoryTypeFilter)}
                className="w-full bg-[#EFF6FF] dark:bg-[#131C31] border-2 border-[#111827] dark:border-[#334155] rounded-lg p-2 text-xs font-bold text-[#111827] dark:text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]"
              >
                <option value="all">Tous les types</option>
                <option value="INCOME">Entrants (Revenus)</option>
                <option value="EXPENSE">Sortants (Dépenses)</option>
                <option value="TRANSFER">Virements internes</option>
              </select>
            </div>

            {/* Catégorie dépendante du type */}
            <div>
              <label className="block text-[11px] font-black uppercase mb-1 text-[#111827] dark:text-neutral-300">
                Catégorie
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => handleCategoryChange(e.target.value)}
                disabled={typeFilter === 'all' || typeFilter === 'TRANSFER'}
                className={`w-full border-2 border-[#111827] dark:border-[#334155] rounded-lg p-2 text-xs font-bold text-[#111827] dark:text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000] ${
                  typeFilter === 'all' || typeFilter === 'TRANSFER'
                    ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-not-allowed opacity-60'
                    : 'bg-[#EFF6FF] dark:bg-[#131C31]'
                }`}
              >
                <option value="all">Toutes les catégories</option>
                {availableCategories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              {(typeFilter === 'all' || typeFilter === 'TRANSFER') && (
                <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-bold mt-1 italic">
                  {typeFilter === 'TRANSFER'
                    ? 'Non applicable aux virements'
                    : "Choisissez d'abord Entrants ou Sortants"}
                </p>
              )}
            </div>

            {/* Portefeuille / Moyen */}
            <div>
              <label className="block text-[11px] font-black uppercase mb-1 text-[#111827] dark:text-neutral-300">
                {visibility.paymentLabel}
              </label>
              <select
                value={paymentFilter}
                onChange={(e) => handlePaymentChange(e.target.value)}
                className="w-full bg-[#EFF6FF] dark:bg-[#131C31] border-2 border-[#111827] dark:border-[#334155] rounded-lg p-2 text-xs font-bold text-[#111827] dark:text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]"
              >
                <option value="all">Tous les comptes</option>
                {availablePayments.map((p) => {
                  const status = walletStatusMap.get(p.toLowerCase());
                  const suffix = status?.isDeleted
                    ? ' (supprimé)'
                    : status?.isArchived
                      ? ' (archivé)'
                      : '';
                  return (
                    <option key={p} value={p}>
                      {p}{suffix}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Chips de filtres actifs (visibles même quand le panneau est replié) */}
      {hasActiveFilters && (
        <div className="flex items-center flex-wrap gap-1.5">
          {typeFilter !== 'all' && (
            <button
              type="button"
              onClick={() => handleTypeChange('all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black bg-[#FFE600] text-[#111827] border-2 border-[#111827] shadow-[1.5px_1.5px_0px_0px_#111827] cursor-pointer"
            >
              <span>Type : {typeDisplayLabel[typeFilter]}</span>
              <X className="w-3 h-3 stroke-[3]" />
            </button>
          )}
          {categoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white border-2 border-[#111827] dark:border-[#475569] shadow-[1.5px_1.5px_0px_0px_#111827] cursor-pointer"
            >
              <span>Catégorie : {categoryFilter}</span>
              <X className="w-3 h-3 stroke-[3]" />
            </button>
          )}
          {paymentFilter !== 'all' && (
            <button
              type="button"
              onClick={() => handlePaymentChange('all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white border-2 border-[#111827] dark:border-[#475569] shadow-[1.5px_1.5px_0px_0px_#111827] cursor-pointer"
            >
              <span>Compte : {paymentFilter}</span>
              <X className="w-3 h-3 stroke-[3]" />
            </button>
          )}
          {debouncedSearch && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black bg-[#DBEAFE] dark:bg-[#1E3A8A] text-[#1D4ED8] dark:text-white border-2 border-[#111827] dark:border-white shadow-[1.5px_1.5px_0px_0px_#111827] cursor-pointer"
            >
              <span>&laquo; {debouncedSearch} &raquo;</span>
              <X className="w-3 h-3 stroke-[3]" />
            </button>
          )}
        </div>
      )}

      {/* 2. Résumé financier adaptatif selon le type filtré (Q4 / Q37) */}
      {visibility.showFinancialSummary && (
        <>
          {visibility.summaryMode === 'full' && (
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="bg-[#F0FDF4] dark:bg-[#062413] border-2 border-[#111827] dark:border-[#334155] rounded-xl p-3 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] text-center">
                <p className="text-[10px] font-black uppercase text-neutral-600 dark:text-neutral-400">Total Entrées</p>
                <p className="text-xs sm:text-sm font-black text-[#16A34A] tabular-nums truncate">
                  +{formatCurrency(Math.abs(Number(summary.totalIncome)))}
                </p>
              </div>

              <div className="bg-[#FEF2F2] dark:bg-[#2C0B0E] border-2 border-[#111827] dark:border-[#334155] rounded-xl p-3 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] text-center">
                <p className="text-[10px] font-black uppercase text-neutral-600 dark:text-neutral-400">Total Sorties</p>
                <p className="text-xs sm:text-sm font-black text-[#DC2626] tabular-nums truncate">
                  -{formatCurrency(Math.abs(Number(summary.totalExpense)))}
                </p>
              </div>

              <div className="bg-[#EFF6FF] dark:bg-[#131C31] border-2 border-[#111827] dark:border-[#334155] rounded-xl p-3 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] text-center">
                <p className="text-[10px] font-black uppercase text-neutral-600 dark:text-neutral-400">Solde Période</p>
                <p
                  className={`text-xs sm:text-sm font-black tabular-nums truncate ${
                    summary.balance >= 0 ? 'text-[#111827] dark:text-white' : 'text-[#DC2626]'
                  }`}
                >
                  {formatCurrency(summary.balance)}
                </p>
              </div>
            </div>
          )}

          {visibility.summaryMode === 'income_only' && (
            <div className="bg-[#F0FDF4] dark:bg-[#062413] border-2 border-[#111827] dark:border-[#334155] rounded-xl p-3.5 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-black uppercase text-neutral-600 dark:text-neutral-400">
                  Total Entrées filtrées
                </p>
                <p className="text-base sm:text-lg font-black text-[#16A34A] tabular-nums">
                  +{formatCurrency(Math.abs(Number(summary.totalIncome)))}
                </p>
              </div>
              <span className="text-[11px] font-black uppercase px-2.5 py-1 rounded-lg bg-white dark:bg-[#0F172A] border-2 border-[#111827] dark:border-[#334155] text-[#111827] dark:text-white tabular-nums">
                {totalCount} opération{totalCount > 1 ? 's' : ''}
              </span>
            </div>
          )}

          {visibility.summaryMode === 'expense_only' && (
            <div className="bg-[#FEF2F2] dark:bg-[#2C0B0E] border-2 border-[#111827] dark:border-[#334155] rounded-xl p-3.5 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-black uppercase text-neutral-600 dark:text-neutral-400">
                  Total Sorties filtrées
                </p>
                <p className="text-base sm:text-lg font-black text-[#DC2626] tabular-nums">
                  -{formatCurrency(Math.abs(Number(summary.totalExpense)))}
                </p>
              </div>
              <span className="text-[11px] font-black uppercase px-2.5 py-1 rounded-lg bg-white dark:bg-[#0F172A] border-2 border-[#111827] dark:border-[#334155] text-[#111827] dark:text-white tabular-nums">
                {totalCount} opération{totalCount > 1 ? 's' : ''}
              </span>
            </div>
          )}

          {visibility.summaryMode === 'transfer_only' && (
            <div className="bg-[#EFF6FF] dark:bg-[#131C31] border-2 border-[#111827] dark:border-[#334155] rounded-xl p-3.5 shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-black uppercase text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-[#2563EB]" />
                  Volume transféré (hors revenus et dépenses)
                </p>
                <p className="text-base sm:text-lg font-black text-[#111827] dark:text-white tabular-nums">
                  {formatCurrency(transferVolume)}
                </p>
              </div>
              <span className="text-[11px] font-black uppercase px-2.5 py-1 rounded-lg bg-white dark:bg-[#0F172A] border-2 border-[#111827] dark:border-[#334155] text-[#111827] dark:text-white tabular-nums">
                {transferCount} virement{transferCount > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </>
      )}

      {/* Affichage officiel de la période */}
      <div className="text-center">
        <span className="inline-block text-[11px] font-black uppercase px-3 py-1 bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] rounded-md shadow-[1px_1px_0px_0px_#111827] dark:shadow-[1px_1px_0px_0px_#000000] text-[#111827] dark:text-[#F8FAFC]">
          {formatPeriodLabel(period, currentRange)}
        </span>
      </div>

      {/* 3. Onglets de l'historique : Opérations | Graphiques | Comparatif selon matrice */}
      <div
        className={`grid gap-1.5 p-1 bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] rounded-xl shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] ${
          visibleTabsCount === 1 ? 'grid-cols-1' : visibleTabsCount === 2 ? 'grid-cols-2' : 'grid-cols-3'
        }`}
      >
        <button
          type="button"
          onClick={() => handleTabChange('list')}
          className={`py-2 px-1 text-center font-black text-xs uppercase rounded-lg border-2 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'list'
              ? 'bg-[#2563EB] border-[#111827] dark:border-white text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]'
              : 'border-transparent text-neutral-700 dark:text-neutral-300 hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          <ListOrdered className="w-3.5 h-3.5" />
          <span className="truncate">Opérations ({totalCount})</span>
        </button>

        {visibility.showAnalyticsTab && (
          <button
            type="button"
            onClick={() => handleTabChange('analytics')}
            className={`py-2 px-1 text-center font-black text-xs uppercase rounded-lg border-2 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-[#2563EB] border-[#111827] dark:border-white text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]'
                : 'border-transparent text-neutral-700 dark:text-neutral-300 hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            <PieChart className="w-3.5 h-3.5" />
            <span>Graphiques</span>
          </button>
        )}

        {visibility.showComparisonTab && (
          <button
            type="button"
            onClick={() => handleTabChange('comparison')}
            className={`py-2 px-1 text-center font-black text-xs uppercase rounded-lg border-2 transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'comparison'
                ? 'bg-[#2563EB] border-[#111827] dark:border-white text-white shadow-[2px_2px_0px_0px_#111827] dark:shadow-[2px_2px_0px_0px_#000000]'
                : 'border-transparent text-neutral-700 dark:text-neutral-300 hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Comparatif</span>
          </button>
        )}
      </div>

      {/* 4. Contenu selon l'onglet actif */}

      {/* Onglet 1 : Liste des Opérations avec pagination par curseur */}
      {activeTab === 'list' && (
        <div className="space-y-3">
          {isLoadingPage ? (
            <div className="p-8 text-center bg-white dark:bg-[#1E293B] border-2 border-[#111827] dark:border-[#334155] rounded-xl flex items-center justify-center gap-2 font-black text-xs uppercase">
              <Loader2 className="w-4 h-4 animate-spin" />
              Chargement des opérations...
            </div>
          ) : transactions.length === 0 ? (
            <div className="space-y-3">
              <EmptyState
                title={hasActiveFilters ? 'Aucune opération pour ces filtres' : 'Aucune opération sur cette plage'}
                description={
                  hasActiveFilters
                    ? 'Aucune transaction ne correspond aux critères sélectionnés. Vous pouvez réinitialiser les filtres pour retrouver toutes vos opérations.'
                    : 'Ajustez les dates ou appliquez une plage plus large pour afficher vos opérations.'
                }
                actionLabel={hasActiveFilters ? undefined : 'Enregistrer une opération'}
                actionHref={hasActiveFilters ? undefined : '/sortant'}
              />
              {hasActiveFilters && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-xs uppercase rounded-xl border-2 border-[#111827] dark:border-white shadow-[3px_3px_0px_0px_#111827] dark:shadow-[3px_3px_0px_0px_#000000] cursor-pointer transition-all active:translate-x-0.5 active:translate-y-0.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 stroke-2.5" />
                    <span>Réinitialiser les filtres</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {transactions.map((tx) => (
                <TransactionListItem
                  key={tx.id}
                  transaction={tx}
                  onClick={(clickedTx) => setSelectedTransaction(clickedTx)}
                />
              ))}

              {nextCursor && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="w-full py-2.5 px-4 bg-[#FFE600] text-[#111827] border-2 border-[#111827] rounded-xl font-black text-xs uppercase shadow-[3px_3px_0px_0px_#111827] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isLoadingMore && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {isLoadingMore
                      ? 'Chargement...'
                      : `Charger plus (${transactions.length} sur ${totalCount})`}
                  </button>
                </div>
              )}
            </div>
          )}

          <TransactionDetailsModal
            transaction={selectedTransaction}
            isOpen={Boolean(selectedTransaction)}
            onClose={() => setSelectedTransaction(null)}
            onDeleted={(deletedId) => {
              setSelectedTransaction(null);
              handleTransactionDeleted(deletedId);
            }}
            onUpdated={(updatedTx) => {
              setSelectedTransaction(null);
              handleTransactionUpdated(updatedTx);
            }}
          />
        </div>
      )}

      {/* Onglet 2 : Graphiques et Répartition */}
      {activeTab === 'analytics' && visibility.showAnalyticsTab && (
        <div className="space-y-4">
          {/* Sélecteur explicite Dépenses / Revenus lorsque type === 'all' (Q38) */}
          {visibility.showAnalyticsTypeSwitch && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-100 dark:bg-[#0F172A] border-2 border-[#111827] dark:border-[#334155] rounded-xl">
              <button
                type="button"
                onClick={() => setAnalyticsMode('EXPENSE')}
                className={`py-1.5 px-3 rounded-lg text-xs font-black uppercase border-2 transition-all cursor-pointer ${
                  analyticsMode === 'EXPENSE'
                    ? 'bg-[#DC2626] text-white border-[#111827] shadow-[2px_2px_0px_0px_#111827]'
                    : 'border-transparent text-neutral-600 dark:text-slate-300'
                }`}
              >
                Dépenses
              </button>
              <button
                type="button"
                onClick={() => setAnalyticsMode('INCOME')}
                className={`py-1.5 px-3 rounded-lg text-xs font-black uppercase border-2 transition-all cursor-pointer ${
                  analyticsMode === 'INCOME'
                    ? 'bg-[#16A34A] text-white border-[#111827] shadow-[2px_2px_0px_0px_#111827]'
                    : 'border-transparent text-neutral-600 dark:text-slate-300'
                }`}
              >
                Revenus
              </button>
            </div>
          )}

          {categoryBreakdown.length === 0 ? (
            <EmptyState
              title={
                effectiveAnalyticsType === 'INCOME'
                  ? 'Aucune entrée sur cette plage'
                  : 'Aucune dépense sur cette plage'
              }
              description="Les graphiques s'afficheront dès que des opérations seront trouvées sur la période."
              actionLabel={
                effectiveAnalyticsType === 'INCOME' ? 'Ajouter un revenu' : 'Ajouter une dépense'
              }
              actionHref={effectiveAnalyticsType === 'INCOME' ? '/entrant' : '/sortant'}
            />
          ) : (
            <>
              <CategoryChart data={categoryBreakdown} type={effectiveAnalyticsType} />
              <CategoryRanking breakdown={categoryBreakdown} type={effectiveAnalyticsType} />
              {visibility.showPaymentChart && (
                <PaymentMethodChart
                  breakdown={paymentBreakdown}
                  label={
                    effectiveAnalyticsType === 'INCOME'
                      ? 'Moyen de réception'
                      : 'Moyen de paiement'
                  }
                  type={effectiveAnalyticsType}
                />
              )}
            </>
          )}
        </div>
      )}

      {/* Onglet 3 : Comparatif contextuel */}
      {activeTab === 'comparison' && visibility.showComparisonTab && (
        <PeriodComparison
          data={serverStats?.periodComparison}
          transactions={transactions}
          period={period}
          currentRange={currentRange}
          typeFilter={typeFilter === 'INCOME' ? 'INCOME' : typeFilter === 'EXPENSE' ? 'EXPENSE' : 'all'}
          showCategorySection={visibility.showCategoryComparison}
          showPaymentSection={visibility.showPaymentComparison}
          paymentLabel={visibility.paymentLabel}
        />
      )}
    </div>
  );
}
