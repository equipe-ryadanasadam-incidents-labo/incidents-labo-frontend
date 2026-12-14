# Changelog

Toutes les modifications notables de `incidents-labo-frontend` sont documentées dans ce fichier.
Ce projet suit le format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le versionnage sémantique [SemVer](https://semver.org/).

## [Non publié]

> **Justification SemVer (`MINOR`)** : ajout de nouvelles vues et fonctionnalités utilisateur (filtrage serveur, statistiques par local, export CSV) et tests automatisés sans changement cassant.

### Ajouté
- **Filtrage et recherche des incidents** : envoi des filtres (`localId`, `priorite`, `statut`, `dateSignalementDebut`, `dateSignalementFin`, `texteRecherche`) à `GET /api/incidents` depuis `ListeIncidents`.
- **Statistiques par local** : nouvelle page `StatistiquesLocal` (`/locaux/:localId/statistiques`), appel `api.statistiquesLocal(id)` et accès direct depuis `ListeLocaux`.
- **Export CSV des incidents** : bouton **Exporter CSV** dans `ListeIncidents` appelant `GET /api/incidents/export` avec les filtres actifs (`api.exporterIncidentsCsv`).
- **Tests automatisés** : ajout de Vitest + couverture V8 (`npm run test:coverage`) et suite de tests unitaires dans `tests/client.test.js`, intégrés au pipeline CI et à SonarCloud.
- Documentation complète dans `README.md` (badges CI/SonarCloud, architecture PULSAR, routes, tests et déploiement AKS/Helm).

## [1.0.2] - 2026-12-11

> **Justification SemVer (`1.0.2` — PATCH)** : correctif de construction Docker multi-architecture sans modification fonctionnelle.

### Corrigé
- Publication Docker multi-architecture (`linux/amd64` + `linux/arm64`) dans `.github/workflows/ci.yml` (QEMU + Buildx) et optimisation de l'étape de build (`--platform=$BUILDPLATFORM`) pour déploiement sur AKS ARM64.

## [1.0.1] - 2026-12-10

> **Justification SemVer (`1.0.1` — PATCH)** : correctif de sécurité dans l'image Docker.

### Sécurité
- Mise à jour des paquets Alpine (`apk upgrade --no-cache`) dans le `Dockerfile` pour corriger `CVE-2026-140044` (`busybox`) détectée par Trivy.

## [1.0.0] - 2026-12-10

> **Justification SemVer (`1.0.0`)** : première version de production avec identité visuelle retravaillée et pipeline CI/CD complet.

### Ajouté
- Refonte complète de l'interface et de l'identité visuelle (**PULSAR**) : tableau de bord, navigation retravaillée, icônes `lucide-react`, formulaire en sections et tableau des incidents avec recherche.
- Pipeline CI/CD indépendant (`.github/workflows/ci.yml`) : `oxlint`, build Vite, analyse SonarCloud, image Docker Nginx multi-étapes, scan Trivy, publication GHCR et création automatique de Release.

### Corrigé
- Lecture des messages d'erreur renvoyés par le backend (`corps.erreur`) dans `src/api/client.js`.
- Attente explicite de la promesse `navigate(...)` dans `CreerIncident.jsx` pour la fiabilité SonarCloud.
