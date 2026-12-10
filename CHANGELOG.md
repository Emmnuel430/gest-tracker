# Changelog

## [2.19.0] - 2026-12-10

### Features
- **virement-page** : Promotion du popup `TransferModal` en page dédiée `/virement` (`app/virement/page.tsx`, `app/virement/loading.tsx`, protection `middleware.ts`) alignée sur `/entrant` et `/sortant` (`VIR-01..07`) :
  - Nouveau composant `TransferForm` avec préchargement SSR, sélection visuelle des comptes avec soldes en direct, bouton d'inversion rapide Source <-> Cible (`Inverser`), bloc dépliable **Date & heure rétroactives**, section frais repliable et support du lien profond `/virement?from=<walletId>&returnTo=/portefeuilles`.
  - Branchement direct depuis `HomeActions` (`/virement`) et `PortefeuillesView` (`/virement?from=...`).
- **flows-ux** : Amélioration de `TransactionForm` (`/entrant` & `/sortant`) : libellés contextuels (« Compte crédité (réception) » vs « Compte débité »), affichage du solde sur chaque tuile portefeuille, placeholders de notes contextualisés, remplacement des glyphes Unicode par les icônes Lucide `Plus` / `Minus`, ajout des `metadata` et accélération du retour après enregistrement (`FLUX-03..05`).
- **historique** : Refonte des filtres et de l'affichage contextuel par onglet de `/historique` (`HIST-01..08`) :
  - Ajout du filtre Type `Virements internes` (`TRANSFER`) et prise en charge des virements (`walletId` / `targetWalletId`) lors du filtrage par compte.
  - Ajout d'une barre de recherche textuelle instantanée (`?q=`, debounce 300ms) portant sur la note, la catégorie et le compte, ainsi que d'une barre de **chips de filtres actifs amovibles** visible même panneau replié.
  - Résumé financier adaptatif selon le type filtré (`3 cartes` sur `Tous`, `1 carte` dédiée sur `Entrées`, `Sorties` et `Virements` neutres).
  - Sélecteur explicite `Dépenses / Revenus` dans l'onglet `Graphiques` lorsque `type = Tous`, masquage du graphique par compte redondant si un seul compte est filtré, et masquage de `Comparatif` sur `period = all` et `type = TRANSFER`.

### Bug Fixes
- **integrity** : Ajout des gardes serveur `isArchived: false` et `deletedAt: null` dans `createTransactionAction` et `transferBetweenWalletsAction`, persistance stricte via `Prisma.Decimal`, et invalidation systématique des routes `/budgets` et `/gestion` (`FLUX-01`, `FLUX-02`, `VIR-06`).
- **historique** : Suppression de la date personnalisée codée en dur (`'2026-09-01'`) dans `HistoryView` au profit de l'initialisation depuis les paramètres d'URL (`start`/`end`) avec repli sur le mois courant (`HIST-03`).
- **performance** : Retrait de `activeTab` des dépendances de `loadData` dans `HistoryView`, éliminant les doubles requêtes serveur inutiles lors des changements d'onglet (`HIST-04`).

### Tests
- **tests** : Nouvelle suite automatisée (`tests/v2190-flows-history.test.ts`) validant la matrice de visibilité étendue (`TRANSFER`, compte unique, période `all`), `HistoryFiltersSchema`, la route `/virement`, les gardes `isArchived`/`Prisma.Decimal` et le contrôle Zéro Emoji / Zéro Glyphe Unicode.

---

## [2.18.0] - 2026-12-10

