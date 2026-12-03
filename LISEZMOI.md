# Module des réparations — kit de départ

L'Espace bénévoles du Repair Café des Lilas : la **file d'attente** des trois ateliers (petit électroménager, vêtements et textiles, vélos), écrite en JavaScript. Fiche après fiche, vous la passez en **TypeScript strict**.

## Démarrer

1. Placez ce dossier dans `C:\dev\reparations-ts` et ouvrez-le dans VS Code.
2. Dans le terminal : `npm install`, puis `npm run dev`, et ouvrez l'adresse affichée (`http://localhost:5173`).

## Ce que contient le kit

| Chemin                                                  | Contenu                                                                                                    |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `index.html`, `src/main.js`                             | La page de la file d'attente                                                                               |
| `src/reparations.js`                                    | Les règles et les calculs (numéros, attentes, kilos évités, libellés)                                      |
| `src/api.js`                                            | Les appels à l'API                                                                                         |
| `src/affichage.js`                                      | Les cartes de la file                                                                                      |
| `src/style.css`                                         | La mise en forme (rien à modifier)                                                                         |
| `react.html`, `src/react/`                              | Le point de départ de la fiche 7 (React)                                                                   |
| `serveur/`                                              | L'**API locale** de l'équipe back : **ne pas modifier** (mode d'emploi en tête de `serveur/api-locale.js`) |
| `tests/`                                                | Les **tests fournis** des fiches 2 à 7 : **ne pas modifier**                                               |
| `tsconfig.json`, `eslint.config.js`, `.prettierrc.json` | Les réglages de TypeScript, d'ESLint et de Prettier                                                        |

## Les commandes

| Commande            | Effet                                                                             |
| ------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`       | Lance la page et l'API locale                                                     |
| `npm run typecheck` | Vérifie les types de tout le projet (`tsc --noEmit`)                              |
| `npm run lint`      | Vérifie la qualité du code (ESLint et typescript-eslint)                          |
| `npm test`          | Lance tous les tests fournis ; `npx vitest run tests/f2` lance ceux de la fiche 2 |
| `npm run build`     | Vérifie les types, puis construit la version finale dans `dist/`                  |
| `npm run format`    | Met le code en forme (Prettier)                                                   |

Au départ, `npm test` échoue : c'est normal, les tests vérifient le travail des fiches 2 à 7.

## L'API locale

Elle répond sur `/api`, à la même adresse que la page, quand `npm run dev` est lancé. L'heure de l'atelier est figée : samedi 7 novembre 2026, 15 h 40. Pour simuler une panne, ouvrez dans un autre onglet `/api/__simulation?panne=500` ou `/api/__simulation?panne=reseau`, puis `/api/__simulation?panne=aucune` ; `/api/__simulation?reinitialiser=1` remet les objets à l'état de départ.

## À rendre

À la fin de la fiche 7 : l'adresse de votre dépôt GitHub public `reparations-ts`, avec l'étiquette `v1.0.0`, où `npm run typecheck`, `npm run lint`, `npm test` et `npm run build` passent sans erreur, et sans aucun `any`.
