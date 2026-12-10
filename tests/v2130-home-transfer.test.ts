import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('Version 2.13.0 (évolué en 2.18.0) — Trilogie Financière sur Accueil & Barre d’actions rapides', () => {
  const rootDir = path.resolve(__dirname, '..');

  test('HomeActions : Présence des actions financières rapides (Entrée, Sortie, Virement, Récurrents)', () => {
    const homeActionsPath = path.join(rootDir, 'components', 'home', 'HomeActions.tsx');
    const content = fs.readFileSync(homeActionsPath, 'utf8');

    // 1. Entrée
    assert.match(content, /href=['"]\/entrant['"]/);
    assert.match(content, /Entrée/);

    // 2. Sortie
    assert.match(content, /href=['"]\/sortant['"]/);
    assert.match(content, /Sortie/);

    // 3. Virement Interne (page dédiée /virement depuis v2.19.0)
    assert.match(content, /href=['"]\/virement['"]/);
    assert.match(content, /Virement/);
    assert.match(content, /ArrowRightLeft/);

    // 4. Accès direct Récurrents (ajouté en v2.18.0)
    assert.match(content, /href=['"]\/recurrences['"]/);
    assert.match(content, /Récurrents/);

    // 5. Suppression absolue de l'ancien bouton redondant HISTORIQUE
    assert.equal(
      content.includes('href="/historique"') || content.includes("href='/historique'"),
      false,
      "HomeActions ne doit plus comporter de lien vers /historique (déporté dans la BottomNav)"
    );
  });

  test('HomeActions : Disposition horizontale compacte en 4 colonnes sans texte verbeux', () => {
    const homeActionsPath = path.join(rootDir, 'components', 'home', 'HomeActions.tsx');
    const content = fs.readFileSync(homeActionsPath, 'utf8');

    assert.match(content, /grid-cols-4/);
    assert.equal(
      content.includes('Enregistrer une dépense en quelques secondes'),
      false,
      'Les descriptions verbeuses doivent être supprimées conformément aux règles'
    );
    assert.equal(
      content.includes('Consulter les opérations'),
      false,
      'Les descriptions verbeuses doivent être supprimées'
    );
  });

  test('TransferModal : Gestion pédagogique et sécurisée en cas de moins de 2 portefeuilles', () => {
    const transferModalPath = path.join(rootDir, 'components', 'wallets', 'TransferModal.tsx');
    const content = fs.readFileSync(transferModalPath, 'utf8');

    assert.match(content, /wallets\.length\s*<\s*2/);
    assert.match(content, /href=['"]\/portefeuilles['"]/);
  });

  test('PortefeuillesView : Préservation du bouton de virement contextuel et dans l’en-tête', () => {
    const portefeuillesPath = path.join(rootDir, 'components', 'wallets', 'PortefeuillesView.tsx');
    const content = fs.readFileSync(portefeuillesPath, 'utf8');

    assert.match(content, /ArrowRightLeft/);
    assert.match(content, /handleOpenTransfer/);
  });

  test('Zéro Emoji : Contrôle strict sur tous les fichiers de la trilogie financière', () => {
    const filesToCheck = [
      path.join(rootDir, 'components', 'home', 'HomeActions.tsx'),
      path.join(rootDir, 'app', 'page.tsx'),
      path.join(rootDir, 'components', 'wallets', 'TransferModal.tsx'),
      path.join(rootDir, 'components', 'wallets', 'PortefeuillesView.tsx'),
    ];

    const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

    for (const filePath of filesToCheck) {
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf8');
        const match = content.match(emojiRegex);
        assert.equal(
          match,
          null,
          `Fichier ${path.basename(filePath)} contient un emoji interdit : ${match ? match[0] : ''}`
        );
      }
    }
  });
});