### Features
- **home-redesign** : Refonte densité et hiérarchie du tableau de bord authentifié (`/app`) passant de 7 blocs empilés à 5 zones fluides remontant les dernières opérations au-dessus de la ligne de flottaison mobile (`HOME-01..06`).
- **home-header** : Nouveau header utilitaire compact `HomeUtilityHeader` (~48px) au style néobrutaliste intégrant la marque `Gest Tracker`, la pilule de sélection de période (4 vues : `Aujourd'hui`, `Semaine`, mois courant, `Année`), le bouton **Mode Confidentialité** (`Eye`/`EyeOff` via `usePrivacyMode` avec persistance locale et masquage des montants FCFA) et la cloche d'échéances (`Bell`) ouvrant instantanément le popup néobrutaliste `UpcomingRecurrencesModal` (toutes les récurrences à venir, entrées comme sorties, avec filtres `Toutes` / `Entrées` / `Sorties` et validation 1 clic).
- **home-hero** : Refonte de `BalanceSummary` en **Carte Hero 4-en-1** néobrutaliste unifiée regroupant le Solde Total Disponible (`OdometerCounter` + bouton `Comptes`), le badge encadré de flux net et un pied de carte minimaliste en 2 colonnes sobres (`Entrées` / `Sorties`) sans aplats saturés.
- **home-actions** : Refonte de `HomeActions` en rangée horizontale compacte de **4 tuiles néobrutalistes** (`grid-cols-4` avec effet « Press-to-Floor ») : **Entrée** (`/entrant`), **Sortie** (`/sortant`), **Virement** (`TransferModal`) et **Récurrents** (`/recurrences` avec pastille si échéance proche), utilisant exclusivement des icônes Lucide React et `useLinkStatus`.
- **home-slot** : Création du **Slot Contextuel Unique avec carrousel dynamique** (`HomeContextualSlot`, défilement automatique 6s, pause au survol/focus, pastilles cliquables, swipe et respect de `prefers-reduced-motion`) : priorité haute aux échéances récurrentes échues ou proches (`J <= 7`, calculées via `classifyMonthlyRecurringRule` sur `Africa/Abidjan` avec validation 1 clic et bouton `Ignorer`), puis repli sur les conseils financiers fermables (`X`).
- **home-recents** : Affichage compact des **3 dernières opérations** (`variant="compact"` sur `TransactionListItem`, conservant `variant="card"` par défaut sur `/historique`) avec prise en charge du masquage des montants et ouverture de `TransactionDetailsModal`.
- **navigation** : Polissage visuel de `BottomNav` (onglets inactifs fondus sur la barre unie, cartouche néobrutaliste réservé à l'onglet actif) et alignement du squelette `app/app/loading.tsx` sur les 5 nouvelles zones (`CLS = 0`).

### Bug Fixes
- **session-middleware** : Correction de la boucle de redirection `?reason=expired` bloquant l'accès aux pages protégées : remplacement de `Buffer.from(..., 'base64url')` par un encodage Web Standard compatible Edge Runtime dans `lib/session-policy.ts`, ré-émission transparente du cookie `gt_session` lors d'une rotation de clé/environnement si la session Supabase Auth est valide, purge conjointe des cookies `sb-*` lors d'une expiration réelle (`EXPIRED_IDLE` / `EXPIRED_MAX_AGE`) et suppression du paramètre `reason` lors des redirections vers `/app`.

### Tests
- **tests** : Nouvelle suite automatisée (`tests/v2180-home-redesign.test.ts`) couvrant la qualification temporelle des échéances (retards, jour J, lendemain, `<= 7j`, `> 7j`, 28/29 février), le masquage de confidentialité, le contrat des 5 zones et le contrôle Zéro Emoji / Zéro Glyphe Unicode, portant la suite globale à 259 tests réussis à 100 %.

---

## [2.17.0] - 2026-11-03

### Features
- **motion-design** : Fondations mécaniques « Snappy & Mechanical » via des transitions physiques percutantes (`cubic-bezier(0.2, 0, 0, 1)`, durée standard 150ms) et mécanique de bouton « Press-to-Floor » (`active:translate-x-[2px] active:translate-y-[2px]` avec micro-haptique physique 6ms).
- **motion-ui** : Création du composant d'odomètre néobrutaliste `OdometerCounter.tsx` (défilement fluide sans décalage cumulé CLS grâce à `.tabular-nums` et easing mécanique) et intégration sur le Solde Total Disponible, les Entrées, les Sorties et le Flux Net du tableau de bord.
- **motion-ui** : Création de la jauge à 10 segments physiques `SegmentedGauge.tsx` avec allumage séquentiel échelonné et seuils de couleur néobrutalistes (<75% accent, 75-99% `#F59E0B`, >=100% `#DC2626`), intégrée dans `BudgetCard`, `BudgetsView` (consommation globale) et `DebtCard` (remboursements partiels).
- **public-vitrine** : Refonte totale de la vitrine publique (`/`) sous forme d'architecture modulaire Server Components hautement attractive :
  - `LandingHero` : Mot tournant mécanique (`vos comptes`, `vos dépenses`, `vos budgets`, `vos dettes`), badge à haut contraste WCAG `#FFE600`, double CTA direct vers l'application et la démo.
  - `HeroLiveCard` : Carte interactive avec commutateur physique 3 positions (`ENTRANT` / `SORTANT` / `VIREMENT`), affichage en direct des jauges et de l'odomètre, perspective 3D au survol et cycle de démonstration automatique.
  - `LandingMarquee` : Bandeau de réassurance en défilement continu avec pause automatique au survol.
  - `CapabilitiesGrid` : 8 cartes d'action axées sur des verbes clairs (« Noter », « Suivre », « Fixer », « Programmer », « Gérer », « Analyser », « Exporter », « Tester ») avec passerelles directes vers l'onglet correspondant de la démo interactive (`?tab=...`).
  - `HowItWorks` : Parcours guidé en 3 étapes concrètes sans jargon financier.
  - `ModulesShowcase` : Démonstrateur interactif à onglets physiques illustrant les 4 piliers de l'application (Budgets, Dettes, Récurrences, Historique).
  - `TrustSection`, `LandingFaq` (accordéon natif accessible) et `FinalCta`.
- **demo-bridge** : Mise à jour de `DemoView.tsx` pour écouter le paramètre d'URL `?tab=` (`dashboard`, `wallets`, `stats`, `history`) et synchroniser instantanément l'onglet actif dès l'arrivée depuis la vitrine.
- **navigation-speed** : Création de `NavPendingIndicator.tsx` (barre supérieure mécanique jaune `#FFE600`) et intégration du hook `useLinkStatus` dans `BottomNav` et `HomeActions` pour un accusé de réception visuel immédiat (état pressé/chargement) dès le clic/tap.
- **zero-cascades** : Élimination complète des cascades de requêtes client (waterfalls SSR -> client) dans `app/budgets`, `app/portefeuilles`, `app/dettes` et `app/recurrences` par préchargement parallèle sur le serveur (`Promise.all`) et hydratation immédiate via `initialData`.
- **perceived-perf** : Création de 10 squelettes de chargement néobrutalistes `loading.tsx` aux dimensions physiques exactes des pages pour un rendu instantané sans Cumulative Layout Shift (CLS) (`/app`, `/historique`, `/gestion`, `/budgets`, `/portefeuilles`, `/dettes`, `/recurrences`, `/entrant`, `/sortant`, `/parametres`).

### Performance & Accessibility
- **performance** : Élimination intégrale et définitive de toutes les classes `backdrop-blur-*` (12 fichiers modifiés), remplacées par des bordures opaques néobrutalistes et ombres portées nettes pour maximiser le frame rate (60 FPS constants) sur les terminaux mobiles.
- **accessibility** : Implémentation du hook `useReducedMotion.ts` et du garde global CSS `@media (prefers-reduced-motion: reduce)` désactivant instantanément animations et défilements pour les utilisateurs sensibles.
- **accessibility** : Remplacement de l'anneau de focus par défaut par `:focus-visible` à double contour néobrutaliste (anneau 3px bleu électrique `#2563EB` avec décalage 2px) garantissant une navigation clavier impeccable.

---

## [2.16.0] - 2026-11-03

### Features
- **budgets** : Reconduction en 1 clic des plafonds du mois précédent (`copyPreviousMonthBudgetsAction` et bouton « Reconduire le mois précédent » dans l'état vide de `BudgetsView`), avec exclusion automatique des catégories archivées ou de type revenu (`BUD-04`).
- **debts** : Pont comptable optionnel et atomique (`prisma.$transaction`) entre « Dettes & Créances », les Portefeuilles (`Wallet`) et les Opérations (`Transaction`) : débiter/créditer un portefeuille à la création d'un prêt ou d'un emprunt (`createDebtAction`) ainsi qu'à l'enregistrement d'un remboursement (`recordDebtRepaymentAction`) (`DEBT-01`).
- **debts** : Historique complet des versements partiels via la nouvelle table `debt_repayments` (protégée par politiques RLS) et accordéon pliable des versements sur chaque `DebtCard` (`DEBT-03`).
- **debts** : Action serveur `updateDebtAction` et mode édition complet dans `DebtModal` permettant de corriger le nom, le type, le montant initial, l'échéance et la note d'un dossier avec recalcul automatique du reste dû et du statut (`DEBT-03`).
- **debts-ui** : Détection automatique des échéances dépassées (`isDebtOverdue`) et affichage d'un badge explicite « En retard » (`AlertTriangle`) sur `DebtCard` (`DEBT-05`).
- **export** : Enrichissement de l'export JSON de sauvegarde complète (`/api/user/export`) incluant désormais `wallets`, `categories`, `budgets`, `debts` (avec `repayments`) et `recurringRules` en plus des `transactions` (`INT-01`).

### Bug Fixes
- **budgets** : Alignement strict du calcul de consommation budgétaire entre `/gestion` (`getGestionMetricsAction`) et `/budgets` (`getBudgetsWithProgressAction`) via `computeMonthlyBudgetSummary` (`lib/budgets.ts`), excluant les dépenses des catégories non budgétées du ratio global (`BUD-01`).
- **budgets** : Rapprochement des dépenses aux budgets par `categoryId` en priorité avec repli insensible à la casse (`normalizeCategoryName`), blocage des catégories `INCOME` et `isArchived` dans toutes les branches de `upsertBudgetAction`, persistance via `Prisma.Decimal` et invalidation complète du cache (`/gestion`, `/budgets`, `/app`) (`BUD-03`, `BUD-05`).
- **budgets-ui** : Synchronisation réactive de `BudgetModal` à l'ouverture (`useEffect`), verrouillage de la catégorie en mode édition pour empêcher la création involontaire de doublons, libération des couleurs des catégories archivées dans `CategoryManagerModal`, initialisation du mois sur `Africa/Abidjan` et support clavier `Escape` + `aria-modal` (`BUD-02`, `BUD-06`).
- **debts** : Validation stricte Zod (`DebtRepaymentSchema`, `UpdateDebtSchema`), rejet des remboursements excédant le reste dû ou ciblant un dossier déjà `SETTLED`, réinitialisation systématique des modales `DebtModal` et `RepaymentModal` à l'ouverture, persistance `Prisma.Decimal` et invalidation de `/gestion`, `/portefeuilles`, `/historique` et `/app` (`DEBT-02`, `DEBT-04`, `DEBT-05`).

---

Toutes les modifications notables apportées à ce projet sont documentées dans ce fichier.
Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/) et ce projet adhère à [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.15.1] - 2026-11-02

### Features
- **recurrences** : Action serveur dédiée `updateRecurringRuleAction`, synchronisation complète du formulaire en mode édition dans `RecurringModal` et pré-sélection automatique du portefeuille principal par défaut à la création (`REC-04`).
- **mailer** : Prise en charge et normalisation native de l'adresse d'expédition (`resolveSenderAddress`) pour **Gmail SMTP (`smtp.gmail.com:465`) avec mot de passe d'application**, génération conjointe d'un corps texte (`text`) et HTML (`html`), et affichage du portefeuille associé dans l'e-mail de rappel (`MAIL-03`).

### Bug Fixes
- **recurrences** : Restriction stricte de `RecurringRuleSchema` à la fréquence mensuelle (`MONTHLY`) prise en charge par le moteur de résolution calendaire (`REC-01`).
- **recurrences** : Ajout d'un verrou d'idempotence mensuelle (`lastProcessedMonth === currentMonthStr`), vérification de l'état actif de la règle et contrôle d'intégrité du portefeuille cible (rejet si supprimé ou archivé) au sein d'une transaction atomique `prisma.$transaction` dans `processRecurringRuleAction` (`REC-02`).
- **recurrences** : Persistance des montants de règles récurrentes via `Prisma.Decimal` et invalidation systématique des routes `/app`, `/recurrences`, `/gestion`, `/budgets`, `/portefeuilles` et `/historique` (`REC-03`, `REC-05`).
- **recurrences-ui** : Affichage explicite des erreurs serveur dans `RecurringCard` et `RecurringAlertBanner` avec rafraîchissement réactif (`router.refresh()`).
- **cron** : Normalisation explicite de la date d'exécution du planificateur `/api/cron/reminders` sur le fuseau horaire métier `Africa/Abidjan` (UTC+0) via `getTodayInTimeZone` (`MAIL-01`).
- **cron** : Résolution ciblée des adresses e-mail des utilisateurs concernés sans limite de pagination à 50 inscrits et exclusion des règles liées à un portefeuille supprimé ou archivé (`MAIL-02`).
- **security** : Échappement HTML systématique (`escapeHtml`) des champs utilisateur (`category`, `payment`, `note`, `dueDate`) dans le gabarit d'e-mail de rappel (`MAIL-04`).

---

## [2.15.0] - 2026-11-01

### Features
- **session-policy** : Mise en place d'une politique stricte de durée des sessions et de l'option « Se souvenir de moi » :
  - **Délai d'inactivité de 15 minutes** : Déconnexion automatique après 15 minutes sans interaction pour sécuriser les données financières sur les postes partagés.
  - **Option « Se souvenir de moi » (30 jours)** : Option facultative sur la page de connexion prolongeant la validité à 30 jours sans interruption par inactivité.
  - **Jeton de session signé HMAC-SHA256** : Encodage et vérification cryptographique via Web Crypto API dans le cookie HTTP-only `gt_session` (compatible Middleware Next.js et Server Actions).
  - **Surveillance d'inactivité client (`SessionTimeoutWatcher`)** : Écoute passive des interactions utilisateurs, synchronisation inter-onglets via `BroadcastChannel`, ping périodique vers `/api/session/activity` et alerte de compte à rebours de 60s à 14 minutes.
  - **Bannières explicatives sur `/login`** : Notifications néobrutalistes distinctes pour l'inactivité (`reason=idle`) et l'expiration (`reason=expired`).
  - **Migration transparente** : Prise en charge automatique des sessions préexistantes sans déconnexion intempestive.

---

## [2.14.1] - 2026-10-22

### Bug Fixes
- **auth** : Ajout d'un bouton de retour vers l'accueil public (`/`) sur les pages d'authentification (`/login`, `/register`, `/mot-de-passe-oublie`, `/verification`, `/nouveau`), supprimant l'impasse de navigation pour les visiteurs non authentifiés.
- **home** : Harmonisation chromatique des boutons du tableau de bord (`/app`) : remplacement du fond jaune fluo `#FFE600` du bouton `VIREMENT INTERNE` par le bleu primaire signature `#2563EB` (hover `#1D4ED8`, texte blanc, icône `ArrowRightLeft`), équilibrant la trilogie opérationnelle (Vert Entrant, Rouge Sortant, Bleu Virement).
- **layout** : Correction de l'imbrication sémantique HTML5 (suppression de la balise `<main>` redondante) et élimination du double padding inférieur `pb-24` sur les vues secondaires (`/portefeuilles`, `/dettes`, `/recurrences`).
- **navigation** : Élimination de la redirection serveur 307 : l'onglet « Accueil » de la `BottomNav` cible désormais directement `/app` (au lieu de `/`), et le formulaire de transaction (`TransactionForm`) redirige vers `/app` après soumission.
- **history** : Ajout d'un bouton d'action direct « Réinitialiser les filtres » dans l'état vide d'`HistoryView` lorsque des filtres actifs ne retournent aucune transaction.
- **branding** : Épuration du jargon technique développeur (*néobrutalisme*, *PostgreSQL via Row-Level Security*, *RLS*, anglicismes résiduels) dans la vitrine publique, le pied de page, les métadonnées et la modal de démo, au profit d'engagements clairs de confidentialité et de simplicité financière.

---

## [2.14.0] - 2026-10-21

### Features
- **public-access** : Vitrine publique d'accueil (`PublicLandingView`) accessible à tout visiteur non authentifié sur `/` :
  - Proposition de valeur axée sur le multi-comptes adapté à l'Afrique de l'Ouest (Espèces, Wave, Orange Money, Comptes bancaires en FCFA).
  - Présentation des 4 piliers d'expérience : Zéro publicité, Mobile-first néobrutaliste, Sécurité stricte & chiffrement, Multi-comptes temps réel.
  - Double appel à l'action immédiat : Essayer la démo sans compte (`/demo`) et Créer un compte gratuit (`/register`).
  - Redirection automatique et transparente des utilisateurs connectés vers le tableau de bord privé (`/app`).
- **demo** : Environnement de démonstration interactif (`/demo`) sans inscription ni collecte d'informations :
  - Jeu de données réaliste et équilibré en FCFA (solde total 650 000 FCFA, 4 portefeuilles configurés, 12 transactions exemplaires et 286 000 FCFA de dépenses du mois).
  - Navigation par 4 onglets interactifs : Tableau de bord, Historique avec filtres dynamiques (période, compte, type), Répartition & Statistiques graphiques, et Portefeuilles.
  - Sécurisation en lecture seule avec modal néobrutaliste explicative (`DemoActionModal`) lors de toute tentative de saisie/modification, guidant vers l'inscription en 1 clic.
- **layout** : Découplage de l'architecture de layout (`AppShell`) :
  - Isolation du chargement des données privées : le `ReferenceDataProvider` et la barre de navigation `BottomNav` ne sont montés que sur les routes privées authentifiées, éliminant tout appel superflu ou fuite de contexte sur les pages publiques.
- **onboarding** : Accélération de l'activation utilisateur :
  - Intégration d'un bouton d'activation express « Démarrer immédiatement en 1 clic (Standard) » dans le stepper d'onboarding (`OnboardingStepper`), initialisant automatiquement 2 portefeuilles et 10 catégories usuelles sans forcer les 4 étapes de saisie.
  - Suppression de la désactivation prématurée du bouton de validation sur le formulaire d'inscription (`/register`), empêchant le blocage ergonomique des utilisateurs.
- **pwa** : Correction et fiabilisation du manifeste applicatif (`public/manifest.json`) :
  - Suppression des références orphelines aux icônes PNG inexistantes et utilisation de l'icône SVG vectorielle `/icon.svg`.
  - Configuration de `start_url` vers `/app` avec orientation portrait adaptée au smartphone.

### Tests
- **tests** : Suite automatisée (`tests/v2140-public-demo-access.test.ts`) validant les autorisations de routage du middleware, la conformité du jeu de données de démo, l'isolation du layout public, l'activation express en 1 clic, l'intégrité du manifeste PWA et l'absence totale d'emojis.

---

## [2.13.0] - 2026-10-21

### Features
- **home** : Refonte complète de la barre d'actions rapides de la page d'accueil (`HomeActions.tsx`) :
  - **Trilogie financière** : Déploiement des 3 opérations financières fondamentales (`Entrant`, `Sortant`, `Virement interne`) directement sur l'écran d'accueil.
  - **Action Bar 2 + 1 (Mobile-First)** :
    - Ligne 1 (50% / 50%) : Boutons compacts `ENTRANT` (vert `#16A34A`, `ArrowDownLeft`) et `SORTANT` (rouge `#DC2626`, `ArrowUpRight`).
    - Ligne 2 (100% pleine largeur) : Bouton `VIREMENT INTERNE` (jaune néobrutaliste `#FFE600`, `ArrowRightLeft`) avec badge « Entre comptes ».
  - **Ouverture directe en modal** : Le tap sur `VIREMENT INTERNE` ouvre instantanément la `TransferModal` en surimpression sans rechargement de page, avec réconciliation réactive en direct (`refreshWallets()` et `router.refresh()`).
  - **Concision visuelle** : Élimination intégrale des phrases et sous-titres verbeux, réduisant l'encombrement vertical de plus de 50 % (~120px vs ~240px) pour maintenir les conseils financiers et transactions récentes immédiatement au-dessus de la ligne de flottaison sur mobile.
  - **Suppression du bouton Historique obsolète** : Le bouton `HISTORIQUE` géant sur l'accueil est supprimé, l'accès à l'historique étant désormais garanti en 1 tap permanent via l'onglet dédié de la `BottomNav`.
- **wallets** : Sécurisation ergonomique de `TransferModal` :
  - Gestion guidée lorsque l'utilisateur dispose de moins de 2 comptes actifs, affichant une explication claire et un lien direct vers `/portefeuilles` pour ajouter un compte.

### Tests
- **tests** : Suite automatisée (`tests/v2130-home-transfer.test.ts`) validant la présence des 3 boutons de la trilogie financière, la suppression du lien vers `/historique` sur l'accueil, la disposition 2+1, la gestion des portefeuilles insuffisants dans `TransferModal`, et l'absence stricte d'emojis.

---

## [2.12.0] - 2026-10-21

### Features
- **navigation** : Refonte de la barre de navigation inférieure (`BottomNav`) passant à 4 onglets stratégiques :
  - **Accueil** (`/`) : Tableau de bord, solde net et saisie rapide.
  - **Historique** (`/historique`) : Accès direct en 1 tap au cœur opérationnel (liste, filtres par période, répartition et graphiques).
  - **Gestion** (`/gestion`) : Hub centralisé des 4 modules avancés (`/budgets`, `/recurrences`, `/portefeuilles`, `/dettes`).
  - **Profil** (`/parametres`) : Paramètres, thème et sécurité (renommé « Profil » pour éliminer toute ambiguïté avec les comptes de trésorerie).
- **gestion** : Hub `/gestion` transformé en centre de contrôle dynamique avec **Smart Badges** et métriques en temps réel calculées côté serveur via `getGestionMetricsAction` :
  - **Budgets** : Affichage direct du nombre de budgets actifs, du taux de consommation globale et badge d'alerte en cas de dépassement.
  - **Récurrences** : Comptage des règles actives et des échéances du mois en cours en attente de traitement.
  - **Portefeuilles** : Synthèse instantanée du nombre de comptes et du patrimoine total disponible.
  - **Dettes** : Indicateur de position nette (+/-) et nombre de dossiers en cours.
- **ux** : Rétablissement de la continuité de navigation inter-pages :
  - Les 4 sous-pages de gestion (`/budgets`, `/recurrences`, `/portefeuilles`, `/dettes`) disposent désormais d'un bouton de retour pointant directement vers `/gestion` avec libellé explicite, évitant l'éjection intempestive de l'utilisateur sur la page d'accueil.
- **style** : Épuration du verbillage et renforcement de la concision visuelle :
  - Descriptions percutantes de 4 à 6 mots sur les cartes de `/gestion`.
  - Remplacement du grand bloc d'astuce de 100px par une pastille astuce compacte avec `InfoTooltip`.
  - Épuration des descriptions textuelles des états vides (*Empty States*) dans `/recurrences`, `/portefeuilles` et `/dettes`.

### Tests
- **tests** : Suite automatisée (`tests/v2120-navigation-gestion.test.ts`) validant la configuration à 4 onglets, les liens de retour vers `/gestion`, le contrat de `getGestionMetricsAction` et l'absence totale d'emojis.

---

## [2.11.0] - 2026-10-21

### Features
- **onboarding** : Parcours d'onboarding complet au premier login (`/bienvenue`) :
  - **Structure de données** : Table `user_profiles` liée à `auth.users` (`user_id`, `onboarding_completed_at`, `created_at`, `updated_at`) avec RLS Supabase et migration idempotente avec backfill pour les utilisateurs existants.
  - **Navigation guards** : `requireOnboarding()` et `redirectIfOnboardingCompleted()` protégeant l'ensemble des routes applicatives (`/`, `/entrant`, `/sortant`, `/historique`, `/portefeuilles`, `/budgets`, `/recurrences`, `/dettes`, `/gestion`, `/parametres`).
  - **Initialisation paresseuse conditionnée** : Restriction de la création automatique des portefeuilles et catégories par défaut aux seuls utilisateurs ayant validé ou passé l'onboarding (`onboardingCompletedAt != null`).
  - **Stepper néobrutaliste** : Interface en 4 étapes fluides (Bienvenue, Mes comptes, Mes catégories, Récapitulatif) avec persistance locale en temps réel (`sessionStorage`), validation interactive instantanée, et option de démarrage rapide "Configurer plus tard".
  - **Server Actions atomiques** : `completeOnboardingAction` et `skipOnboardingAction` encapsulées dans des transactions Prisma isolées créant simultanément comptes, catégories et profil utilisateur.
  - **Navigation & immersion** : Masquage automatique de la barre de navigation (`BottomNav`) sur `/bienvenue` et `/mot-de-passe-oublie` pour isoler le flux d'accueil sans distraction.

### Tests
- **tests** : Suite automatisée (`tests/v2110-onboarding.test.ts`) validant les schémas Zod, l'intégrité SQL/RLS, l'absence stricte d'emojis et le respect de la charte néobrutaliste.

---

## [2.10.2] - 2026-10-20

### Features
- **ui** : Règle de concision visuelle et hiérarchie de l'information ajoutée à la charte et aux directives prioritaires (`.agent/rules/rules.md`). Élimination de la surcharge cognitive et des blocs de texte verbeux au profit d'une interface épurée et immédiatement lisible.
- **ui** : Nouveau composant accessible d'infobulle contextuelle `InfoTooltip` (`components/ui/InfoTooltip.tsx`) au style néobrutaliste conforme, activable au survol sur desktop et au tap/clic sur mobile, avec fermeture au clic extérieur et touche Échap, compatible lecteurs d'écran (`role="tooltip"`).
- **wallets** : Refonte UI/UX complète des cartes de portefeuilles (`components/wallets/WalletCard.tsx`) :
  - Hiérarchie visuelle épurée : mise en valeur forte du solde disponible (`text-2xl sm:text-3xl font-black`) avec typographie percutante.
  - Remplacement des phrases verbeuses ("Représente X% du patrimoine total") par une mini-jauge de progression élégante avec pourcentage direct et infobulle contextuelle.
  - Déport des explications techniques d'ajustement ($B_0$ et $T_0$) dans une `InfoTooltip` discrète avec pastille d'horodatage compacte.
  - Synthèse Entrées/Sorties épurée sous forme de capsules compactes avec icônes subtiles `ArrowDownLeft` et `ArrowUpRight`.
  - Boutons d'action rapides néobrutalistes stylisés (virement, édition, archivage, suppression) avec gestion soignée du contraste clair/sombre.
- **pages** : Concision visuelle appliquée aux écrans clés :
  - `/portefeuilles` : Allègement de la synthèse du Patrimoine Total, remplacement des paragraphes touffus par des badges contextuels nets et une `InfoTooltip` dédiée.
  - `WalletModal` : Remplacement du pavé explicatif sur le solde déclaré par un libellé clair enrichi d'une `InfoTooltip`.
  - `BalanceSummary` (Accueil) : Infobulle explicative sur le "Solde Total Disponible" et suppression des redondances.
  - `/dettes` : Description condensée et infobulle explicative sur la "Position nette".
  - `/recurrences` : Description condensée et infobulle sur le "Reste net" mensuel prévisionnel.
  - `/budgets` : Description condensée et infobulle sur la "Consommation Globale".

### Tests
- **tests** : Nouvelle suite de tests automatisés (`tests/v2102-visual-concision-tooltip.test.ts`) vérifiant l'absence d'emojis, l'accessibilité d'InfoTooltip et la sécurité des calculs de part de patrimoine.

---

## [2.10.1] - 2026-10-20

### Bug Fixes
- **wallets** : Réconciliation fiable du solde de référence ($B_0$ à $T_0$) et du Solde Total Disponible :
  - Suppression de l'auto-initialisation forcée à zéro (`declaredBalance: 0` et `declaredAt: now`) lors de la création paresseuse des portefeuilles par défaut dans `lib/services/wallet-balances.ts`. Les comptes sans déclaration explicite opèrent sous l'équation financière naturelle basée sur l'historique complet ($B(t) = \text{initialBalance} + \sum \Delta_i$).
  - Intégration du solde des anciennes opérations sans compte rattaché (`unassignedBalance`) dans le calcul du patrimoine net (`computeNetWorth`) et du Solde Total Disponible sur l'accueil (`getDashboardDataAction`), garantissant qu'aucune opération passée ne disparaît de la trésorerie globale.
  - Normalisation de la comparaison de dates dans `isTransactionAfterDeclaration` (`lib/wallet-balance.ts`) via une extraction calendaire stricte `YYYY-MM-DD`, éliminant les biais de fuseau horaire et les ruptures d'heures UTC.
  - Clarification du texte d'aide dans `WalletModal.tsx` explicitant le rôle de jalon de référence du solde déclaré pour les calculs futurs, sans altération des opérations passées.

---

## [2.10.0] - 2026-10-20

### Features
- **wallets** : Frais de virement internes (ADR-04 & D9) :
  - Support de frais optionnels configurables lors d'un virement dans `TransferModal`, sous forme de montant fixe (FCFA) ou de pourcentage (%).
  - Calcul pur et partagé `computeTransferFee` dans `lib/transfer-fees.ts` (arrondi au FCFA, demi vers le haut) avec prévisualisation en direct du montant total débité et crédité.
  - Règle financière Q11 respectée : le montant saisi est le montant crédité sur le compte cible ; les frais sont débités en supplément du compte source.
  - Persistance transactionnelle atomique : création conjointe du virement (`TRANSFER`) et d'une dépense de frais (`EXPENSE`) liée (`linkedTransferId`), classée automatiquement dans la catégorie système "Frais de transfert" (`systemKey = 'TRANSFER_FEE'`).
  - Suppression et modification protégées des frais de virement dans `actions/transactions.ts` avec message pédagogique orientant vers le virement d'origine, et suppression en cascade automatique des frais lors de la suppression du virement.
  - Affichage des frais associés dans la modale de détails (`TransactionDetailsModal`).
- **wallets** : Suppression réversible et restauration des portefeuilles (ADR-05, D10 & C7) :
  - Soft-delete via la colonne `deletedAt` sur les portefeuilles, remplaçant le blocage strict antérieur en cas d'opérations existantes.
  - Conservation intégrale de l'historique : les transactions passées conservent leur rattachement et libellé d'origine sans altération.
  - Exclusion automatique des comptes supprimés des listes actives, sélecteurs de saisie, virements et du patrimoine net (règle ADR-05).
  - Protection du compte principal : interdiction absolue de suppression du compte par défaut avec invitation à en désigner un autre au préalable.
  - Calcul d'impact préalable (`getWalletDeletionImpactAction`) alimentant la modale de confirmation `ConfirmDialog` avec le nombre d'opérations préservées, le solde exclu et les règles récurrentes mises en pause.
  - Détection automatique à la création de compte (`upsertWalletAction`) si un portefeuille supprimé porte déjà le même nom (insensible à la casse et aux espaces).
  - Boîte de dialogue de proposition de restauration automatique (`restoreWalletAction`) avec réactivation du compte et réassignation transparente de son historique d'opérations.
- **history** : Mention "(supprimé)" dans le sélecteur de canal de `HistoryView` et "supprimé" dans `TransactionDetailsModal` pour identifier fidèlement les anciens comptes.

### Tests
- **tests** : Nouvelle suite de tests automatisés (`tests/v210-transfer-fees-soft-delete.test.ts`) validant les calculs de frais (montant fixe, pourcentage, arrondis, plafonnement), la stricte conservation du patrimoine net ($Patrimoine_{apres} = Patrimoine_{avant} - frais$), l'exclusion des comptes supprimés du patrimoine et les validations de schéma Zod (`TransferSchema`).

---

## [2.9.0] - 2026-10-20

### Features
- **transactions** : Nouveau composant unifié et compact d'item d'opération `TransactionListItem` (`components/transactions/TransactionListItem.tsx`), partagé entre l'Accueil (`RecentTransactionsList`) et l'Historique (`HistoryView`), conçu comme un bouton interactif accessible avec `aria-label` descriptif complet.
- **transactions** : Nouvelle modale accessible et détaillée `TransactionDetailsModal` (`components/transactions/TransactionDetailsModal.tsx`) présentant la totalité des attributs d'une opération (catégorie et statut d'archivage, portefeuille et moyen de paiement, trajet source vers cible pour les virements, horodatage complet en français, note intégrale sans restriction de hauteur et métadonnées techniques de création et modification).
- **transactions** : Actions de modification directe (`EditTransactionModal`) et de suppression irréversible (`ConfirmDialog`) centralisées dans `TransactionDetailsModal` (une seule instance par liste parente).
- **accueil** : Ajout de la vue "Semaine en cours" dans le sélecteur de périodes de l'accueil (`BalanceSummary`), calculée rigoureusement du lundi au dimanche (`weekStartsOn: 1`) et affichant la plage textuelle sous les cartes de synthèse (ex: `du 12/10 au 18/10`).
- **accueil** : Résolution du constat technique C5 dans `getDashboardDataAction` (`actions/transactions.ts`) : extension dynamique de la borne de requête (`min(week.from, year.from)`) pour intégrer fidèlement les transactions de fin d'année civile précédente lors d'une semaine à cheval sur deux années (ex: 29 décembre 2025 pour la semaine du 1er janvier 2026).

