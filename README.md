# GEST TRACKER — Documentation Complète (v2.19.0)

Bienvenue sur la documentation technique et fonctionnelle de **GEST TRACKER**, l'application moderne de gestion financière personnelle et professionnelle, conçue avec une architecture full-stack Next.js, Supabase et Prisma.

---

## Table des Matières

1. [Vue d'ensemble & Philosophie](#1-vue-densemble--philosophie)
2. [Stack Technique](#2-stack-technique)
3. [Arborescence du Projet](#3-arborescence-du-projet)
4. [Fonctionnalités Détaillées par Module](#4-fonctionnalités-détaillées-par-module)
   - [4.0 Vitrine Publique & Démo Interactive (`/` & `/demo`)](#40-vitrine-publique--démo-interactive--et-demo)
   - [4.1 Authentification, Onboarding & Premier Login (`/bienvenue`)](#41-authentification-onboarding--premier-login-bienvenue)
   - [4.2 Tableau de Bord Principal (`/app`)](#42-tableau-de-bord-principal-app)
   - [4.3 Bilan & Conseils Financiers (Moteur d'Insights)](#43-bilan--conseils-financiers-moteur-dinsights)
   - [4.4 Hub de Gestion & Modules (`/gestion`)](#44-hub-de-gestion--modules-gestion)
   - [4.5 Budgets Mensuels & Gestion des Catégories (`/budgets`)](#45-budgets-mensuels--gestion-des-catégories-budgets)
   - [4.6 Règles Récurrentes & Charges Fixes (`/recurrences`)](#46-règles-récurrentes--charges-fixes-recurrences)
   - [4.7 Portefeuilles & Virements Internes (`/portefeuilles`)](#47-portefeuilles--virements-internes-portefeuilles)
   - [4.8 Dettes & Créances (`/dettes`)](#48-dettes--créances-dettes)
   - [4.9 Historique, Graphiques & Import CSV (`/historique`)](#49-historique-graphiques--import-csv-historique)
   - [4.10 Paramètres, Thèmes & Sécurité (`/parametres`)](#410-paramètres-thèmes--sécurité-parametres)
5. [Modèle de Données & Schéma Prisma](#5-modèle-de-données--schéma-prisma)
6. [Guide de Démarrage & Déploiement](#6-guide-de-démarrage--déploiement)
   - [Variables d'Environnement](#variables-denvironnement)
   - [Commandes Utiles](#commandes-utiles)
   - [Synchronisation Base de Données (Local vs Prod)](#synchronisation-base-de-données-local-vs-prod)
   - [Rattachement des Transactions (Backfill)](#rattachement-des-transactions-backfill)
7. [Tests Automatisés & Qualité de Code](#7-tests-automatisés--qualité-de-code)
8. [Écosystème d'Agents & Auditeur UX / Logique Métier](#8-écosystème-dagents--auditeur-ux--logique-métier)

---

## 1. Vue d'ensemble & Philosophie

GEST TRACKER est conçu pour répondre à deux impératifs :

1. **La vitesse d'exécution :** Enregistrer une entrée ou une sortie d'argent doit prendre moins de 5 secondes sur mobile.
2. **La lisibilité absolue (Néobrutalisme) :**
   - Bordures nettes de 2px à 3px (`#111827` / `white`).
   - Ombres portées dures sans flou (`shadow-[3px_3px_0px_0px_#111827]`).
   - Typographie grasse et contrastée.
   - Micro-animations sur les clics et les survols (`active:translate-y-0.5`).
   - Thème adaptatif complet : **Clair**, **Sombre** et **Système**.

La devise native de l'application est le **Franc CFA (FCFA)**.

---

## 2. Stack Technique

- **Framework Web :** [Next.js 16](https://nextjs.org/) (App Router, Server Actions, Server Components).
- **Runtime & UI :** React 19, TypeScript (mode strict).
- **Styles :** Tailwind CSS v4, Vanilla CSS tokens.
- **Base de Données :** PostgreSQL hébergé sur [Supabase](https://supabase.com/).
- **ORM :** [Prisma 7](https://www.prisma.io/) avec connecteur natif `@prisma/adapter-pg`.
- **Authentification :** Supabase Auth via `@supabase/ssr` avec cookies HTTP sécurisés.
- **Validation des données :** [Zod](https://zod.dev/) pour toutes les entrées utilisateur et Server Actions.
- **Visualisation & Graphiques :** [Recharts](https://recharts.org/) (flux mensuels, répartition circulaire).
- **Icônes :** [Lucide React](https://lucide.dev/).
- **Tests :** Node.js Test Runner avec `tsx` (259 tests unitaires automatisés).
- **Qualité & Lint :** ESLint 9 (Flat Config native) sans avertissement (`pnpm lint`).

---

## 3. Arborescence du Projet

```text
my-app/
├── actions/                  # Next.js Server Actions ('use server')
│   ├── budgets.ts            # Gestion des plafonds budgétaires et calcul de consommation
│   ├── categories.ts         # CRUD catégories personnalisées, seed paresseux, renommage
│   ├── csv-import.ts         # Importation de relevés bancaires avec dédoublonnage et mapping catégorie
│   ├── debts.ts              # Dettes, créances et remboursements partiels
│   ├── insights.ts           # Moteur d'analyses financières et détection d'anomalies
│   ├── onboarding.ts         # Complétion et activation rapide d'onboarding
│   ├── recurring.ts          # Échéances récurrentes et génération automatique
│   ├── transactions.ts       # CRUD transactions et statistiques de solde
│   ├── user.ts               # Profil, changement de mot de passe, suppression de compte
│   └── wallets.ts            # Portefeuilles et virements internes neutres
├── app/                      # Pages et Routes Next.js App Router
│   ├── api/                  # Routes API (Export JSON, CSV, PDF, Cron)
│   ├── app/                  # Tableau de bord principal authentifié (Dashboard)
│   ├── bienvenue/            # Stepper d'onboarding premier login
│   ├── budgets/              # Page Budgets mensuels & Gestion des catégories
│   ├── demo/                 # Démonstration interactive publique en lecture seule
│   ├── dettes/               # Page Dettes & Créances
│   ├── entrant/              # Formulaire de recette / revenu
│   ├── gestion/              # Hub central des modules financiers
│   ├── historique/           # Filtres, graphiques et liste complète
│   ├── login/                # Page de connexion Supabase
│   ├── parametres/           # Profil, thème, sécurité et exports
│   ├── portefeuilles/        # Portefeuilles et virements
│   ├── recurrences/          # Règles d'échéances fixes
│   ├── register/             # Inscription avec confirmation de mot de passe
│   ├── sortant/              # Formulaire de dépense
│   ├── virement/             # Formulaire dédié de virement interne (date rétroactive & frais)
│   ├── layout.tsx            # Layout racine avec ThemeProvider et AppShell
│   └── page.tsx              # Vitrine publique (visiteurs) / Redirection vers /app (connectés)
├── components/               # Composants React organisés par domaine
│   ├── budgets/              # BudgetCard, BudgetModal, CategoryManagerModal
│   ├── debts/                # DebtCard, DebtModal, RepaymentModal
│   ├── demo/                 # DemoView, DemoActionModal (bac à sable public)
│   ├── home/                 # HomeDashboardView, HomeUtilityHeader, BalanceSummary, HomeActions, HomeContextualSlot, RecentTransactionsList
│   ├── insights/             # FinancialInsightsCard, InsightsCarousel
│   ├── layout/               # AppShell (découplage public/privé), BottomNav (4 onglets), HeaderAuth
│   ├── onboarding/           # OnboardingStepper, OnboardingQuickStart
│   ├── providers/            # ReferenceDataProvider (cache réactif catégories et portefeuilles)
│   ├── public/               # PublicHeader, PublicFooter, PublicLandingView
│   ├── recurring/            # RecurringCard, RecurringModal, RecurringAlertBanner
│   ├── ui/                   # Button, Card, ConfirmDialog (modal de sécurité), InfoTooltip
│   └── wallets/              # WalletCard, WalletModal, TransferForm, TransferModal
├── constants/                # Catégories par défaut, moyens de paiement et configuration
├── lib/                      # Utilitaires réutilisables
│   ├── auth.ts               # Récupération de l'utilisateur authentifié côté serveur
│   ├── categories.ts         # Filtrage de catégories par kind (INCOME/EXPENSE/BOTH)
│   ├── dates.ts              # Formatage de dates en français
│   ├── demo/                 # Fixtures réalistes FCFA pour la démo interactive (demo-data.ts)
│   ├── insights.ts           # Moteur d'analyses financières et détection d'anomalies
│   ├── onboarding.ts         # Logique de redirection et complétion onboarding
│   ├── prisma.ts             # Client Prisma singleton avec Proxy auto-guérisseur
│   ├── recurring.ts          # Résolution calendaire (clamp fin de mois) et libellés
│   ├── supabase/             # Clients Supabase (client.ts et server.ts)
│   ├── theme.ts              # Logique de persistance du thème (Light/Dark/System)
│   └── validations.ts        # Schémas Zod stricts pour toutes les entités
├── prisma/                   # Configuration de base de données
│   ├── migration_v2.sql      # Script SQL idempotent de migration pour la Production
│   ├── schema.prisma         # Schéma déclaratif Prisma 7
│   └── seed.ts               # Seeder de démonstration avec catégories relationnelles
├── public/                   # Actifs statiques et PWA
│   ├── icon.svg              # Favicon et icône applicative vectorielle
│   └── manifest.json         # Manifeste PWA orienté mobile vers /app
├── scripts/                  # Scripts de maintenance
│   └── backfill-user-transactions.ts # Rattachement des transactions orphelines
└── tests/                    # 253 tests unitaires automatisés (node:test + tsx)
```

---

## 4. Fonctionnalités Détaillées par Module

### 4.0 Vitrine Publique & Démo Interactive (`/` & `/demo`)

- **Vitrine d'accueil (`PublicLandingView`) sur `/` :**
  - Conçue pour convertir les visiteurs en utilisateurs sans barrière à l'entrée.
  - Mise en avant claire des 4 piliers fondamentaux : Sans publicité, Interface ultra-rapide, Sécurité stricte & confidentialité totale, et Trésorerie multi-comptes en temps réel adaptée à l'Afrique de l'Ouest (Espèces, Wave, Orange Money, Banques en FCFA).
  - Deux boutons d'action stratégiques : « Tester la démo interactive » (`/demo`) et « Créer un compte gratuit » (`/register`).
  - Redirection automatique et instantanée des utilisateurs déjà authentifiés vers le tableau de bord privé (`/app`).
- **Démonstration interactive (`DemoView`) sur `/demo` :**
  - Accessible immédiatement à tout visiteur sans inscription ni collecte de courriel ou mot de passe.
  - Fonctionne sur un jeu de données fictif complet et équilibré en Francs CFA (650 000 FCFA de trésorerie sur 4 comptes, 12 transactions exemplaires et 286 000 FCFA de dépenses mensuelles).
  - Comprend 4 onglets interactifs complets : *Tableau de bord*, *Historique* (avec filtres en direct par période, type et portefeuille), *Répartition & Statistiques graphiques*, et *Portefeuilles*.
  - Mode bac à sable sécurisé en lecture seule : toute tentative d'ajout, de modification ou de suppression ouvre une modal pédagogique (`DemoActionModal`) expliquant le mode démo et invitant à créer son propre espace en 1 clic.
- **Découplage architectural via `AppShell` :**
  - Les pages publiques (`/`, `/demo`, `/login`, `/register`, etc.) n'exécutent aucun appel serveur superflu de données de référence et n'affichent pas la barre de navigation `BottomNav`.
  - Le `ReferenceDataProvider` et la navigation inférieure ne sont montés que sur les routes d'application privées authentifiées.

### 4.1 Authentification, Onboarding & Premier Login (`/bienvenue`)

- **Routes d'authentification :** `/login`, `/register`, et `/mot-de-passe-oublie` (3 étapes).
- **Navigation libre et zéro impasse :** Bouton explicite « Retour à l'accueil » (`ArrowLeft`) au-dessus de chaque formulaire d'authentification permettant de revenir à tout moment vers la vitrine publique ou la démo.
- **Inscription fluide (`/register`) :**
  - Bouton d'inscription actif dès la saisie pour éviter toute sensation de blocage silencieux (désactivation uniquement pendant le traitement serveur).
- **Parcours d'Onboarding Premier Login (`/bienvenue`) :**
  - **Démarrage express en 1 clic :** Option « Démarrer immédiatement en 1 clic (Standard) » permettant de configurer instantanément un compte Espèces (0 FCFA), un compte Wave (0 FCFA) et les 10 catégories usuelles sans devoir traverser les 4 étapes manuelles.
  - **Guards de navigation :** `requireOnboarding()` bloque l'accès à toutes les pages privées de l'application et redirige vers `/bienvenue` si l'onboarding n'est pas finalisé.
  - **Stepper néobrutaliste en 4 étapes (configuration personnalisée) :**
    1. *Étape 1 — Bienvenue & Philosophie* : Présentation des principes clés de GEST TRACKER.
    2. *Étape 2 — Mes Portefeuilles* : Configuration initiale des comptes avec solde de départ, choix du compte principal.
    3. *Étape 3 — Mes Catégories* : Sélection assistée parmi des suggestions préconfigurées et ajout de catégories personnalisées.
    4. *Étape 4 — Récapitulatif & Lancement* : Synthèse visuelle complète avant validation finale.
  - **Persistance du brouillon :** Sauvegarde automatique dans le `sessionStorage` pour préserver la saisie.
  - **Option de démarrage rapide :** Bouton "Configurer plus tard" permettant de passer immédiatement à l'application avec les configurations standard par défaut.
- **Politique de mot de passe stricte (`PasswordSchema`) :**
  - Minimum 8 caractères.
  - Au moins 1 lettre majuscule (`[A-Z]`).
  - Au moins 1 lettre minuscule (`[a-z]`).
  - Au moins 1 chiffre (`[0-9]`).
  - Au moins 1 caractère spécial (`[^A-Za-z0-9]`).
  - **Garantie serveur :** Appliquée et verrouillée au niveau du moteur Supabase Auth (`password_requirements = "lower_upper_letters_digits_symbols"`).
- **Jauge de robustesse (`PasswordStrengthMeter`) :**
  - Barre segmentée en 4 sections avec évaluation déterministe (score 0 à 4).
  - Libellés textuels explicites (*Faible*, *Moyen*, *Bon*, *Robuste*).
  - Checklist en direct des 5 critères avec icônes Lucide (information non portée par la seule couleur).
  - Boutons de soumission (`/register`, `/parametres`, `/mot-de-passe-oublie/nouveau`) bloqués tant que la politique n'est pas intégralement respectée.
- **Parcours de Récupération de Mot de Passe en 3 Étapes :**
  1. `/mot-de-passe-oublie` : Saisie de l'adresse email. Réponse générique identique que le compte existe ou non (prévention stricte de l'énumération de comptes).
  2. `/mot-de-passe-oublie/verification` : Saisie du code à 6 chiffres avec compte à rebours de 60 secondes pour le renvoi et expiration du code à 10 minutes (`otp_expiry = 600`).
  3. `/mot-de-passe-oublie/nouveau` : Définition du nouveau mot de passe accessible uniquement en présence du cookie court `httpOnly` (5 min) délivré lors de l'étape 2.
  - **Environnement local :** Les e-mails de récupération sont consultables instantanément dans l'interface Mailpit locale à l'adresse [`http://127.0.0.1:54324`](http://127.0.0.1:54324).
- **Cloisonnement total des données & Synchronisation temps réel :**
  - Toutes les requêtes en base de données filtrent impérativement sur `userId: user.id`. Aucun utilisateur ne peut accéder aux données d'un autre.
  - Le contexte client `ReferenceDataProvider` synchronise automatiquement les catégories et portefeuilles dès la connexion (`SIGNED_IN`), à chaque changement de route, ou via l'événement `gt-refresh-reference-data`.
  - Les pages `/entrant` et `/sortant` préchargent directement les données côté serveur pour un affichage instantané sans latence dès la fin du parcours d'onboarding.
  - Tous les formulaires et modals (`TransactionForm`, `EditTransactionModal`, `RecurringModal`, `BudgetModal`) intègrent un mécanisme d'auto-réparation déclenchant un rafraîchissement si la liste locale est initialement vide.

### 4.2 Tableau de Bord Principal (`/app`) (v2.18.0)

Architecture mobile-first en **5 zones fluides** conçue pour afficher les dernières opérations dès l'ouverture sans surcharge chromatique :

- **Zone 1 — Header Utilitaire (`HomeUtilityHeader`, ~48px) :**
  - Monogramme compact `G` + `Gest Tracker` à gauche.
  - Pilule de sélection de période à 4 vues (**Aujourd'hui**, **Semaine**, mois courant ex. `Déc. 2026`, **Année**), conservant le calcul calendaire lundi-dimanche (`weekStartsOn: 1`) et la gestion des semaines à cheval sur deux années (C5).
  - **Mode Confidentialité (`usePrivacyMode`) :** Bouton `Eye` / `EyeOff` masquant instantanément tous les montants FCFA à l'écran (`•••••• FCFA` / `•••• F`), mémorisé localement par appareil.
  - **Cloche d'échéances (`Bell`) :** Badge numérique temps réel reflétant uniquement les échéances récurrentes échues ou proches (`J <= 7` sur `Africa/Abidjan`), focalisant le slot d'action ou redirigeant vers `/recurrences`.
- **Zone 2 — Carte « Hero » Financière Unifiée 4-en-1 (`BalanceSummary`) :**
  - Regroupe dans une unique carte néobrutaliste le **Solde Total Disponible** (`OdometerCounter` + lien `Comptes` vers `/portefeuilles`), le **badge pilule de flux net** de la période et un pied de carte minimaliste en 2 colonnes sobres (**Entrées** en vert / **Sorties** en rouge, sans aplats saturés).
- **Zone 3 — Actions Rapides Compactes (`HomeActions`, `grid-cols-4`) :**
  - Rangée horizontale de 4 icônes tactiles Lucide React avec feedback `useLinkStatus` : **Entrée** (`/entrant`), **Sortie** (`/sortant`), **Virement** (ouverture directe de `TransferModal` sans rechargement) et **Récurrents** (`/recurrences`, pastille ambre si échéance proche).
- **Zone 4 — Slot Contextuel Unique (`HomeContextualSlot`) :**
  - **Priorité haute (Échéance échue ou proche `J <= 7`) :** Carte compacte ambre avec libellé temporel (`En retard`, `Échéance aujourd'hui`, `Échéance demain`, `Dans N jours`), validation 1 clic (`processRecurringRuleAction`), action `Ignorer ce mois` et pagination/swipe `1/N`.
  - **Priorité secondaire (Aucune échéance urgente) :** Conseil financier prioritaire avec bouton de fermeture discret (`X`) mémorisé pour la session.
- **Zone 5 — Dernières Opérations Compactes (`RecentTransactionsList`) :**
  - Affiche les **3 dernières transactions** dans un conteneur unifié à séparateurs fins (`TransactionListItem` variante `compact`, tout en préservant la variante `card` dans `/historique`), respectant le mode confidentialité et la neutralité des virements internes (`TRANSFER`), avec ouverture de `TransactionDetailsModal` au tap.

### 4.3 Bilan & Conseils Financiers (Moteur d'Insights & Carrousel)

- Situé sur la page d'accueil juste après les boutons d'actions rapides.
- **Interface épurée (v2.7.1) :** Suppression du titre textuel redondant "Bilan & Conseils Financiers" ; l'icône néobrutaliste en bloc jaune est positionnée élégamment sur le flanc gauche et le carrousel interactif occupe tout l'espace utile.
- **Tri déterministe par sévérité :** Les conseils sont ordonnés par niveau de priorité décroissant (`danger` > `warning` > `info` > `success`) afin que les alertes budgétaires critiques et risques de déficit soient immédiatement présentés.
- **Carrousel interactif néobrutaliste (`InsightsCarousel`) :**
  - Affichage épuré d'une alerte à la fois avec hauteur calibrée anti-décalage de mise en page.
  - Défilement automatique toutes les 6 secondes avec mise en pause au survol de la souris et au focus clavier.
  - Boutons de navigation précédent / suivant et pastilles de pagination interactives.
  - Compteur textuel dynamique (ex: `2 / 5`).
  - Navigation gestuelle tactile (swipe mobile gauche / droite).
  - Contrôle clavier direct (flèches directionnelles gauche et droite).
  - Respect strict de l'accessibilité `prefers-reduced-motion` (désactivation de l'autoplay et transitions instantanées).
  - Mode carte unique transparente si un seul insight est produit (aucun contrôle superflu).
- **Analyse algorithmique instantanée dans [`lib/insights.ts`](file:///c:/Users/Albetarus/3D%20Objects/expense-tracker/my-app/lib/insights.ts) :**
  - **Taux d'épargne :** Évalué avec le seuil standard de 15 %. Taux $\ge 15\%$ : statut `success` (excellent). Taux entre 0 % et 15 % : statut `warning` (épargne fragile). Taux $< 0\%$ : statut `danger` (déficit mensuel).
  - **Surconsommation budgétaire :** Détection cumulative exhaustive. Liste tous les budgets dépassés ($\ge 100\%$, statut `danger`) et tous les budgets sous tension ($75\%-100\%$, statut `warning`).
  - **Hausse atypique de dépenses :** Détecte toutes les catégories affichant une hausse de plus de **20 %** et d'au moins **5 000 FCFA** par rapport au mois précédent, triées par montant de surcoût décroissant.
  - **Conseils personnalisés :** Recommandation systématique de renforcement d'épargne si le taux est inférieur au seuil de 15 %.

### 4.4 Hub de Gestion & Modules (`/gestion`) (v2.12.0)

Accessible directement depuis la barre de navigation inférieure (`BottomNav`). Le hub centralise les 4 modules avancés sous forme de centre de contrôle vivant doté de **Smart Badges** temps réel calculés côté serveur :

1. **Budgets & Plafonds** : Affichage direct du nombre de budgets actifs, pourcentage consommé et alerte rouge en cas de dépassement.
2. **Règles Récurrentes** : Décompte des charges fixes programmées et nombre d'échéances dues sur le mois en cours.
3. **Portefeuilles & Virements** : Synthèse instantanée du nombre de comptes et du patrimoine global net.
4. **Dettes & Créances** : Suivi des dossiers en cours et de la position financière nette (+/-).

- **Navigation & Continuité de flux :** Les 4 sous-pages de gestion (`/budgets`, `/recurrences`, `/portefeuilles`, `/dettes`) disposent de boutons retour contextuels vers `/gestion` garantissant une navigation cohérente.
- **Barre de Navigation 4 Onglets (`BottomNav`) :** Disposition mobile ergonomique équilibrée en 4 piliers majeurs : **Accueil**, **Historique**, **Gestion** et **Profil**.

### 4.5 Budgets Mensuels & Gestion des Catégories (`/budgets`) (v2.16.0)

- **Reconduction mensuelle en 1 clic (`copyPreviousMonthBudgetsAction`) :** Bouton d'action directe dans l'état vide permettant de reconduire instantanément les plafonds du dernier mois configuré tout en excluant les catégories archivées.
- **Alignement strict `/budgets` et `/gestion` (`computeMonthlyBudgetSummary`) :** Seules les dépenses appartenant aux catégories budgétées du mois entrent dans le calcul du taux global d'exécution budgétaire, avec rapprochement par `categoryId` en priorité et repli insensible à la casse.
- **Verrouillage de la catégorie en édition (`BudgetModal`) :** Synchronisation réactive du formulaire à l'ouverture et verrouillage de la catégorie lors de la modification d'un plafond existant pour prévenir tout doublon involontaire.

- **Budgets mensuels par catégorie :** Définition d'un montant plafond pour un mois donné (ex: _Alimentation : 60 000 FCFA pour 2026-10_).
- **Jauge visuelle dynamique tricolore :**
  - **Vert :** Moins de 75 % consommé.
  - **Orange :** Entre 75 % et 99 % consommé (Attention).
  - **Rouge :** 100 % ou plus (Dépassement de budget).
- **Gestionnaire de Catégories Personnalisées (`CategoryManagerModal`) :**
  - Bouton dédié **"Catégories"** sur la vue `/budgets`.
  - Liste filtrable par type (`Toutes`, `Dépenses`, `Revenus`, `Mixtes / Both`).
  - **Unicité stricte des couleurs (v2.7.0) :** Contrôle côté serveur (`upsertCategoryAction`) et neutralisation visuelle côté client des teintes déjà attribuées à d'autres catégories, tant à la création qu'à l'édition.
  - Palette néobrutaliste contrôlée de 20 couleurs contrastées ou saisie d'un code hexadécimal libre.
  - Calcul dynamique de luminance W3C pour assurer un contraste de texte optimal (`#111827` sur fond clair, `#FFFFFF` sur fond sombre).
  - Prévisualisation dynamique du badge avant enregistrement.
  - Protection contre la suppression accidentelle si la catégorie est référencée par des transactions, budgets ou règles récurrentes (recommandation d'archivage).
  - Propagation transactionnelle atomique des renommages pour préserver la rétrocompatibilité expand/contract.
- Navigation mois par mois pour comparer sa consommation dans le temps.

### 4.6 Règles Récurrentes & Charges Fixes (`/recurrences`) (v2.6.0 / v2.15.1)

- Programmation des flux mensuels prévisibles : loyer, salaire, abonnements internet, tontine...
- Configuration : montant (`Prisma.Decimal`), catégorie compatible (`INCOME` / `EXPENSE` / `BOTH`), portefeuille actif (pré-sélection du compte principal par défaut), jour du mois (1 à 31), fréquence mensuelle (`MONTHLY`).
- **Création, Édition et Validation Idempotente (v2.15.1) :**
  - Modification complète d'une règle existante via `updateRecurringRuleAction` et `RecurringModal`.
  - Verrou d'idempotence mensuelle (`lastProcessedMonth`) et contrôle d'intégrité du portefeuille cible (blocage explicite si le compte associé a été archivé ou supprimé) exécutés dans une transaction atomique `prisma.$transaction`.
- **Rappels par e-mail automatiques via Gmail SMTP (v2.6.0 / v2.15.1) :**
  - Notifications proactives envoyées à **J-7**, **J-3** et le jour même de l'échéance (**J0**).
  - Déduplication absolue via contrainte unique `(rule_id, due_date, offset_days)` dans la table `recurring_reminder_logs` et plafond de 3 tentatives (`MAX_REMINDER_ATTEMPTS = 3`).
  - Gabarit HTML/Texte néobrutaliste sécurisé avec échappement anti-injection (`escapeHtml`) et normalisation de l'en-tête `From` (`resolveSenderAddress`).
  - En production : **Gmail SMTP (`smtp.gmail.com`, port `465`, SSL/TLS implicite)** authentifié par mot de passe d'application Google de 16 caractères. En local : Mailpit (`127.0.0.1:54325`) ou Gmail SMTP.
  - Déclenchement quotidien à `08:00 UTC` via Vercel Cron (`vercel.json`) sur `/api/cron/reminders` protégé par `CRON_SECRET`, évalué explicitement sur le fuseau horaire métier `Africa/Abidjan` (`getTodayInTimeZone`).

- Programmation des flux prévisibles : loyer, salaire, abonnements internet, tontine...
- Configuration : montant, catégorie, moyen de paiement, jour du mois (1 à 31), fréquence (mensuelle, hebdo, annuelle).
- **Rappels par e-mail automatiques (v2.6.0) :**
  - Notifications proactives envoyées à **J-7**, **J-3** et le jour même de l'échéance (**J0**).
  - Déduplication absolue via contrainte unique `(rule_id, due_date, offset_days)` dans la table `recurring_reminder_logs`.
  - Commutateur d'activation/désactivation individuel (`remindersEnabled`) disponible par règle récurrente dans le modal d'édition.
  - Déclenchement automatique planifié quotidiennement à 08:00 UTC via Vercel Cron (`vercel.json`) et endpoint sécurisé `/api/cron/reminders`.
  - En local : réception instantanée sur le serveur SMTP Mailpit (port `54325`). En production : relais SMTP standard avec TLS.
- **Résolution calendaire stricte (`Africa/Abidjan`) :** Les échéances prévues les 29, 30 ou 31 du mois sont automatiquement bornées au dernier jour effectif du mois (28 ou 29 février, 30 avril/juin/septembre/novembre), calculées à midi UTC pour neutraliser tout aléa de fuseau horaire.
- **Libellés contextuels :** Le jour 31 affiche lisiblement "Dernier jour du mois (ex: 28, 30 ou 31)".
- Statut actif / en pause en un clic.
- **Sécurisation des suppressions :** Boîte de dialogue néobrutaliste accessible `ConfirmDialog` pour toute suppression de règle récurrente.
- Calcul prévisionnel mensuel automatique (dépenses fixes prévues vs rentrées prévues).

### 4.7 Portefeuilles & Virements Internes (`/portefeuilles`)

- Différencie où se trouve réellement l'argent :
  - **Espèces** (Cash liquide)
  - **Mobile Money** (Wave, Orange Money)
  - **Compte bancaire**
  - **Épargne**
- **Solde Actuel Déclaré à T0 (v2.8.0) :**
  - **Repère initial sans perte d'historique :** Permet à l'utilisateur d'ajuster le solde réel actuellement présent sur son compte (`declaredBalance` à l'instant `declaredAt`).
  - **Formule de calcul financière :**
    $$\text{Solde effectif} = \text{Solde déclaré } (T_0) + \sum \text{Mouvements postérieurs à } T_0$$
  - Si aucun solde déclaré n'est renseigné (comportement d'origine), le calcul s'opère sur la base du `initialBalance` et de l'historique complet.
  - **Conservation absolue de l'historique :** Les transactions antérieures à la déclaration restent intégralement consultables dans l'historique, les statistiques et les graphiques de flux sans altérer le solde physique constaté.
  - **Repère temporel sur les cartes :** Badge indiquant la date du dernier ajustement (`Ajusté le DD MMM`).
- **Règle d'or du patrimoine total (v2.7.1, ADR-02 / Q10) :**
  - Le patrimoine total correspond fidèlement à la somme de tous les comptes, **archivés inclus**.
  - Si des comptes archivés disposent d'un solde non nul, une mention explicite le précise automatiquement (`dont X FCFA sur des comptes archivés`).
  - La valeur affichée est immuable et ne varie plus selon le filtre d'affichage des comptes archivés.
- **Virements Internes & Frais de Virement (v2.10.0, ADR-04 / D9) :**
  - Déplacement d'argent entre deux comptes (ex: Retrait Banque vers Wave ou Wave vers Espèces).
  - **Stricte Neutralité Comptable du Transfert :** Le type `TRANSFER` met à jour les soldes des portefeuilles concernés sans impacter les revenus ni les dépenses globales.
  - **Frais de Virement Optionnels :** Saisie en montant fixe (FCFA) ou en pourcentage (%), avec arrondi au FCFA supérieur et prévisualisation instantanée.
  - **Règle financière (Q11) :** Le montant saisi est le montant reçu/crédité sur le compte cible ; les frais sont débités en sus du compte source.
  - **Imputation Comptable :** Les frais sont automatiquement enregistrés sous forme d'une dépense (`EXPENSE`) rattachée (`linkedTransferId`) dans la catégorie système *"Frais de transfert"* (`systemKey = 'TRANSFER_FEE'`).
  - **Protection des opérations :** Les frais ne peuvent être modifiés ou supprimés isolément (message d'information invitant à modifier/supprimer le virement parent) et sont supprimés en cascade avec le virement.
  - **Auto-sélection contextuelle du compte source (v2.7.0) :** Cliquer sur *"Faire un virement depuis ce compte"* ouvre `TransferModal` avec ce compte immédiatement sélectionné en émetteur et un compte récepteur distinct pré-choisi automatiquement.
- **Suppression Réversible et Restauration des Portefeuilles (v2.10.0, ADR-05 / D10 / C7) :**
  - **Soft-Delete (`deletedAt`) :** La suppression d'un portefeuille ne détruit aucune transaction existante. L'historique et les libellés sont intégralement préservés.
  - **Exclusion du Patrimoine :** Les comptes supprimés sont immédiatement exclus du calcul du patrimoine net, des listes actives et des sélecteurs de saisie.
  - **Règles Récurrentes :** Les règles récurrentes actives rattachées au compte supprimé sont automatiquement mises en pause (`isActive = false`).
  - **Protection du Compte Principal :** Interdiction stricte de supprimer le compte par défaut (l'utilisateur doit d'abord désigner un autre compte principal).
  - **Modale d'Impact Chiffré :** `ConfirmDialog` affiche le nombre d'opérations préservées dans l'historique, le solde exclu et le nombre de règles récurrentes mises en pause.
  - **Détection et Restauration Automatique :** Recréer un compte portant le même nom détecte le compte supprimé et propose sa restauration immédiate avec réassignation de toutes ses transactions d'origine.
- **Ergonomie & Validation (v2.7.0 / v2.7.1 / v2.8.0 / v2.10.0 / v2.10.1 / v2.10.2) :**
  - **Concision Visuelle & InfoTooltip Accessible (v2.10.2) :** Directives prioritaires mises à jour pour éliminer la surcharge cognitive et les pavés de texte verbeux. Intégration d'un composant néobrutaliste accessible d'infobulle contextuelle `InfoTooltip` (`components/ui/InfoTooltip.tsx`), opérant au survol sur desktop et au tap sur mobile, avec fermeture au clic extérieur et touche Échap (`role="tooltip"`).
  - **Refonte UI/UX des Cartes de Portefeuilles (`WalletCard`) (v2.10.2) :** Épuration visuelle complète : solde disponible mis en avant avec typographie percutante, jauge compacte de part du patrimoine, déport des informations techniques de référence ($B_0$ et $T_0$) dans une infobulle dédiée, synthèse Entrées/Sorties sous forme de capsules compactes, et barre d'actions rapides fluide (virement, édition, archivage, suppression).
  - **Réconciliation du Solde de Référence & Trésorerie Globale (v2.10.1) :** Calcul rigoureux des portefeuilles selon la logique du jalon de référence ($B(t) = B_0 + \sum_{T_0 < d_i \le t} \Delta_i$). Tout compte sans déclaration explicite conserve son équation historique intégrale ($B(t) = \text{initialBalance} + \sum \Delta_i$). Le Solde Total Disponible sur l'Accueil réconcilie l'ensemble des portefeuilles et intègre les opérations sans compte rattaché (`unassignedBalance`) pour garantir une exactitude mathématique absolue.
  - **Solde Total Disponible sur l'Accueil (v2.8.0) :** L'écran d'accueil affiche le solde total disponible synchronisé avec les portefeuilles et met en valeur le flux net de la période sélectionnée (entrées, sorties, épargne nette).
  - **Portail de modales (`createPortal`) (v2.7.1) :** Rendu direct de `ConfirmDialog` et `Modal` à la racine de `document.body`, empêchant tout affadissement de backdrop causé par l'opacité des conteneurs parents (comme les comptes archivés `opacity-80`).
  - Éradication intégrale des pop-ups `alert()` / `confirm()` du navigateur sur l'ensemble de l'application au profit de boîtes de dialogue néobrutalistes `ConfirmDialog`.
  - Pré-remplissage complet garanti de `WalletModal` en modification (`name`, `type`, `balanceInput`, `color`, `isDefault`).
  - Unicité de la couleur des portefeuilles par utilisateur avec pastilles indisponibles marquées dans la palette.

### 4.8 Dettes & Créances (`/dettes`) (v2.16.0)

- **Pont comptable optionnel et atomique avec les Portefeuilles (`Wallet` & `Transaction`) :** Possibilité de débiter ou créditer un portefeuille actif lors de la création d'un prêt (`EXPENSE`) ou d'un emprunt (`INCOME`), ainsi que lors d'un remboursement reçu (`INCOME`) ou payé (`EXPENSE`) au sein d'une transaction atomique `prisma.$transaction`.
- **Historique complet des versements (`DebtRepayment`) :** Journalisation horodatée de chaque remboursement partiel ou total avec accordéon pliable sur chaque `DebtCard` affichant le montant, la date, le compte impacté et la note.
- **Édition de dossier (`updateDebtAction`) & Garde-fous (`DebtRepaymentSchema`) :** Modification complète d'un dossier avec recalcul automatique du reste dû et du statut, interdiction des remboursements excédant le reste dû ou ciblant un dossier déjà soldé, et badge visuel « En retard » (`AlertTriangle`) lorsque l'échéance est dépassée.

- **Argent prêté (LENT) :** Créances à récupérer auprès d'autrui.
- **Argent emprunté (BORROWED) :** Dettes à rembourser.
- Statuts : `PENDING` (En attente), `PARTIAL` (Partiellement remboursé), `SETTLED` (Soldé).
- Enregistrement de remboursements partiels successifs avec déduction automatique du reste dû.
- **Sécurisation des suppressions :** Boîte de dialogue néobrutaliste `ConfirmDialog` pour toute suppression de dossier de dette ou créance.

### 4.9 Historique, Graphiques & Import CSV (`/historique`)

- **Matrice d'affichage contextuelle intelligente (`getHistoryVisibility`) :**
  - **Type Entrées :** Masque automatiquement le résumé financier global pour focaliser sur le total des encaissements, adapte le libellé des portefeuilles en *"Moyen de réception"*, et présente la répartition et le classement des sources de revenus (`CategoryChart` et `CategoryRanking`).
  - **Type Dépenses :** Conserve le résumé financier complet et adapte le libellé en *"Moyen de paiement"*.
  - **Filtrage par Catégorie spécifique :** Masque automatiquement l'onglet Graphiques et la section de répartition par catégorie dans le comparatif (devenue redondante avec le filtre actif).
  - **Période Personnalisée :** Désactive le comparatif d'évolution temporelle (non représentatif sur dates libres).
  - **Redirection dynamique d'onglet :** Si un changement de filtre rend l'onglet actif masqué, l'interface bascule instantanément et sans heurts sur l'onglet *Opérations*.
- **Filtres dépendants & URL Source de Vérité :**
  - Sélecteur de catégorie inactif avec indication visuelle *"Choisissez d'abord un type"* tant que le type n'est pas sélectionné (`INCOME` ou `EXPENSE`).
  - Synchronisation bidirectionnelle continue dans l'URL (`?period=...&type=...&category=...&payment=...&tab=...`) via `window.history.replaceState` sans rechargement de page.
- **Liste des Opérations Cliquables & Modale de Détail (v2.9.0) :**
  - Items d'opérations épurés `TransactionListItem` : bouton accessible avec icône contextuelle, pastille de catégorie, horodatage et montant.
  - Modale de détail `TransactionDetailsModal` : présente l'opération complète (catégorie et statut d'archivage, portefeuille et moyen de paiement, compte source et cible pour les virements, date longue en français, commentaire multiligne sans troncature et dates de création/modification).
  - Actions intégrées : modification directe (`EditTransactionModal`) ou suppression irréversible sécurisée (`ConfirmDialog`).
- **Pagination Serveur par Curseur :**
  - Requêtes indexées ultra-performantes (`idx_transactions_user_date_id`) sur `[user_id, date DESC, id DESC]`.
  - Bouton néobrutaliste *"Charger plus"* avec indicateur d'avancement et conservation de la position de scroll.
- **Statistiques & Agrégations Serveur :**
  - Calcul instantané des totaux et des comparatifs N vs N-1 via des requêtes `groupBy` Prisma optimisées.
- **Export & Impression PDF :**
  - Prise en compte immédiate des filtres actifs (période, type, catégorie, portefeuille, dates personnalisées) sur `/api/export/pdf`.


### 4.11 Motion Design Néobrutaliste, Fluidité Cinétique & Performance (v2.17.0)

- **Fondations mécaniques (« Snappy & Mechanical ») :**
  - Transitions physiques percutantes basées sur la courbe mécanique `cubic-bezier(0.2, 0, 0, 1)` avec une durée standard de 150ms pour toutes les interactions clés.
  - Comportement des boutons « Press-to-Floor » (`active:translate-x-[2px] active:translate-y-[2px]`) couplé à une micro-haptique physique tactile (6ms sur les terminaux compatibles).
  - Élimination intégrale et définitive de l'ensemble des classes `backdrop-blur-*` pour préserver un framerate inaltéré de 60 FPS constants sur terminaux mobiles, avec bordures opaques nettes.
  - Accessibilité et navigation clavier renforcée via `:focus-visible` à anneau bleu électrique néobrutaliste (`#2563EB`) et respect strict du garde global `@media (prefers-reduced-motion: reduce)`.

- **Composants d'affichage cinétique :**
  - **`OdometerCounter.tsx`** : Défilement fluide de l'ancienne vers la nouvelle valeur avec zéro Cumulative Layout Shift (CLS) grâce à l'alignement mécanique strict `.tabular-nums`. Intégré sur le Solde Total Disponible, les Entrées, les Sorties et le Flux Net.
  - **`SegmentedGauge.tsx`** : Jauge à 10 segments néobrutalistes distincts avec allumage progressif échelonné et seuils de statut explicites (<75% couleur personnalisée, 75-99% alerte jaune `#F59E0B`, >=100% dépassement rouge `#DC2626`).
  - **Animation d'urgence `.brutal-wiggle-stepped`** : Impulsion angulaire mécanique et discrète attirant l'attention sur les statuts critiques (budgets dépassés, dettes en retard).

- **Performance de navigation & Zéro cascade SSR :**
  - **Indicateur instantané de navigation (`NavPendingIndicator.tsx`)** : Barre mécanique jaune d'or (`#FFE600`) signalant immédiatement au visiteur la prise en compte de son interaction.
  - **Accusé de réception `useLinkStatus`** : Intégration dans la barre de navigation inférieure (`BottomNav`) et les actions rapides (`HomeActions`) pour un état pressé instantané.
  - **10 Squelettes Néobrutalistes (`loading.tsx`)** : Rendu structurel immédiat via Suspense sur l'ensemble des sous-pages (`/app`, `/historique`, `/gestion`, `/budgets`, `/portefeuilles`, `/dettes`, `/recurrences`, `/entrant`, `/sortant`, `/parametres`).
  - **Élimination des cascades client** : Préchargement parallèle côté serveur (`Promise.all`) sur les pages `/budgets`, `/portefeuilles`, `/dettes` et `/recurrences`, éliminant le waterfall d'attente client.

### 4.10 Paramètres, Thèmes & Sécurité (`/parametres`)

Accessible depuis l'onglet **Compte** :

1. **Identité de session :** Affiche l'email, la date d'inscription et le nombre total d'opérations.
2. **Changement de mot de passe :**
   - Vérifie obligatoirement l'ancien mot de passe via Supabase avant toute mise à jour.
   - Valide le nouveau mot de passe avec Zod.
3. **Apparence & Thème :**
   - 3 boutons néobrutalistes pour basculer entre **Clair**, **Sombre** ou **Système**.
   - Persistance dans `localStorage` et synchronisation immédiate sur le DOM via `lib/theme.ts`.
4. **Sauvegarde de Souveraineté :**
   - Export **JSON complet** (données brutes restaurables).
   - Export **CSV / Excel** avec séparateurs compatibles tableur.
   - Export **PDF A4 Imprimable** haute fidélité pour archivage papier.
5. **Session & Déconnexion :** Bouton de déconnexion sécurisé avec boîte de confirmation.
6. **Zone de Danger (Suppression RGPD) :**
   - Purge intégrale et irréversible de l'ensemble des données (transactions, budgets, récurrences, portefeuilles, dettes).
   - **Protection renforcée :** Nécessite de saisir obligatoirement la phrase `"Supprimer mon compte"` pour déverrouiller le bouton de confirmation.

---

## 5. Modèle de Données & Schéma Prisma

Le schéma Prisma se trouve dans [`prisma/schema.prisma`](file:///c:/Users/Albetarus/3D%20Objects/expense-tracker/my-app/prisma/schema.prisma) :

```prisma
datasource db {
  provider = "postgresql"
}

generator client {
  provider = "prisma-client-js"
}

enum CategoryKind {
  INCOME
  EXPENSE
  BOTH
}

enum TransactionType {
  INCOME
  EXPENSE
  TRANSFER
}

enum WalletType {
  CASH
  MOBILE_MONEY
  BANK
  SAVINGS
}

enum RecurrenceFrequency {
  MONTHLY
  WEEKLY
  YEARLY
}

enum DebtType {
  LENT
  BORROWED
}

enum DebtStatus {
  PENDING
  PARTIAL
  SETTLED
}

model Category {
  id         String       @id @default(uuid())
  userId     String       @map("user_id")
  name       String
  kind       CategoryKind
  color      String
  isArchived Boolean      @default(false) @map("is_archived")
  createdAt  DateTime     @default(now()) @map("created_at")
  updatedAt  DateTime     @updatedAt @map("updated_at")

  transactions   Transaction[]
  budgets        Budget[]
  recurringRules RecurringRule[]

  @@unique([userId, name])
  @@index([userId, kind])
  @@index([userId])
  @@map("categories")
}

model Transaction {
  id             String          @id @default(uuid())
  type           TransactionType
  amount         Decimal         @db.Decimal(12, 2)
  category       String
  payment        String
  note           String?
  date           DateTime        @default(now())

  // Catégorie reliée (patron Expand/Contract)
  categoryId     String?         @map("category_id")
  categoryRel    Category?       @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  userId         String?         @map("user_id")
  walletId       String?         @map("wallet_id")
  wallet         Wallet?         @relation("SourceWallet", fields: [walletId], references: [id], onDelete: SetNull)
  targetWalletId String?         @map("target_wallet_id")
  targetWallet   Wallet?         @relation("TargetWallet", fields: [targetWalletId], references: [id], onDelete: SetNull)
  createdAt      DateTime        @default(now()) @map("created_at")
  updatedAt      DateTime        @updatedAt @map("updated_at")

  @@map("transactions")
}

model Wallet {
  id             String          @id @default(uuid())
  userId         String          @map("user_id")
  name           String
  type           WalletType
  initialBalance Decimal         @default(0) @map("initial_balance") @db.Decimal(12, 2)
  color          String          @default("#2563EB")
  isDefault      Boolean         @default(false) @map("is_default")
  createdAt      DateTime        @default(now()) @map("created_at")
  updatedAt      DateTime        @updatedAt @map("updated_at")
  transactionsSource Transaction[] @relation("SourceWallet")
  transactionsTarget Transaction[] @relation("TargetWallet")

  @@map("wallets")
}

model Budget {
  id         String    @id @default(uuid())
  userId     String    @map("user_id")
  category   String
  categoryId String?   @map("category_id")
  categoryRel Category? @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  amount     Decimal   @db.Decimal(12, 2)
  month      String    // Format "YYYY-MM"
  createdAt  DateTime  @default(now()) @map("created_at")
  updatedAt  DateTime  @updatedAt @map("updated_at")

  @@unique([userId, category, month])
  @@map("budgets")
}

model RecurringRule {
  id                 String              @id @default(uuid())
  userId             String              @map("user_id")
  type               TransactionType
  amount             Decimal             @db.Decimal(12, 2)
  category           String
  categoryId         String?             @map("category_id")
  categoryRel        Category?           @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  payment            String
  dayOfMonth         Int                 @map("day_of_month")
  frequency          RecurrenceFrequency @default(MONTHLY)
  note               String?
  isActive           Boolean             @default(true) @map("is_active")
  lastProcessedMonth String?             @map("last_processed_month")
  createdAt          DateTime            @default(now()) @map("created_at")
  updatedAt          DateTime            @updatedAt @map("updated_at")

  @@map("recurring_rules")
}

model Debt {
  id              String      @id @default(uuid())
  userId          String      @map("user_id")
  personName      String      @map("person_name")
  type            DebtType
  initialAmount   Decimal     @map("initial_amount") @db.Decimal(12, 2)
  remainingAmount Decimal     @map("remaining_amount") @db.Decimal(12, 2)
  dueDate         DateTime?   @map("due_date")
  status          DebtStatus  @default(PENDING)
  note            String?
  createdAt       DateTime    @default(now()) @map("created_at")
  updatedAt       DateTime    @updatedAt @map("updated_at")

  @@map("debts")
}
```

---

## 6. Guide de Démarrage & Déploiement

### Variables d'Environnement (`.env.local`)

Créez ou modifiez le fichier `.env.local` à la racine de `my-app` :

```env
# Supabase Authentication & API
NEXT_PUBLIC_SUPABASE_URL="https://votre-projet.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_votre_cle"

# PostgreSQL Database (Session Pooler port 5432)
DATABASE_URL="postgresql://postgres.votre-projet:votre_mot_de_passe@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?schema=public"
DIRECT_URL="postgresql://postgres.votre-projet:votre_mot_de_passe@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?schema=public"

# Sécurité des Sessions (Secret HMAC-SHA256, jamais préfixé par NEXT_PUBLIC_)
SESSION_COOKIE_SECRET="votre_secret_aleatoire_de_32_caracteres_minimum!"

# Rappels E-mail des Charges Récurrentes (Gmail SMTP & Vercel Cron)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="465"
SMTP_USER="votre.adresse@gmail.com"
SMTP_PASS="votre_mot_de_passe_application_16_caracteres"
SMTP_FROM="Gest Tracker <votre.adresse@gmail.com>"
CRON_SECRET="votre_secret_cron_production"
```

### Commandes Utiles

```bash
# 1. Installer les dépendances
pnpm install

# 2. Lancer le serveur de développement
pnpm dev

# 3. Synchroniser la base de données avec Prisma
pnpm prisma db push

# 4. Exécuter l'ensemble des tests automatisés
pnpm test

# 5. Vérifier la conformité TypeScript
pnpm tsc --noEmit

# 6. Compiler pour la production
pnpm build
```

### Synchronisation Base de Données (Local vs Prod)

Pour appliquer le schéma sur une base Supabase distante (Production) :

- **Option A (Automatisée avec Prisma) :**
  ```powershell
  $env:DATABASE_URL="postgresql://postgres.[REF]:[PASS]@aws-0-[REGION].pooler.supabase.com:5432/postgres?schema=public"
  pnpm prisma db push
  ```
- **Option B (Éditeur SQL Supabase) :**
  Copiez le script idempotent [`prisma/migration_v2.sql`](file:///c:/Users/Albetarus/3D%20Objects/expense-tracker/my-app/prisma/migration_v2.sql) et exécutez-le dans le **SQL Editor** de Supabase Cloud.

### Sécurité des Données & Row Level Security (RLS)

Toutes les tables de l'application contenant des données utilisateur sont protégées par le mécanisme natif **Row Level Security (RLS)** de PostgreSQL sous Supabase :

- `public.transactions`
- `public.wallets`
- `public.budgets`
- `public.recurring_rules`
- `public.debts`

#### Politiques de sécurité actives :

- **Utilisateurs authentifiés (`authenticated`) :** Accès restreint strictement aux lignes où `(select auth.uid())::text = user_id` (opérations SELECT, INSERT, UPDATE, DELETE).
- **Accès public anonyme (`anon`) :** Tout accès est rejeté par défaut (politique zero-trust).
- **Accès serveur applicatif :** Les Server Actions Next.js opérant via Prisma utilisent le rôle administrateur de connexion directe PostgreSQL (qui contourne le RLS pour exécuter les opérations transactionnelles serveur sécurisées), tout en vérifiant systématiquement l'identité utilisateur côté serveur (`getAuthenticatedUser()`).

#### Migration RLS versionnée :

La migration [`supabase/migrations/20261012171259_enable_rls.sql`](file:///c:/Users/Albetarus/3D%20Objects/expense-tracker/my-app/supabase/migrations/20261012171259_enable_rls.sql) applique l'activation de RLS et l'ensemble des 20 politiques de sécurité (4 par table).

Pour appliquer les migrations en local :

```bash
pnpm supabase migration up --local
```

Pour déployer les migrations sur l'instance Supabase distante :

```bash
pnpm supabase db push
```

---

## 7. Tests Automatisés & Qualité de Code

L'application intègre une suite de **226 tests unitaires** couvrant l'ensemble des règles métier critiques :

- **`tests/v2140-public-demo-access.test.ts` :** Autorisation des routes publiques middleware, conformité du jeu de données de démo FCFA, isolation du layout `AppShell`, activation express 1 clic, manifeste PWA et zéro emoji.
- **`tests/v2130-home-transfer.test.ts` :** Trilogie financière sur l'accueil (`Entrant`, `Sortant`, `Virement interne`), réconciliation réactive en modal et concision visuelle.
- **`tests/v2120-navigation-gestion.test.ts` :** Barre de navigation inférieure à 4 onglets, métriques temps réel du hub `/gestion` et continuité de navigation.
- **`tests/v2110-onboarding-welcome.test.ts` :** Stepper d'onboarding premier login, validation des portefeuilles et catégories.
- **`tests/recurring-reminders.test.ts` :** Moteur de calcul des rappels d'échéances à J-7, J-3 et J0, déduplication stricte des e-mails, clamp calendaire et gestion des exclusions.
- **`tests/auth-recovery.test.ts` :** Validation du schéma de mot de passe complexe, scoring de robustesse, et flux de récupération à 3 étapes.
- **`tests/history.test.ts` :** Matrice de visibilité contextuelle, pagination par curseur déterministe, et synchronisation des filtres.
- **`tests/validations.test.ts` :** Validation Zod des transactions, inscriptions, connexions et règles récurrentes.
- **`tests/recurring.test.ts` :** Échéances récurrentes, résolution calendaire de fin de mois (bissextile 2028, non-bissextile 2027) et libellés.
- **`tests/categories.test.ts` :** Gestion des catégories dynamiques, calcul du contraste W3C, unicité et archivage.
- **`tests/wallets.test.ts` :** Portefeuilles en tant que source de paiement unique, archivage sécurisé et soldes multi-comptes.
- **`tests/transfers.test.ts` :** Garantie de neutralité comptable des virements internes.
- **`tests/budgets.test.ts` :** Calcul des jauges de consommation, alertes de seuils et pourcentages.
- **`tests/insights.test.ts` :** Détection de hausses anormales multiples, seuil d'épargne 15 %, alertes de budget cumulatives et tri déterministe par sévérité.
- **`tests/debts.test.ts` :** Gestion des soldes de dettes et remboursements échelonnés.
- **`tests/csv-import.test.ts` :** Parsing de fichiers bancaires et détection de doublons.
- **`tests/v2140-multi-agents-system.test.ts` :** Intégrité du système multi-agents, référentiels partagés et conformité stricte zéro emoji.
- **`tests/v2150-session-policy.test.ts` :** Évaluation des politiques de session (15 min inactivité, 30 jours persistance) et intégrité cryptographique HMAC-SHA256.

Pour exécuter les tests et le linter :

```bash
pnpm test
pnpm lint
```

_Résultat garanti : 236 tests passés à 100 %, 0 échec, 0 avertissement ESLint._

---

## 8. Écosystème d'Agents & Auditeur UX / Logique Métier

Le développement et la maintenance de **Gest Tracker** s'appuient sur un collège d'agents spécialisés coordonnés par l'Architecte (`.agent/agents/`) :

- **Lead Software Architect (`architecte.md`) :** Garant de l'architecture, du respect de la roadmap et de la gouvernance de livraison.
- **Senior Frontend (`frontend.md`) :** Composants UI néobrutalistes et ergonomie mobile (< 5s).
- **Senior Backend (`backend.md`) :** Server Actions, validations Zod et calculs financiers.
- **Database Administrator (`database.md`) :** Schéma Prisma, migrations versionnées et isolation des données.
- **Lead Application Security (`security.md`) :** Authentification Supabase Auth, middleware SSR et politiques RLS.
- **UX & Logic Auditor (`ux-logic-auditor.md`) :** Audit holistique des parcours réels, cohérence cross-pages, étanchéité de la logique financière, accessibilité et validation ciblée après correctifs.
- **QA Lead (`qa.md`) :** Suites de tests automatisés (232 tests unitaires), typage strict et validation de la Definition of Done.

### 8.1 Rôle et Compétences de UX_LOGIC_AUDITOR

L'agent `UX_LOGIC_AUDITOR` est conçu pour répondre à la question directrice :  
> *« Un utilisateur qui découvre Gest Tracker peut-il comprendre chaque page, savoir quoi faire, effectuer ses actions sans blocage et comprendre le résultat obtenu ? »*

Il opère selon 6 compétences clés :
1. **User Journey & Flow Analysis :** Parcours complets d'onboarding, création/modification/suppression d'opérations, budgets, portefeuilles et récurrences.
2. **UX Heuristic Evaluation :** Visibilité des états, clarté des libellés, prévention des erreurs (désactivation des CTA pendant la soumission, `ConfirmDialog.tsx` obligatoire sans alertes natives).
3. **Cross-Page & Navigation Audit :** Traçabilité entre le hub `/gestion`, le tableau de bord `/`, l'historique et les formulaires, persistance du contexte et absence de routes orphelines.
4. **Business Logic & Edge Cases :** Neutralité stricte des transferts entre portefeuilles, calculs financiers sans approximations flottantes, résolutions calendaires des fins de mois (29/30/31).
5. **Accessibility & Responsive Audit :** Conformité des contrastes W3C (`getContrastTextColor`), navigation au clavier, focus trap dans les modales, accessibilité tactile à 375px et interdiction des emojis.
6. **Exploratory Testing :** Scénarios aux limites (première connexion sans donnée, montants extrêmes, déconnexions réseau, double-clics).

### 8.2 Modes d'Intervention et Flux de Livraison

- **Mode AUDIT :** Analyse non-destructive produisant un rapport d'audit détaillé avec anomalies classées de P0 (critique) à P3 (mineur).
- **Mode VALIDATION :** Rejeu ciblé des scénarios après correctifs appliqués par l'équipe de développement.
- **Discipline Git :** Développement exclusif sur branche dédiée (`feat/...`, `fix/...`), interdiction absolue de merge vers `main`, push sur la branche de travail et délégation de la Pull Request à l'utilisateur humain.

### 8.3 Outillage Agentique & Automatisation Fermée

Pour garantir un niveau d'excellence et d'autonomie sans faille, le projet intègre :
- **Lifecycle Hook (`.agent/hooks.json`) :** Hook `Stop` interceptant la fin d'intervention pour forcer le passage systématique de `pnpm test` et `next build`. Si une erreur survient, l'agent est automatiquement relancé en auto-guérison.
- **Model Context Protocol (`.agent/mcp_config.json`) :** Serveurs MCP PostgreSQL et Supabase locaux pour donner aux rôles Database et Backend des outils natifs d'interrogation SQL et d'audit RLS.
- **Règles Contextuelles par Domaine :**
  - `components/AGENTS.md` : Règles de néobrutalisme, zéro emoji, accessibilité tactile 375px+ et interdiction d'`alert()`.
  - `actions/AGENTS.md` : Règles pour Server Actions, isolation multi-tenant (`userId`), validation Zod et calculs financiers sans flottants.
- **Référentiels Documentaires Partagés :** `.agent/docs/USER-FLOWS.md`, `.agent/docs/DESIGN-SYSTEM.md` et `.agent/docs/DEFINITION-OF-DONE.md`.
