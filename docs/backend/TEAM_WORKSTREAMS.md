# Organisation backend pour deux développeurs

## 1. Objectif

Ce document définit la répartition du travail backend afin que les deux développeurs puissent avancer en parallèle avec des responsabilités, des fichiers et des Pull Requests clairement séparés.

Le contrat [`docs/api/API_CONTRACT.md`](../../api/API_CONTRACT.md) est la référence commune. Toute modification d’un endpoint, d’une réponse JSON ou d’une permission doit être validée dans ce contrat avant l’intégration dans Django.

## 2. État actuel vérifié

### État fonctionnel

- Django 5.1.15, Django REST Framework 3.15.2 et SQLite sont configurés.
- `apps/core` contient les modèles métier initiaux : `AcademicYear`, `Student`, `Admission`, `Document`, `TeachingUnit`, `Enrollment` et `Grade`.
- Une migration initiale existe dans `apps/core/migrations/0001_initial.py`.
- Un endpoint public de santé existe dans `apps/core/views.py`.
- Une première implémentation de comptes utilise une session Django et un modèle `UserProfile` avec quatre rôles.
- Une implémentation partielle des admissions existe dans `apps/admissions` dans l’état actuel du workspace.
- Aucun module académique, document ou relevé complet n’est actuellement disponible.

### Blocage actuel

Le projet Django ne passe pas le contrôle de démarrage :

```text
ModuleNotFoundError: No module named 'apps.accounts.apps'
```

Cause principale : `config/settings.py` référence `apps.accounts.apps.AccountsConfig`, mais `apps/accounts/apps.py` est absent.

Autres corrections nécessaires avant le développement métier :

- importer et enregistrer correctement `HealthView` dans `config/urls.py` ;
- ajouter `apps.admissions` à `INSTALLED_APPS` si cette application est conservée ;
- corriger les imports de modèles avec les chemins `apps.core.models` ;
- ajouter un fichier `apps/accounts/apps.py` valide ;
- vérifier les routes du module accounts afin qu’elles correspondent au contrat central ;
- ajouter les tests Django réels pour les comptes, admissions, permissions et transitions.

## 3. Architecture cible

```text
backend/apps/
├── core/                 # Modèles initiaux, santé, exceptions et permissions communes
├── accounts/             # Comptes, sessions, profils et rôles
├── admissions/           # Années académiques, admissions et dossiers étudiants
├── documents/            # Documents administratifs
├── academics/            # UE, inscriptions, notes et relevés
└── dashboard/            # Indicateurs selon le rôle
```

Les responsabilités ci-dessous peuvent être adaptées si l’équipe décide de conserver les modèles actuels dans `apps/core` avant une migration vers des applications métier dédiées.

## 4. Développeur A — Identité, admissions et tableau de bord

### 4.1 Comptes, authentification et profils

Fonctionnalités :

- gestion de la connexion et de la déconnexion ;
- récupération de l’utilisateur courant ;
- profil utilisateur associé à Django `User` ;
- rôles `ADMIN`, `PERSONNEL`, `ENSEIGNANT` et `ETUDIANT` ;
- sessions Django sécurisées compatibles avec `withCredentials: true` ;
- protection CSRF et comptes actifs ;
- interdiction de modification du rôle par un utilisateur ordinaire ;
- permissions administrateur, personnel, enseignant et propriétaire.

Endpoints :

```text
POST /api/v1/auth/login/
POST /api/v1/auth/logout/
GET  /api/v1/users/me/
```

Fichiers principaux :

```text
backend/apps/accounts/models.py
backend/apps/accounts/serializers.py
backend/apps/accounts/views.py
backend/apps/accounts/permissions.py
backend/apps/accounts/urls.py
backend/apps/accounts/tests.py
backend/apps/accounts/migrations/
```

### 4.2 Admissions

Fonctionnalités :

- création d’une admission par le candidat connecté ;
- consultation de ses propres admissions ;
- consultation globale réservée au personnel et à l’administrateur ;
- filtre par année académique et statut ;
- pagination et recherche ;
- gestion des statuts `DRAFT`, `SUBMITTED`, `ACCEPTED` et `REJECTED` ;
- renseignement automatique de `submitted_at` ;
- protection contre les transitions interdites ;
- unicité éventuelle candidat/année académique.

Endpoints :

```text
GET    /api/v1/admissions/
POST   /api/v1/admissions/
GET    /api/v1/admissions/{id}/
PATCH  /api/v1/admissions/{id}/
PATCH  /api/v1/admissions/{id}/status/
```

Transitions autorisées :

```text
DRAFT -> SUBMITTED
SUBMITTED -> ACCEPTED
SUBMITTED -> REJECTED
```

Toutes les autres transitions doivent être rejetées.

Règles importantes :

- ne jamais accepter `applicant` depuis le formulaire frontend ;
- définir le candidat à partir de `request.user` ;
- seul le candidat peut modifier sa propre admission `DRAFT` ;
- seul le personnel ou l’administrateur peut accepter ou rejeter ;
- `submitted_at` est en lecture seule pour le client ;
- créer un étudiant après acceptation uniquement si cette règle est validée.