### Fixes
- **transactions** : Correction du constat C4 et respect strict de la Règle 5 : les virements internes (`TRANSFER`) ne sont plus jamais assimilés à des dépenses ni affichés avec un signe négatif ou un badge rouge. Ils bénéficient d'un logo dédié (`ArrowRightLeft`), d'un montant neutre et de la mention explicite des comptes source et cible.

### Tests
- **tests** : Nouvelle suite de tests automatisés (`tests/v290-transaction-details-week-view.test.ts`) validant les calculs calendaires de la semaine, les semaines à cheval sur deux années, le respect des bornes de début et fin de semaine, et la stricte neutralité financière des virements dans les résumés.

---

## [2.8.0] - 2026-10-20

### Features
- **wallets** : Ajustement du solde réel déclaré à T0 (`declaredBalance` & `declaredAt`) pour chaque portefeuille, permettant aux utilisateurs d'aligner le solde de leur compte sur la réalité physique sans fausser ni réécrire l'historique comptable passé.
- **wallets** : Formule de solde dynamique et rétrocompatible : Solde effectif = Solde déclaré (T0) + Somme des mouvements postérieurs à T0. En l'absence de solde déclaré, le calcul préserve le fonctionnement classique (`initialBalance` + historique complet).
- **wallets** : Refonte de `WalletModal` avec bascule entre "Solde initial" (création) et "Solde actuel sur ce compte" (modification), avec mention explicite du rôle de référence dans le sous-titre et validation Zod (`declaredBalance`).
- **wallets** : Ajout d'un badge temporel sur les cartes de portefeuilles (`WalletCard`) indiquant la date du dernier ajustement (`Ajusté le DD MMM`) lorsque le solde a été déclaré.
- **accueil** : Synchronisation sémantique et financière de l'accueil (`BalanceSummary`) :
  - La carte principale affiche désormais explicitement "Solde Total Disponible" (cohérent avec le patrimoine total des portefeuilles).
  - La carte de flux affiche "Flux net de la période" (différence entre les entrées et les sorties réelles sur la période sélectionnée) pour éviter toute confusion entre flux périodique et solde global cumulé.
