# PULSAR (`incidents-labo-frontend`)

[![Build](https://github.com/equipe-ryadanasadam-incidents-labo/incidents-labo-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/equipe-ryadanasadam-incidents-labo/incidents-labo-frontend/actions/workflows/ci.yml)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=equipe-ryadanasadam-incidents-labo_incidents-labo-frontend&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=equipe-ryadanasadam-incidents-labo_incidents-labo-frontend)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=equipe-ryadanasadam-incidents-labo_incidents-labo-frontend&metric=coverage)](https://sonarcloud.io/summary/new_code?id=equipe-ryadanasadam-incidents-labo_incidents-labo-frontend)

Interface React 19 (Vite) permettant de consulter les locaux et postes informatiques, signaler des incidents, suivre leur résolution et exporter des rapports. Elle consomme l'API REST du dépôt [`incidents-labo-backend`](https://github.com/equipe-ryadanasadam-incidents-labo/incidents-labo-backend) (aucune donnée simulée).

---

## Démarrer le projet

```bash
npm install
npm run dev
```

L'application démarre sur `http://localhost:5173`. En développement, les appels vers `/api/...` sont automatiquement redirigés vers le backend (`http://localhost:8080`) grâce au proxy configuré dans `vite.config.js` — démarrez donc aussi le backend en parallèle.

## Lint, tests et build de production

```bash
npm run lint           # Analyse statique avec oxlint
npm test               # Exécution des tests unitaires (Vitest)
npm run test:coverage  # Tests + rapport de couverture LCOV (coverage/)
npm run build          # Build de production dans dist/
```

---

## Architecture et identité visuelle (**PULSAR**)

- **Identité visuelle retravaillée** : produit renommé **PULSAR**, barre latérale de navigation avec icônes `lucide-react`, logo dédié (`public/favicon.svg`), tableau de bord synthétique et variables CSS centralisées dans `src/index.css`.
- **Client HTTP centralisé (`src/api/client.js`)** : tous les appels passent par `/api` sans URL codée en dur — le proxy Vite gère le routage en local et l'Ingress NGINX gère le routage `/api` → backend / `/` → frontend en production (Kubernetes).

### Structure

| Dossier | Rôle |
|---|---|
| `src/api` | Client HTTP centralisé (`fetch`) vers l'API REST (incidents, locaux, postes, statistiques, export CSV) |
| `src/pages` | Les 7 pages de l'application |
| `src/components` | Composants réutilisables (barre latérale de navigation, états de chargement/erreur) |
| `src/constantes.js` | Libellés affichés pour les statuts et les priorités |
| `src/index.css` | Variables de thème et styles globaux |
| `tests/` | Tests unitaires Vitest du client API (`client.test.js`) |

### Pages et routes

| Route | Page | Description |
|---|---|---|
| `/` | `TableauDeBord` | Indicateurs clés, état du parc, activité récente et accès rapide aux locaux |
| `/locaux` | `ListeLocaux` | Cartes par local avec nombre de postes, état et lien vers les statistiques |
| `/locaux/:localId/postes` | `ListePostes` | Postes du local sélectionné |
| `/locaux/:localId/statistiques` | `StatistiquesLocal` | Incidents totaux/ouverts, temps moyen de résolution et postes les plus signalés |
| `/postes` | `ListePostes` | Vue globale de tous les postes avec leur local |
| `/incidents` | `ListeIncidents` | Tableau avec recherche texte, filtres multi-critères (local, statut, priorité, dates) et bouton **Exporter CSV** |
| `/incidents/nouveau` | `CreerIncident` | Formulaire guidé en 3 sections |
| `/incidents/:id` | `DetailIncident` | Fiche complète et progression dans le cycle de vie de l'incident |

---

## Pipeline CI/CD et Déploiement

### Pipeline CI/CD (`.github/workflows/ci.yml`)
1. **`build-test`** : `npm ci`, lint (`oxlint`), build Vite, tests + couverture LCOV (`Vitest`), analyse **SonarCloud**.
2. **`docker`** (sur `push` / tag `v*.*.*`) : image multi-étapes (`node:22-alpine` → `nginx:alpine` avec `apk upgrade --no-cache` et `nginx.conf` pour le routage SPA), scan **Trivy** (`CRITICAL,HIGH`, bloquant), publication multi-architecture (`linux/amd64`, `linux/arm64`) sur **GHCR** (`ghcr.io/equipe-ryadanasadam-incidents-labo/incidents-labo-frontend`).
3. **`release`** (sur tag `v*.*.*`) : création automatique d'une GitHub Release.

### Déploiement Docker local
```bash
docker build -t incidents-labo-frontend:local .
docker run --rm -p 8081:80 incidents-labo-frontend:local
```

### Déploiement Kubernetes / Helm sur AKS
Le chart Helm commun et les manifestes Kubernetes (`k8s/` et `helm/incidents-labo/`) sont hébergés dans le dépôt [`incidents-labo-backend`](https://github.com/equipe-ryadanasadam-incidents-labo/incidents-labo-backend) et déploient simultanément les deux images GHCR derrière un Ingress NGINX :

```bash
helm upgrade --install incidents-labo ./helm/incidents-labo \
  --set frontend.image.tag=v1.0.2 \
  --set backend.image.tag=v1.0.2 \
  -n incidents-labo --create-namespace
```

- **Application en ligne (AKS)** : `http://incidents-ryadanasadam.canadacentral.cloudapp.azure.com`

Voir [ENONCE_PROJET.md](ENONCE_PROJET.md) pour le cahier des charges complet du projet.
