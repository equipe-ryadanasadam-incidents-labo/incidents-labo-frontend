# Changelog

Toutes les modifications notables de `incidents-labo-frontend` sont documentées ici.
Ce projet suit le format [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et [SemVer](https://semver.org/).

## [Non publié]

### Ajouté
- **Filtrage des incidents** : la liste des incidents envoie ses filtres à l'API (recherche texte, local, statut, priorité, date de début et de fin), avec un bouton « Réinitialiser les filtres ».
- **Statistiques d'un local** : nouvelle page `/locaux/:localId/statistiques`, accessible par le lien « Voir les statistiques » de chaque local.
- **Tests du frontend** : Vitest et couverture de tests sur `src/api/client.js` ; le CI lance les tests avant SonarCloud.

### Modifié
- La liste des incidents ne filtre plus dans le navigateur : c'est l'API qui filtre.
- `src/index.css` réorganisé par section de l'interface.

## [1.0.2] - 2026-12-11

### Corrigé
- Publication Docker multi-architecture (`linux/amd64` + `linux/arm64`) dans `.github/workflows/ci.yml` (QEMU + Buildx) et optimisation de l'étape de build (`--platform=$BUILDPLATFORM`) pour déploiement sur AKS ARM64.

## [1.0.0] - 2026-12-10

### Ajouté
- Refonte complète de l'interface et de l'identité visuelle (**PULSAR**) : tableau de bord, navigation retravaillée, icônes `lucide-react`, formulaire en sections et tableau des incidents avec recherche.
- Pipeline CI/CD indépendant (`.github/workflows/ci.yml`) : `oxlint`, build Vite, analyse SonarCloud, image Docker Nginx multi-étapes, scan Trivy, publication GHCR et création automatique de Release.

### Corrigé
- Lecture des messages d'erreur renvoyés par le backend (`corps.erreur`) dans `src/api/client.js`.

## [1.0.1] - 2026-12-10

"Corrigé : mise à jour des paquets Alpine (apk upgrade) dans le Dockerfile pour corriger CVE-2026-140044 détectée par Trivy"