- **tooling** : Ajout du script npm `"clean"` dans `package.json` pour purger les caches `.next` en cas de conflit entre builds de production et serveur Turbopack.

### Database
- **migration** : Ajout des colonnes additives `declared_balance` (NUMERIC(12, 2)) et `declared_at` (TIMESTAMPTZ) sur la table `wallets` (`prisma/migrations/migration_v2_8_0.sql`), avec mise à jour du schéma Prisma (`prisma/schema.prisma`).

### Tests
- **tests** : Nouvelle suite de tests automatisés (`tests/wallet-declared-balance.test.ts`) validant l'étanchéité des mouvements antérieurs/postérieurs à T0, les soldes négatifs, les virements inter-comptes et la réconciliation globale, portant la suite globale à 186 tests réussis à 100 %.

---

## [2.7.1] - 2026-10-19

### Fixes
- **wallets** : Unification de la source de calcul du solde global (Accueil) et du patrimoine total (`/portefeuilles`) via le service centralisé `getWalletBalancesForUser` (`lib/services/wallet-balances.ts`). Le solde de l'accueil intègre désormais fidèlement les soldes initiaux et les mouvements réels de tous les comptes.
- **wallets** : Règle d'or du patrimoine (ADR-02 / Q10) : le patrimoine total somme désormais tous les comptes de l'utilisateur, archivés compris, avec mention explicite du montant détenu sur les comptes archivés (`dont X FCFA sur des comptes archivés`) et calcul immuable indépendant du filtre d'affichage.
- **ui** : Correction du backdrop délavé lors de la confirmation de désarchivage : déport de `ConfirmDialog` et `Modal` hors des conteneurs parents soumis à des filtres d'opacité (tels que `opacity-80` des cartes archivées) via `createPortal(..., document.body)`, avec blocage du défilement du body et accessibilité ARIA complète (`role="alertdialog"` / `role="dialog"`).
- **export** : Période d'export affichée en dates calendaires complètes et explicites (`formatExportPeriodLabel`) au lieu des codes techniques `WEEK` ou `TODAY` (ex: `du 01/09/2026 au 07/09/2026`, `05/09/2026`).
- **export** : Encadré descriptif des filtres appliqués dans le rapport PDF (`describeExportFilters`), adaptation dynamique des cartes de synthèse selon le type d'opération sélectionné (masquage des totaux hors périmètre) et transmission de `start`/`end` pour les périodes personnalisées depuis l'historique.
- **export** : Typage et affichage conformes des virements internes (`TRANSFER`) : libellés comme `VIREMENT` (et non plus `DÉPENSE`) dans le PDF et le CSV, montants sans signe négatif indu, et ajout d'une note d'information sur la neutralité financière des virements.
- **security** : Assainissement XSS systématique (`escapeHtml`) de toutes les données textuelles saisies par l'utilisateur (catégories, notes, moyens) avant injection dans le gabarit d'impression PDF.

