# OpenIPTV Tri

Version personnalisée pour téléviseurs Samsung Tizen, dérivée de [OpenIPTV 2.3.4](https://github.com/shayanline/OpenIPTV/tree/2.3.4). Le paquet Tizen **2.3.9** utilise l’identifiant `TriQ60C234.OpenIPTV`.

## Utilisation

- **Accueil** — TV en direct, Films et Séries. Appuie sur ↓ pour ouvrir **Image et lecteur**.
- **Lecteur** — Samsung AVPlay ou HTML5 expérimental. La compatibilité dépend du flux. Le format d’image est mémorisé pour tous les contenus.
- **En lecture** — Le bouton **16:9** permet de choisir un format, dont 4:3, 16:9, 1,85:1, 2,35:1 et 2,40:1.
- **Direct avec Xtream** — ↑ et ↓ parcourent les chaînes avec leur programme en cours. → ouvre la grille. Dans la grille, ← et → changent d’horaire, OK lance la chaîne en direct et Retour revient à la liste.
- **Catalogue** — Tri par date d’ajout, filtres de nouveautés et favoris.
- **Sortie** — Rester est sélectionné par défaut. Les flèches changent le choix et OK le confirme.

Les programmes, résumés et images dépendent des données du fournisseur. Les tests de navigation utilisent des chaînes fictives. La version 2.3.9 a été testée sur Mac, sans validation sur téléviseur.

## Compiler sur macOS

Utiliser Node.js 24.22.0, npm et zip. Depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
npm ci
./scripts/tri.sh
```

Le script active l’accueil personnalisé et produit `build/OpenIPTV-Tri-2.3.9.wgt`. Le paquet doit être signé pour le téléviseur cible avant installation. La version du projet de base reste 2.3.4 dans les métadonnées npm. Pour éviter une confusion avec la version d’origine, utiliser le script Tri pour créer le paquet.

## Vérifications locales

Après compilation, avec Chrome installé sur le Mac, le scénario de démonstration produit des captures dans `build/`.

```sh
node scripts/tv/tri239.mjs
npx vitest run tests/confirm.test.tsx tests/guide-ui.test.tsx tests/player.test.ts
```

## Confidentialité et licence

Configurer les accès au fournisseur sur l’appareil. Ne jamais versionner les playlists personnelles, les identifiants, les certificats ou les configurations de signature. Le fichier de démonstration du projet d’origine est public.

[Licence MIT](LICENSE) · [Documentation d’origine](README-upstream.md) · [Notes de version](CHANGELOG.md)