### 4.3 Étudiants et tableau de bord

Fonctionnalités :

- profils étudiants reliés à l’utilisateur Django ;
- matricule unique ;
- consultation des étudiants selon les rôles ;
- filtre par année académique et matricule ;
- tableau de bord avec admissions, étudiants, documents en attente et inscriptions ;
- indicateurs adaptés selon l’utilisateur connecté.

Endpoints prévus :

```text
GET /api/v1/students/
GET /api/v1/students/{id}/
GET /api/v1/student-records/
GET /api/v1/dashboard/
```

### Tests prioritaires du développeur A

- connexion valide et invalide ;
- compte désactivé ;
- déconnexion ;
- accès à l’utilisateur courant ;
- rôle interdit à la modification ;
- création d’admission par le candidat ;
- candidat empêché d’accéder à une autre admission ;
- filtres admissions ;
- toutes les transitions de statut autorisées et interdites ;
- unicité candidat/année académique ;
- matricule unique ;
- réponses `401`, `403`, `404`, `409` et `400`.

## 5. Développeur B — Documents, inscriptions, notes et relevés

### 5.1 Documents

Fonctionnalités :

- upload de document lié à un étudiant ;
- consultation des documents du propriétaire ;
- consultation administrative étendue ;
- validation du titre, de la taille, du type MIME et de l’extension ;
- téléchargement sécurisé ;
- statut de validation uniquement après ajout au contrat.

Endpoints :

```text
GET  /api/v1/documents/
POST /api/v1/documents/
GET  /api/v1/documents/{id}/
GET  /api/v1/documents/{id}/download/
```

Règles importantes :

- l’étudiant ne peut pas déclarer ou voir le document d’un autre étudiant ;
- ne jamais exposer directement `FileField` sans contrôle d’autorisation ;
- stocker les fichiers hors des sources versionnées ;
- limiter les fichiers téléversés.

### 5.2 Unités d’enseignement

Fonctionnalités :

- création et modification des UE ;
- code unique ;
- nom et nombre de crédits ;
- filtres et pagination ;
- lecture selon les rôles autorisés.

Endpoint :

```text
GET/POST /api/v1/teaching-units/
GET      /api/v1/teaching-units/{id}/
```

### 5.3 Inscriptions

Fonctionnalités :

- inscription d’un étudiant à une UE pour une année académique ;
- unicité étudiant/UE/année académique ;
- vérification de l’existence de l’étudiant, de l’UE et de l’année ;
- consultation propriétaire pour l’étudiant ;
- consultation administrative pour le personnel.

Endpoint :

```text
GET/POST /api/v1/enrollments/
GET      /api/v1/enrollments/{id}/
```

### 5.4 Notes

Fonctionnalités :

- une note unique par inscription ;
- valeur comprise entre 0 et 20 ;
- modification réservée aux enseignants et administrateurs autorisés ;
- lecture selon le rôle et la propriété ;
- date de mise à jour automatique.

Endpoint :

```text
GET/PATCH /api/v1/grades/
GET/PATCH /api/v1/grades/{id}/
```

### 5.5 Relevés

Fonctionnalités :

- calcul de la moyenne pondérée par les crédits ;
- nombre d’UE et crédits validés ;
- filtre par étudiant et année académique ;
- PDF/CSV uniquement après validation du contrat.

Endpoint :

```text
GET /api/v1/transcripts/
```

### Tests prioritaires du développeur B

- upload valide et fichiers invalides ;
- propriété des documents ;
- code UE unique ;
- doublon inscription/UE/année ;
- note inférieure à 0 ou supérieure à 20 ;
- une seule note par inscription ;
- permissions enseignant/personnel/étudiant ;
- moyenne pondérée et crédits validés ;
- filtres année académique et étudiant.

## 6. Fondations communes

Une seule personne les porte à la fois, puis l’autre fait la revue croisée.

À partager :

- format uniforme des succès et erreurs ;
- gestion centralisée des exceptions DRF ;
- pagination ;
- permissions communes ;
- filtres et recherche ;
- données de test cohérentes ;
- règles CORS et fichiers médias ;
- mise à jour de `config/urls.py` ;
- documentation API centralisée.