### Style
- **accueil** : Épuration visuelle de la carte Bilan Financier (`FinancialInsightsCard`) : suppression du titre textuel redondant "Bilan & Conseils Financiers" et alignement moderne de l'icône néobrutaliste à gauche avec le carrousel interactif occupant l'espace restant.


## [2.7.0] - 2026-10-14

### Features
- **wallets** : Élimination complète des pop-ups `alert()` et `confirm()` natives du navigateur au profit du composant néobrutaliste accessible `ConfirmDialog` pour la suppression, l'archivage et le désarchivage de comptes.
- **wallets** : Pré-remplissage garanti et synchronisation réactive de `WalletModal` avec `initialData` et état d'ouverture `isOpen`, éliminant les données résiduelles en modification.
- **wallets** : Auto-sélection dynamique du portefeuille source dans `TransferModal` lors du clic sur l'action "Faire un virement depuis ce compte" sur n'importe quel `WalletCard`, avec réajustement automatique du compte cible pour prévenir les transferts circulaires.
- **wallets** : Contrôle d'unicité de la couleur des portefeuilles par utilisateur dans `upsertWalletAction` (insensible à la casse) et neutralisation visuelle des couleurs occupées dans la palette de `WalletModal` avec badge d'indisponibilité.
- **budgets** : Contrôle d'unicité de la couleur des catégories par utilisateur dans `upsertCategoryAction` (à la création comme à l'édition) et marquage direct des teintes indisponibles dans `CategoryManagerModal` avec infobulle contextuelle et adaptation du générateur aléatoire.
- **tests** : Nouvelle suite de tests automatisés (`tests/v270-ux-wallets-budgets.test.ts`) validant les règles d'unicité de couleurs, l'isolation multi-utilisateurs et la logique d'auto-sélection des virements, portant la suite globale à 161 tests réussis à 100 %.

