import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  classifyMonthlyRecurringRule,
  filterAndSortUrgentRecurringRules,
} from '../lib/recurring';
import {
  maskAmount,
  MASKED_AMOUNT_PLACEHOLDER,
  MASKED_COMPACT_PLACEHOLDER,
} from '../lib/hooks/usePrivacyMode';

describe('Version 2.18.0 — Refonte Densité & Hiérarchie du Tableau de Bord (/app)', () => {
  const rootDir = path.resolve(__dirname, '..');

  test('classifyMonthlyRecurringRule : qualifie retards, jour J, lendemain, proche (<=7j) et lointain (>7j)', () => {
    const today = new Date(2026, 9, 10, 12, 0, 0, 0); // 10 octobre 2026

    const overdueYesterday = classifyMonthlyRecurringRule(9, today);
    assert.equal(overdueYesterday.daysUntilDue, -1);
    assert.equal(overdueYesterday.urgency, 'OVERDUE');
    assert.equal(overdueYesterday.relativeLabel, 'En retard (hier)');
    assert.equal(overdueYesterday.isUrgentForHome, true);

    const overdue3Days = classifyMonthlyRecurringRule(7, today);
    assert.equal(overdue3Days.daysUntilDue, -3);
    assert.equal(overdue3Days.urgency, 'OVERDUE');
    assert.equal(overdue3Days.relativeLabel, 'En retard de 3 j');
    assert.equal(overdue3Days.isUrgentForHome, true);

    const dueToday = classifyMonthlyRecurringRule(10, today);
    assert.equal(dueToday.daysUntilDue, 0);
    assert.equal(dueToday.urgency, 'TODAY');
    assert.equal(dueToday.relativeLabel, "Échéance aujourd'hui");
    assert.equal(dueToday.isUrgentForHome, true);

    const dueTomorrow = classifyMonthlyRecurringRule(11, today);
    assert.equal(dueTomorrow.daysUntilDue, 1);
    assert.equal(dueTomorrow.urgency, 'TOMORROW');
    assert.equal(dueTomorrow.relativeLabel, 'Échéance demain');
    assert.equal(dueTomorrow.isUrgentForHome, true);

    const upcomingBoundary = classifyMonthlyRecurringRule(17, today);
    assert.equal(upcomingBoundary.daysUntilDue, 7);
    assert.equal(upcomingBoundary.urgency, 'UPCOMING');
    assert.equal(upcomingBoundary.relativeLabel, 'Dans 7 jours');
    assert.equal(upcomingBoundary.isUrgentForHome, true);

    const later = classifyMonthlyRecurringRule(18, today);
    assert.equal(later.daysUntilDue, 8);
    assert.equal(later.urgency, 'LATER');
    assert.equal(later.isUrgentForHome, false);
  });

  test('classifyMonthlyRecurringRule : gère les fins de mois 28/29 février (année normale et bissextile)', () => {
    const feb26Normal = new Date(2027, 1, 26, 12, 0, 0, 0); // 26 fév 2027 (28 jours)
    const normalClamp = classifyMonthlyRecurringRule(31, feb26Normal);
    assert.equal(normalClamp.dueDateISO, '2027-02-28');
    assert.equal(normalClamp.daysUntilDue, 2);
    assert.equal(normalClamp.urgency, 'UPCOMING');
    assert.equal(normalClamp.isUrgentForHome, true);

    const feb26Leap = new Date(2028, 1, 26, 12, 0, 0, 0); // 26 fév 2028 (bissextile, 29 jours)
    const leapClamp = classifyMonthlyRecurringRule(31, feb26Leap);
    assert.equal(leapClamp.dueDateISO, '2028-02-29');
    assert.equal(leapClamp.daysUntilDue, 3);
    assert.equal(leapClamp.urgency, 'UPCOMING');
    assert.equal(leapClamp.isUrgentForHome, true);
  });

  test('filterAndSortUrgentRecurringRules : exclut les règles > 7j et trie par urgence croissante', () => {
    const today = new Date(2026, 9, 10, 12, 0, 0, 0);
    const rules = [
      { id: 'far', dayOfMonth: 28 },
      { id: 'upcoming', dayOfMonth: 14 },
      { id: 'overdue', dayOfMonth: 8 },
      { id: 'today', dayOfMonth: 10 },
      { id: 'tomorrow', dayOfMonth: 11 },
    ];

    const urgent = filterAndSortUrgentRecurringRules(rules, today);
    assert.deepEqual(
      urgent.map((r) => r.id),
      ['overdue', 'today', 'tomorrow', 'upcoming']
    );
  });

  test('maskAmount : masque proprement les montants en mode confidentialité', () => {
    assert.equal(maskAmount('113 726 FCFA', false), '113 726 FCFA');
    assert.equal(maskAmount('113 726 FCFA', true), MASKED_AMOUNT_PLACEHOLDER);
    assert.equal(maskAmount('+82 765 F', true, true), MASKED_COMPACT_PLACEHOLDER);
  });

  test('Contrat architectural des 5 zones du Home et non-régression /historique', () => {
    const dashboardView = fs.readFileSync(
      path.join(rootDir, 'components', 'home', 'HomeDashboardView.tsx'),
      'utf8'
    );
    assert.match(dashboardView, /HomeUtilityHeader/);
    assert.match(dashboardView, /BalanceSummary/);
    assert.match(dashboardView, /HomeActions/);
    assert.match(dashboardView, /HomeContextualSlot/);
    assert.match(dashboardView, /UpcomingRecurrencesModal/);
    assert.match(dashboardView, /maxItems=\{3\}/);
    assert.match(dashboardView, /variant="compact"/);

    const contextualSlot = fs.readFileSync(
      path.join(rootDir, 'components', 'home', 'HomeContextualSlot.tsx'),
      'utf8'
    );
    assert.match(contextualSlot, /aria-roledescription="carousel"/);
    assert.match(contextualSlot, /setInterval/);
    assert.match(contextualSlot, /translateX/);
    assert.match(contextualSlot, /useReducedMotion/);

    const upcomingModal = fs.readFileSync(
      path.join(rootDir, 'components', 'home', 'UpcomingRecurrencesModal.tsx'),
      'utf8'
    );
    assert.match(upcomingModal, /INCOME/);
    assert.match(upcomingModal, /EXPENSE/);
    assert.match(upcomingModal, /processRecurringRuleAction/);

    const txItem = fs.readFileSync(
      path.join(rootDir, 'components', 'transactions', 'TransactionListItem.tsx'),
      'utf8'
    );
    assert.match(txItem, /variant = 'card'/);
    assert.match(txItem, /isAmountHidden/);

    const bottomNav = fs.readFileSync(
      path.join(rootDir, 'components', 'layout', 'BottomNav.tsx'),
      'utf8'
    );
    assert.equal(bottomNav.includes('backdrop-blur'), false);
    assert.match(bottomNav, /bg-transparent border-transparent/);
  });

  test('Zéro Emoji et Zéro Glyphe Unicode décoratif sur tous les fichiers de la v2.18.0', () => {
    const filesToCheck = [
      path.join(rootDir, 'app', 'app', 'page.tsx'),
      path.join(rootDir, 'app', 'app', 'loading.tsx'),
      path.join(rootDir, 'lib', 'recurring.ts'),
      path.join(rootDir, 'lib', 'hooks', 'usePrivacyMode.ts'),
      path.join(rootDir, 'components', 'home', 'HomeUtilityHeader.tsx'),
      path.join(rootDir, 'components', 'home', 'HomeDashboardView.tsx'),
      path.join(rootDir, 'components', 'home', 'BalanceSummary.tsx'),
      path.join(rootDir, 'components', 'home', 'HomeActions.tsx'),
      path.join(rootDir, 'components', 'home', 'HomeContextualSlot.tsx'),
      path.join(rootDir, 'components', 'home', 'UpcomingRecurrencesModal.tsx'),
      path.join(rootDir, 'components', 'home', 'RecentTransactionsList.tsx'),
      path.join(rootDir, 'components', 'transactions', 'TransactionListItem.tsx'),
      path.join(rootDir, 'components', 'layout', 'BottomNav.tsx'),
    ];

    const forbiddenRegex = /[\p{Extended_Pictographic}\u25BE\u203A\u21C4\u21BB]/u;

    for (const filePath of filesToCheck) {
      assert.ok(fs.existsSync(filePath), `Fichier manquant : ${filePath}`);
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
