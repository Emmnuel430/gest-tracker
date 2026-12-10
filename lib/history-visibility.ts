/**
 * Logique pure et matrice de visibilité contextuelle de l'historique financier (v2.4.0 / v2.19.0)
 * Spécifications : rm.md Section 6.2 & Section 24 (Q37, Q38)
 */

export type HistoryTypeFilter = 'all' | 'INCOME' | 'EXPENSE' | 'TRANSFER';
export type HistorySummaryMode = 'full' | 'income_only' | 'expense_only' | 'transfer_only';

export interface HistoryVisibilityInput {
  period: string;
  type: HistoryTypeFilter;
  category: string;
  payment: string;
  activeTab?: 'list' | 'analytics' | 'comparison';
}

export interface HistoryVisibilityOutput {
  /** Mode d'affichage adaptatif du résumé financier (Q4 / Q37) */
  summaryMode: HistorySummaryMode;
  /** Affiche le bloc de résumé financier adaptatif */
  showFinancialSummary: boolean;
  /** Affiche l'onglet Graphiques & Répartitions */
  showAnalyticsTab: boolean;
  /** Affiche le graphique par moyen/compte dans l'onglet Graphiques (masqué si un seul compte filtré) */
  showPaymentChart: boolean;
  /** Affiche le basculeur Dépenses / Revenus dans l'onglet Graphiques lorsque type === 'all' */
  showAnalyticsTypeSwitch: boolean;
  /** Affiche l'onglet Comparatif vs Période précédente */
  showComparisonTab: boolean;
  /** Affiche la section comparaison par catégorie au sein du comparatif */
  showCategoryComparison: boolean;
  /** Affiche la section comparaison par moyen de paiement au sein du comparatif */
  showPaymentComparison: boolean;
  /** Libellé adapté au type : "Moyen de réception" (INCOME), "Portefeuille concerné" (TRANSFER) ou "Moyen de paiement" */
  paymentLabel: string;
  /** Onglet actif effectif (rabattu sur 'list' si l'onglet demandé est masqué) */
  effectiveActiveTab: 'list' | 'analytics' | 'comparison';
}

export function getHistoryVisibility(input: HistoryVisibilityInput): HistoryVisibilityOutput {
  const isIncome = input.type === 'INCOME';
  const isExpense = input.type === 'EXPENSE';
  const isTransfer = input.type === 'TRANSFER';
  const hasSpecificCategory =
    !isTransfer && input.category !== 'all' && input.category.trim().length > 0;
  const hasSpecificPayment = input.payment !== 'all' && input.payment.trim().length > 0;
  const isCustomPeriod = input.period === 'custom';
  const isAllPeriod = input.period === 'all';

  // 1. Mode de résumé financier adaptatif (Q4 / Q37)
  let summaryMode: HistorySummaryMode = 'full';
  if (isIncome) summaryMode = 'income_only';
  else if (isExpense) summaryMode = 'expense_only';
  else if (isTransfer) summaryMode = 'transfer_only';

  const showFinancialSummary = true;

  // 2. Onglet Comparatif : masqué en période 'custom', 'all' ou sur les virements 'TRANSFER'
  const showComparisonTab = !isCustomPeriod && !isAllPeriod && !isTransfer;

  // 3. Onglet Graphiques : masqué lorsqu'une catégorie spécifique est filtrée ou sur 'TRANSFER'
  const showAnalyticsTab = !hasSpecificCategory && !isTransfer;

  // 4. Graphique par compte dans Graphiques : masqué si un seul compte est déjà filtré
  const showPaymentChart = !hasSpecificPayment && !isTransfer;

  // 5. Basculeur Dépenses / Revenus dans Graphiques lorsque type === 'all'
  const showAnalyticsTypeSwitch = input.type === 'all';

  // 6. Comparatif par Catégorie : masqué si une catégorie est filtrée ou sur 'TRANSFER'
  const showCategoryComparison = !hasSpecificCategory && !isTransfer;

  // 7. Comparatif par Moyen : masqué si un moyen de paiement est filtré ou sur 'TRANSFER'
  const showPaymentComparison = !hasSpecificPayment && !isTransfer;

  // 8. Libellé contextuel
  const paymentLabel = isIncome
    ? 'Moyen de réception'
    : isTransfer
    ? 'Portefeuille concerné'
    : 'Moyen de paiement';

  // 9. Détermination de l'onglet actif avec redirection automatique
  let effectiveActiveTab: 'list' | 'analytics' | 'comparison' = input.activeTab || 'list';
  if (effectiveActiveTab === 'analytics' && !showAnalyticsTab) {
    effectiveActiveTab = 'list';
  } else if (effectiveActiveTab === 'comparison' && !showComparisonTab) {
    effectiveActiveTab = 'list';
  }

  return {
    summaryMode,
    showFinancialSummary,
    showAnalyticsTab,
    showPaymentChart,
    showAnalyticsTypeSwitch,
    showComparisonTab,
    showCategoryComparison,
    showPaymentComparison,
    paymentLabel,
    effectiveActiveTab,
  };
}