### Fixes
- **ui** : Éradication définitive de tous les appels résiduels à `window.confirm()` / `confirm()` natifs dans l'application (`RecurringCard`, `DebtCard`) au profit systématique du composant modal néobrutaliste accessible `ConfirmDialog`.

---

## [2.6.1] - 2026-10-14

### Fixes
- **server-actions** : Déport des constantes et objets (`DEFAULT_CATEGORIES`, `RESET_COOKIE_NAME`, `RESET_COOKIE_MAX_AGE`) hors des fichiers `'use server'` (`actions/categories.ts`, `actions/auth-recovery.ts`) vers des modules de constantes dédiés (`constants/categories.ts`, `constants/auth.ts`) pour respecter la spécification stricte de Next.js Turbopack interdisant l'export de valeurs non-fonctions depuis les Server Actions.

---

## [2.6.0] - 2026-10-14

### Features
- **reminders** : Moteur de détection déterministe des rappels d'échéances des règles récurrentes (`getRemindersDueOn`) avec paliers d'anticipation à J-7, J-3 et le jour de l'échéance (J0), prise en compte rigoureuse du clamp de fin de mois (`resolveDueDate`) et politique anti-doublon.
- **db** : Nouvelle table `recurring_reminder_logs` en base de données avec contrainte d'unicité `(rule_id, due_date, offset_days)`, indexation optimisée, suivi des tentatives (jusqu'à 3) et politique de sécurité RLS.
- **mailer** : Service d'expédition d'emails transactionnels avec Nodemailer (`lib/mailer.ts`), interfaçage avec Mailpit en environnement de développement local (port 54325) et SMTP sécurisé en production, gabarit HTML néobrutaliste aux couleurs de l'application avec mise en valeur du montant en FCFA.
- **cron** : Endpoint serveur planifié `/api/cron/reminders` sécurisé par `CRON_SECRET`, extraction sans session des règles et destinataires associés, et planification quotidienne déclarée dans `vercel.json` (`0 8 * * *`).
- **ui** : Réactivation complète du module "Règles Récurrentes" sur `/gestion`, intégration du champ `remindersEnabled` avec interrupteur dédié dans `RecurringModal`, et affichage des indicateurs de statut de rappel (`Bell` / `BellOff`) sur chaque `RecurringCard`.
- **tests** : Couverture unitaire étendue (`tests/recurring-reminders.test.ts`) avec validation des déduplications, du clamp calendaire et de l'exclusion des règles inactives/désactivées, portant la suite globale à 142 tests réussis à 100 %.

