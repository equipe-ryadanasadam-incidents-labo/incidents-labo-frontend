# incidents-labo-api — Frontend

Interface React (Vite) permettant de consulter les locaux et postes, signaler des incidents et suivre
leur résolution. Elle consomme l'API REST du dossier `backend/` (aucune donnée simulée/mockée).

## Démarrer le projet

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173`. En développement, les appels vers `/api/...` sont
automatiquement redirigés vers le backend (`http://localhost:8080`) grâce au proxy configuré dans
`vite.config.js` — démarrez donc aussi le backend en parallèle.

## Lancer les tests

```bash
npm test
npm run test:coverage
```

Les tests (Vitest) vérifient le client de l'API (`src/api/client.js`) avec un faux `fetch` : adresses
appelées, filtres envoyés, données retournées et gestion des erreurs. `test:coverage` produit le rapport
de couverture `coverage/lcov.info`, lu par SonarCloud dans le CI. Les pages et les composants
(affichage) sont exclus de la couverture et vérifiés manuellement dans le navigateur.

## Construire pour la production

```bash
npm run build
```

Les fichiers statiques sont générés dans `dist/`. En production (Kubernetes), c'est l'Ingress qui route
les requêtes `/api` vers le backend et `/` vers ces fichiers statiques — aucune URL de backend n'est
donc codée en dur dans le frontend.

## Structure

| Dossier | Rôle |
|---|---|
| `src/api` | Client HTTP centralisé (`fetch`) vers l'API REST |
| `src/pages` | Les pages de l'application |
| `src/components` | Composants réutilisables (navigation, états de chargement/erreur) |
| `src/constantes.js` | Textes affichés pour les statuts et les priorités |
| `src/index.css` | Variables de thème (couleurs, rayons, police) et styles |
| `tests` | Tests unitaires (Vitest) du client de l'API |

## Pages

| Route | Page | Description |
|---|---|---|
| `/` | Tableau de bord | Statistiques, état du parc, activité récente, accès rapide aux locaux |
| `/locaux` | Locaux | Cartes avec le nombre de postes et leur état |
| `/locaux/:localId/postes` | Postes d'un local | Postes du local choisi |
| `/postes` | Postes informatiques | Tous les postes, avec leur local |
| `/incidents` | Incidents | Tableau avec recherche et filtres (local, statut, priorité, dates), envoyés à l'API |
| `/incidents/nouveau` | Signaler un incident | Formulaire en 3 sections |
| `/incidents/:id` | Détail d'un incident | Informations et passage au statut suivant |
| `/locaux/:localId/statistiques` | Statistiques d'un local | Incidents au total et ouverts, temps moyen de résolution, poste(s) le plus signalé(s) |

## État du build

<!-- Remplacez OWNER/REPO par l'organisation et le dépôt réels de votre équipe -->
![Frontend CI](https://github.com/OWNER/REPO/actions/workflows/frontend-ci.yml/badge.svg)