Format attendu :

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données envoyées sont invalides.",
    "fields": {}
  },
  "meta": {}
}
```

## 7. Répartition des fichiers

| Zone | Développeur principal | Revue secondaire |
| --- | --- | --- |
| `apps/accounts/**` | A | B |
| `apps/admissions/**` | A | B |
| `apps/core/models.py` | Copropriété | A et B |
| `apps/documents/**` | B | A |
| `apps/academics/**` | B | A |
| `apps/dashboard/**` | A | B |
| `apps/core/permissions.py` | A puis B | B puis A |
| `apps/core/exceptions.py` | A puis B | B puis A |
| `apps/core/pagination.py` | A puis B | B puis A |
| `config/settings.py` | Modification exclusive par ticket | Revue obligatoire |
| `config/urls.py` | Modification exclusive par ticket | Revue obligatoire |
| `apps/*/migrations/**` | Propriétaire du domaine | Revue obligatoire |
| `docs/api/API_CONTRACT.md` | Deux développeurs | Validation croisée |

Toute modification touchant `apps/core/models.py` ou une migration existante doit faire l’objet d’une synchronisation avant l’édition.

## 8. Ordre des dépendances

```mermaid
flowchart LR
  Accounts[Comptes et rôles] --> Admissions[Admissions]
  Accounts --> Students[Étudiants]
  Accounts --> Documents[Documents]
  Accounts --> Academics[UE et parcours]
  Accounts --> Dashboard[Tableau de bord]
  Admissions --> Students
  Students --> Documents
  Students --> Academics
  AcademicYears[Années académiques] --> Admissions
  AcademicYears --> Academics
  TeachingUnits[UE] --> Enrollments[Inscriptions]
  Enrollments --> Grades[Notes]
  Enrollments --> Transcripts[Relevés]
```

Ordre recommandé :

1. rendre le projet Django démarrable ;
2. comptes, profils et permissions ;
3. étudiants, années académiques et admissions ;
4. documents ;
5. UE, inscriptions et notes ;
6. relevés et tableau de bord ;
7. stabilisation bout en bout.

## 9. Plan d’exécution parallèle

### Sprint 1 — Réparer le socle

Développeur A :

- créer `apps/accounts/apps.py` ;
- corriger les comptes et les migrations ;
- terminer les tests de connexion, déconnexion et rôle ;
- sécuriser les permissions.

Développeur B :

- créer les exceptions, serializers et réponses communes ;
- vérifier les routes santé et CORS ;
- préparer les tests documents/académiques sans modifier les modèles partagés.

Synchronisation : projet démarrable avec `python manage.py check`.

### Sprint 2 — Dossiers et admissions

Développeur A :

- finaliser admissions, étudiants et années académiques ;
- implémenter les transitions et filtres.

Développeur B :

- implémenter les documents ;
- mettre en place les validations de fichiers et les permissions de propriété.

### Sprint 3 — Parcours académique

Développeur A :

- finaliser les tableaux de bord ;
- intégrer les indicateurs étudiantes et admissions.

Développeur B :

- implémenter UE, inscriptions, notes et relevés ;
- ajouter les calculs métier et leurs tests.

### Sprint 4 — Stabilisation

Les deux développeurs :

- revue croisée ;
- tests API bout en bout ;
- migration sur une base neuve ;
- vérification CORS avec React ;
- mise à jour du contrat ;
- mise à jour de la documentation.

## 10. Workflow Git

Branches individuelles :

```text
feature/backend/accounts-auth
feature/backend/admissions
feature/backend/students-dashboard
feature/backend/documents
feature/backend/academic-units
feature/backend/enrollments-grades
feature/backend/transcripts
```

Avant toute branche :

```powershell
git switch team/backend
git pull --ff-only
git switch -c feature/backend/nom-fonctionnalite
```

Après chaque fonctionnalité :

- ne jamais modifier `db.sqlite3` directement ;
- ne jamais committer `.env`, secrets ou fichiers téléversés ;
- ne pas réécrire l’historique partagé ;
- mettre à jour les migrations avant la Pull Request ;
- faire relire le code par l’autre développeur ;
- intégrer vers `team/backend`, puis vers `dev` selon le workflow validé.

## 11. Commandes de validation

```powershell
cd backend
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py migrate
python manage.py test
```

Critères avant fusion :

- aucune erreur de démarrage Django ;
- aucune migration manquante ;
- aucune modification directe de `db.sqlite3` ;
- endpoints disponibles et documentés ;
- permissions testées pour chaque rôle ;
- propriétaires de ressources correctement protégés ;
- erreurs cohérentes avec le contrat central ;
- tests métier exécutés ;
- contrat API synchronisé ;
- aucune donnée ou secret commité.

## 12. Décisions à figer

1. Sessions Django ou JWT.
2. Rôle basé sur `UserProfile` ou groupes Django.
3. Création automatique d’un `Student` après acceptation.
4. Unicité d’une admission candidat/année académique.
5. Statut des documents.
6. Règle de moyenne et crédits validés.
7. Taille, types et emplacement des fichiers.
8. Format détaillé du relevé et du tableau de bord.
9. Maintenance éventuelle de SQLite ou migration vers PostgreSQL.
10. Endpoints exacts pour les mises à jour académique et administrative.

## 13. Résultat attendu

À la fin de cette organisation :

- le développeur A délivre identité, profils, admissions, étudiants et tableau de bord ;
- le développeur B délivre documents, UE, inscriptions, notes et relevés ;
- les fondations REST restent communes ;
- les fichiers sont séparés afin de limiter les conflits Git ;
- les tests et migrations sont reproductibles ;
- le frontend peut intégrer les API à partir d’un contrat stable.