---

## [2.5.0] - 2026-10-14

### Features
- **auth** : Politique de sécurité de mot de passe stricte et unifiée (`PasswordSchema`) : minimum 8 caractères, au moins une minuscule, une majuscule, un chiffre et un caractère spécial, garantie côté serveur dans `supabase/config.toml` (`lower_upper_letters_digits_symbols`).
- **ui** : Nouveau composant néobrutaliste autonome `PasswordStrengthMeter` avec barre segmentée en 4 sections, libellés textuels explicites ("Faible", "Moyen", "Bon", "Robuste") et checklist de conformité détaillée en temps réel.
- **recovery** : Parcours complet de récupération de mot de passe en 3 étapes sécurisées :
  - `/mot-de-passe-oublie` : Saisie d'email avec réponse générique anti-énumération de comptes (`requestPasswordResetAction`).
  - `/mot-de-passe-oublie/verification` : Saisie du code OTP à 6 chiffres avec compte à rebours de 60 secondes pour le renvoi et émission d'un cookie court `httpOnly` (5 min) attestant la vérification (`verifyPasswordResetOtpAction`).
  - `/mot-de-passe-oublie/nouveau` : Définition du nouveau mot de passe avec validation en direct, restriction stricte aux sessions munies du cookie de vérification et redirection propre vers la connexion (`resetPasswordAction`).
- **security** : Durcissement des limites d'émission d'emails dans Supabase (`max_frequency = "60s"`, `otp_expiry = 600s`), gabarit HTML néobrutaliste dédié pour les e-mails de récupération (`supabase/templates/recovery.html`), et protection des routes dans `middleware.ts`.
- **tests** : Nouvelle suite de tests unitaires dédiés (`tests/auth-recovery.test.ts`), portant la suite globale à 134 tests automatisés réussis à 100 %.

---

## [2.4.0] - 2026-10-14

### Features
- **historique** : Refonte contextuelle de l'historique avec matrice d'affichage intelligente (`getHistoryVisibility`) masquant dynamiquement le résumé financier sur les entrées, masquant les graphiques et sections redondantes lors du filtrage par catégorie spécifique, et adaptant les libellés ("Moyen de réception" pour les entrées, "Moyen de paiement" pour les dépenses).
- **pagination** : Pagination serveur par curseur (`getTransactionsPageAction`) avec tri déterministe `[date DESC, id DESC]`, bouton néobrutaliste "Charger plus" avec indicateur de progression, et réinitialisation propre à la première page lors de modifications de filtres.
- **performance** : Agrégations serveur directes (`getHistoryStatsAction`) par `groupBy` Prisma sur les totaux par type, catégorie et portefeuille pour la période courante et la période précédente, avec transmission des statistiques précalculées aux composants de visualisation.
- **db** : Migration `history_pagination_index` ajoutant l'index composé optimisé `idx_transactions_user_date_id (user_id, date DESC, id)` pour garantir des requêtes de pagination ultra-rapides sans scan de table.
- **navigation** : Synchronisation bidirectionnelle fluide de l'ensemble des filtres dans l'URL (`period`, `type`, `category`, `payment`, `tab`, `start`, `end`) sans rechargement de page via `window.history.replaceState`.
- **filtres** : Dépendance stricte du sélecteur de catégories désactivé avec message incitatif ("Choisissez d'abord un type") tant qu'aucun type n'est sélectionné, et réinitialisation automatique si la catégorie devient incompatible avec le nouveau type.
- **analytics** : Généralisation des composants d'analyse `CategoryChart` et `CategoryRanking` acceptant indifféremment les entrées et les dépenses avec palettes dynamiques.
- **export** : Prise en compte de l'ensemble des filtres actifs (`period`, `type`, `category`, `payment`, dates personnalisées) dans l'export et l'impression PDF via `/api/export/pdf`.
- **tests** : Couverture complète de la matrice de visibilité et de la pagination (`tests/history.test.ts`), portant la suite de tests à 123 tests unitaires réussis à 100 %.

---

## [2.3.0] - 2026-10-14

