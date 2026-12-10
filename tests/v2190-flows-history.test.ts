import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { getHistoryVisibility } from '../lib/history-visibility';
import { HistoryFiltersSchema } from '../lib/validations';

describe('Version 2.19.0 — Page /virement, Fiabilisation Flux & Refonte Filtres /historique', () => {
  const rootDir = path.resolve(__dirname, '..');

  test('Matrice de visibilité /historique : mode TRANSFER masque Graphiques et Comparatif', () => {
    const vis = getHistoryVisibility({
      period: 'month',
      type: 'TRANSFER',
      category: 'all',
      payment: 'all',
      activeTab: 'analytics',
    });

    assert.equal(vis.summaryMode, 'transfer_only');
    assert.equal(vis.showFinancialSummary, true);
    assert.equal(vis.showAnalyticsTab, false);
    assert.equal(vis.showComparisonTab, false);
    assert.equal(vis.showPaymentChart, false);
    assert.equal(vis.paymentLabel, 'Portefeuille concerné');
    assert.equal(vis.effectiveActiveTab, 'list');
  });

  test('Matrice de visibilité /historique : compte unique masque PaymentMethodChart et période all masque Comparatif', () => {
    const visWallet = getHistoryVisibility({
      period: 'month',
      type: 'all',
      category: 'all',
      payment: 'Wave',
      activeTab: 'analytics',
    });
    assert.equal(visWallet.showPaymentChart, false);
    assert.equal(visWallet.showPaymentComparison, false);
    assert.equal(visWallet.showAnalyticsTypeSwitch, true);

    const visAllPeriod = getHistoryVisibility({
      period: 'all',
      type: 'EXPENSE',
      category: 'all',
      payment: 'all',
      activeTab: 'comparison',
    });
    assert.equal(visAllPeriod.showComparisonTab, false);
    assert.equal(visAllPeriod.effectiveActiveTab, 'list');
    assert.equal(visAllPeriod.summaryMode, 'expense_only');
  });

  test('HistoryFiltersSchema : accepte type TRANSFER et recherche textuelle search', () => {
    const parsed = HistoryFiltersSchema.safeParse({
      period: 'month',
      type: 'TRANSFER',
      payment: 'Wave',
      search: '  loyer  ',
    });

    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.type, 'TRANSFER');
      assert.equal(parsed.data.search, 'loyer');
    }
  });

  test('Route dédiée /virement : page SSR, loading.tsx, middleware et date rétroactive', () => {
    assert.ok(fs.existsSync(path.join(rootDir, 'app', 'virement', 'page.tsx')));
    assert.ok(fs.existsSync(path.join(rootDir, 'app', 'virement', 'loading.tsx')));

    const middlewareContent = fs.readFileSync(path.join(rootDir, 'middleware.ts'), 'utf8');
    assert.match(middlewareContent, /['"]\/virement['"]/);

    const transferForm = fs.readFileSync(
      path.join(rootDir, 'components', 'wallets', 'TransferForm.tsx'),
      'utf8'
    );
    assert.match(transferForm, /showCustomDate/);
    assert.match(transferForm, /handleSwapWallets/);
    assert.match(transferForm, /transferBetweenWalletsAction/);
  });

  test('Gardes serveur & performances : isArchived, Prisma.Decimal, revalidatePath et pas de activeTab dans loadData', () => {
    const walletsAction = fs.readFileSync(path.join(rootDir, 'actions', 'wallets.ts'), 'utf8');
    assert.match(walletsAction, /isArchived:\s*false/);
    assert.match(walletsAction, /revalidatePath\(['"]\/budgets['"]\)/);
    assert.match(walletsAction, /revalidatePath\(['"]\/gestion['"]\)/);

    const txAction = fs.readFileSync(path.join(rootDir, 'actions', 'transactions.ts'), 'utf8');
    assert.match(txAction, /targetWalletId:\s*matchedWallet\.id/);
    assert.match(txAction, /new Prisma\.Decimal\(amount\)/);

    const historyView = fs.readFileSync(
      path.join(rootDir, 'components', 'history', 'HistoryView.tsx'),
      'utf8'
    );
    assert.equal(historyView.includes("'2026-09-01'"), false);
    assert.match(historyView, /value="TRANSFER"/);
    assert.match(historyView, /debouncedSearch/);
  });

  test('Anti-boucle /historique : zéro useSearchParams, zéro fetch en useEffect, action unifiée getHistoryDataAction', () => {
    const historyView = fs.readFileSync(
      path.join(rootDir, 'components', 'history', 'HistoryView.tsx'),
      'utf8'
    );
    const historyPage = fs.readFileSync(
      path.join(rootDir, 'app', 'historique', 'page.tsx'),
      'utf8'
    );

    assert.equal(/\buseSearchParams\s*\(/.test(historyView), false);
    assert.match(historyView, /getHistoryDataAction/);
    assert.equal(/\bgetHistoryStatsAction\s*\(/.test(historyView), false);
    assert.match(historyPage, /getHistoryDataAction/);
    assert.match(historyPage, /initialFilters=/);

    // Aucun useEffect ne doit appeler loadDataForState ni replaceState
    const effectBlocks = historyView.match(/useEffect\([\s\S]*?\}\s*,\s*\[[^\]]*\]\s*\)/g) || [];
    for (const block of effectBlocks) {
      assert.equal(
        block.includes('loadDataForState'),
        false,
        'Un useEffect appelle loadDataForState (risque de boucle API)'
      );
      assert.equal(
        block.includes('replaceState'),
        false,
        'Un useEffect appelle replaceState au montage (risque de boucle routeur)'
      );
    }
  });

  test('Zéro Emoji et Zéro Glyphe Unicode décoratif sur les fichiers de la v2.19.0', () => {
    const filesToCheck = [
      path.join(rootDir, 'app', 'virement', 'page.tsx'),
      path.join(rootDir, 'app', 'virement', 'loading.tsx'),
      path.join(rootDir, 'components', 'wallets', 'TransferForm.tsx'),
      path.join(rootDir, 'components', 'transactions', 'TransactionForm.tsx'),
      path.join(rootDir, 'components', 'history', 'HistoryView.tsx'),
      path.join(rootDir, 'lib', 'history-visibility.ts'),
    ];

    const forbiddenRegex = /[\p{Extended_Pictographic}\uFF0B\u2212]/u;
    for (const filePath of filesToCheck) {
      const content = fs.readFileSync(filePath, 'utf8');
      const match = content.match(forbiddenRegex);
      assert.equal(
        match,
        null,
        `Fichier ${path.basename(filePath)} contient un emoji ou glyphe interdit : ${match ? match[0] : ''}`
      );
    }
  });
});