### Features
- **wallets** : Les portefeuilles deviennent la source unique et vivante de tous les moyens de paiement de l'application (suppression de la dépendance aux constantes codées en dur).
- **db** : Migration `wallets_payment_source` avec ajout de la colonne `is_archived` sur `wallets`, index d'optimisation, ajout de la clé étrangère `wallet_id` sur `recurring_rules`, et rétro-compatibilité Expand/Contract synchronisant en continu la colonne textuelle `payment`.
- **migrations** : Backfill automatisé en base créant les portefeuilles manquants d'après les anciens libellés textuels et reliant 100 % des transactions et règles récurrentes sans perte de données.
- **architecture** : Intégration du cache unifié `useWallets` dans `ReferenceDataProvider` fournissant la couleur dynamique de chaque portefeuille et un calcul de contraste W3C lisible pour les badges et graphiques.
- **ui** : Refonte complète des sélecteurs de moyens de paiement dans `TransactionForm`, `EditTransactionModal`, `RecurringModal`, `HistoryView`, `RecentTransactionsList`, `TransactionItem`, `RecurringCard` et `PaymentMethodChart`.
- **portefeuilles** : Ajout du cycle d'archivage/désarchivage de portefeuilles (`archiveWalletAction`), protection contre l'archivage du compte principal, interdiction stricte de suppression des portefeuilles liés à des transactions avec recommandation d'archivage, et filtre d'affichage des comptes archivés sur `/portefeuilles`.
- **tests** : Extension de la suite de tests unitaires à 109 tests réussis (`tests/wallets.test.ts`), 0 erreur TypeScript et conformité ESLint stricte avec 0 warning.

---

## [2.2.0] - 2026-10-14

### Features
- **db** : Création de la table `categories` en base de données avec enum `CategoryKind` (`INCOME`, `EXPENSE`, `BOTH`), contrainte d'unicité par utilisateur `(user_id, name)`, index de performance et isolation hermétique RLS (4 politiques `authenticated`).
- **architecture** : Implémentation du patron Expand/Contract avec ajout de `category_id` (FK `ON DELETE RESTRICT`) sur `transactions`, `budgets` et `recurring_rules` tout en maintenant synchronisées les colonnes textuelles d'origine `category`.
- **migrations** : Migration SQL et script de backfill automatisé assurant le peuplement des catégories par défaut et la réconciliation sans perte des catégories existantes et personnalisées de chaque utilisateur.
- **categories** : Nouvelles Server Actions dédiées (`getCategoriesAction`, `upsertCategoryAction`, `archiveCategoryAction`, `deleteCategoryAction`) avec initialisation paresseuse, validation Zod, interdiction de suppression si référencée (avec proposition d'archivage) et propagation transactionnelle atomique des renommages.
- **ui** : Modal de gestion des catégories néobrutaliste (`CategoryManagerModal`) intégrée à `/budgets` avec filtrage par type, palette contrôlée de 20 nuances, calcul automatique du contraste W3C du texte selon la luminance, prévisualisation en direct, archivage et modification instantanés.
- **providers** : Nouveau contexte client `ReferenceDataProvider` et hook universel `useCategories` pour la distribution et le cache des catégories et de leurs couleurs sur l'ensemble de l'application (`BudgetModal`, `BudgetCard`, `TransactionForm`, `EditTransactionModal`, `RecurringModal`, `RecurringCard`, `HistoryView`, `RecentTransactionsList`).
- **import-csv** : Réconciliation automatique et création dynamique des catégories manquantes lors de l'importation de fichiers CSV avec rattachement immédiat de `categoryId`.
- **tests** : Couverture unitaire étendue (`tests/categories.test.ts`) portant la suite à 103 tests réussis à 100 %.

---

## [2.1.0] - 2026-10-14

### Features
- **insights** : Tri déterministe des observations financières par sévérité prioritaire (`danger` > `warning` > `info` > `success`) afin de présenter les alertes critiques en premier.
- **insights** : Nouveau composant carrousel interactif néobrutaliste (`InsightsCarousel`) sans dépendance externe : affichage d'une alerte à la fois, pagination fluide par glissement, défilement automatique (6 s) avec mise en pause au survol et au focus clavier, boutons de navigation précédent / suivant, indicateurs cliquables et compteur textuel, support tactile (swipe mobile), navigation au clavier (flèches gauche/droite) et prise en compte de l'accessibilité `prefers-reduced-motion`.

---

## [2.0.3] - 2026-10-14

### Bug Fixes
- **insights** : Correction des règles du moteur de conseils financiers : cumul indépendant des alertes budgétaires dépassées (danger) et sous tension (warning), détection exhaustive de toutes les hausses atypiques par catégorie (triées par croissance décroissante), et alerte de marge de sécurité faible si le taux d'épargne résiduel est inférieur à 15 % (`SAVINGS_WARNING_THRESHOLD`).
- **recurrences** : Calcul déterministe et clamp des échéances programmées aux 29, 30 et 31 ramenées au dernier jour du mois (`resolveDueDate`) avec libellé explicite `formatDayOfMonthLabel`.
- **historique** : État visuel actif du bouton filtre avec pastille numérique du nombre de filtres actifs et attribut d'accessibilité `aria-pressed`.
- **navigation** : Renommage de `/options` en `/gestion` ("Gestion & Modules"), redirection permanente HTTP 308 dans `next.config.ts`, masquage temporaire de la carte des règles récurrentes en attente de la v2.6.0, et protection de la route dans `middleware.ts`.
- **tooling** : Intégration de la configuration ESLint flat native Next.js 16 (`eslint.config.mjs`) avec commande `pnpm lint` passant à 0 erreur.

---

## [2.0.2] - 2026-10-12

### Bug Fixes
- **compliance** : Suppression intégrale des émojis et glyphes unicode de l'UI et du code au profit des icônes Lucide React.
- **typing** : Typage TypeScript strict des blocs `catch (error: unknown)`, élimination des types `any` et typage fort des clauses `Prisma.TransactionWhereInput`.
- **actions** : Typage générique exhaustif des retours de Server Actions (`ActionResponse<T>`).

---

## [2.0.1] - 2026-10-12

### Security & Bug Fixes
- **security** : Activation du Row Level Security (RLS) sur les 5 tables PostgreSQL métier (`budgets`, `debts`, `recurring_rules`, `transactions`, `wallets`).
- **policies** : Déploiement des 20 politiques de sécurité isolant hermétiquement les données par utilisateur (`auth.uid() = user_id`).

---

## [2.0.0] - 2026-10-12

### Features
- **auth** : Cloisonnement multi-utilisateurs avec Supabase Auth et cookies de session sécurisés.
- **budgets** : Gestion des plafonds budgétaires mensuels par catégorie avec jauges visuelles dynamiques (`/budgets`).
- **recurrences** : Automatisation des opérations récurrentes avec suivi des échéances et approbation en un clic (`/recurrences`).
- **wallets** : Multi-comptes (Espèces, Wave, Banque, Épargne) et virements internes à neutralité statistique (`/portefeuilles`).
- **debts** : Dossiers de dettes et créances avec enregistrement de remboursements partiels (`/dettes`).
- **insights** : Moteur d'analyse financière déterministe avec conseils automatisés sur le tableau de bord.
- **data** : Import CSV dédupliqué et export de sauvegarde JSON complet conforme RGPD (`/parametres`).
- **design** : Interface néobrutaliste moderne, navigation enrichie et support complet des thèmes Clair, Sombre et Système.

### Breaking Changes
- Refonte de la base de données avec rattachement obligatoire par `userId` et nouvelles entités relationnelles.
