# Organisation backend pour deux développeurs

## Objectif

Ce document répartit le développement backend SIGIS entre deux développeurs afin qu'ils puissent travailler en parallèle, avec peu de conflits Git et des interfaces stables.

Le contrat central [API Contract](../../api/API_CONTRACT.md) est la référence commune. Toute modification d'un endpoint, d'un format JSON ou d'une permission doit d'abord être mise à jour dans ce contrat puis validée en revue de code.

## État actuel du projet

- Django 5.1.15, Django REST Framework 3.15.2 et SQLite sont configurés.
- L'application `apps/core` contient les modèles initiaux : `AcademicYear`, `Student`, `Admission`, `Document`, `TeachingUnit`, `Enrollment` et `Grade`.
- Une seule migration initiale et un endpoint public de santé existent.
- DRF utilise actuellement `SessionAuthentication` et exige l'authentification par défaut.
- Les endpoints d'authentification, admissions, dossiers, documents, UE, inscriptions, notes, relevés et tableau de bord sont seulement prévus dans le contrat.
- Aucun rôle métier n'est actuellement modélisé explicitement.
- Aucun serializer, service métier, fichier de permissions dédié ou système d'erreur DRF centralisé n'est encore présent.

## Organisation cible

Pour réduire les conflits, les fonctionnalités doivent être séparées en applications Django dédiées ou, à défaut, en modules Python clairement séparés.

```text
backend/apps/
├── core/                 # Santé, utilitaires, erreurs communes, permissions communes
├── accounts/             # Utilisateurs, profils, rôles, authentification
├── admissions/           # Années académiques, admissions, étudiants
├── academics/            # UE, inscriptions, notes, relevés
└── documents/            # Documents étudiants et validation
```

Cette séparation est recommandée avant l'implémentation des fonctionnalités. Si elle est réalisée progressivement, chaque application devra conserver des URLs propres sous `config/urls.py` :

```text
/api/v1/health/
/api/v1/auth/
/api/v1/users/
/api/v1/admissions/
/api/v1/students/
/api/v1/documents/
/api/v1/teaching-units/
/api/v1/enrollments/
/api/v1/grades/
/api/v1/transcripts/
/api/v1/dashboard/
```

## Répartition des responsabilités

### Développeur A — Identité, admissions et tableau de bord

Responsable principal de :

1. Authentification et profils
   - connexion/déconnexion ou choix final entre sessions sécurisées et JWT ;
   - endpoint `/auth/login/` ;
   - endpoint `/auth/logout/` ;
   - endpoint `/users/me/` ;
   - modèle de profil/rôle ou utilisation documentée des groupes Django ;
   - rôles : administrateur, personnel, enseignant et étudiant ;
   - authentification CSRF/session adaptée au frontend.

2. Admissions
   - modèle `Admission` déjà existant ;
   - serializers de création, détail et liste ;
   - cycles DRAFT → SUBMITTED → ACCEPTED/REJECTED ;
   - filtrage par année académique et statut ;
   - règles de soumission et permissions du candidat/personnel.

3. Étudiants
   - modèle `Student` déjà existant ;
   - endpoint `/students/` ;
   - endpoint `/student-records/` une fois le contrat détaillé ;
   - recherche par matricule et filtrage ;
   - accès propriétaire étudiant, lecture étendue au personnel.

4. Années académiques
   - création et activation des années académiques ;
   - garantie qu'une seule année est active si cette règle est validée ;
   - filtrage des admissions, inscriptions et relevés par année.

5. Tableau de bord
   - endpoint `/dashboard/` ;
   - compteurs admissions, étudiants, documents en attente et inscriptions ;
   - variantes possibles selon le rôle.

Tests prioritaires du développeur A :

- authentification réussie et échec avec format d'erreur central ;
- utilisateur non authentifié : `401` ;
- étudiant accédant à une autre ressource : `403` ;
- propriétaire étudiant autorisé sur sa propre ressource ;
- création et soumission d'une admission ;
- transitions de statut interdites ;
- unicité du matricule ;
- pagination et filtres des listes.

### Développeur B — Documents, UE, inscriptions, notes et relevés

Responsable principal de :

1. Documents
   - modèle `Document` déjà existant ;
   - endpoints GET/POST `/documents/` ;
   - upload et téléchargement sécurisé ;
   - types/extensions/taille maximum validés ;
   - filtrage par étudiant ;
   - statut de validation si ajouté au contrat ;
   - protection contre les accès externes aux fichiers.

2. Unités d'enseignement
   - modèle `TeachingUnit` déjà existant ;
   - endpoints GET/POST `/teaching-units/` ;
   - unicité du code UE ;
   - validation des crédits ;
   - lecture par rôle autorisé, modification restreinte au personnel.

3. Inscriptions
   - modèle `Enrollment` déjà existant ;
   - endpoints GET/POST `/enrollments/` ;
   - contrainte un étudiant/UE/année académique déjà définie ;
   - validation de l'année académique active ;
   - accès propriétaire pour l'étudiant ;
   - accès administratif pour la gestion.

4. Notes
   - modèle `Grade` déjà existant ;
   - endpoints GET/PUT `/grades/` ;
   - valeur entre 0 et 20, contrainte également au niveau API ;
   - modification réservée aux enseignants/personnels autorisés ;
   - lecture réservée selon rôle et propriété.

5. Relevés
   - endpoint `/transcripts/` ;
   - calcul de moyenne pondérée à partir des crédits des UE ;
   - calcul du nombre de crédits validés ;
   - filtrage par étudiant et année académique ;
   - export PDF/CSV seulement après ajout au contrat, si nécessaire.

Tests prioritaires du développeur B :

- upload valide et rejet des fichiers invalides ;
- accès à un document appartenant à un autre étudiant : `403` ;
- doublon inscription/UE/année académique : `409` ;
- code UE dupliqué : `400` ou `409` selon contrat ;
- note hors limite : `400` ;
- une seule note par inscription ;
- moyenne pondérée et crédits du relevé ;
- permissions enseignant/personnel/étudiant.

## Responsabilités communes

Le développeur A et le développeur B travaillent ensemble sur les fondations, sans modifier les mêmes fichiers simultanément.

Éléments à créer par un seul développeur désigné pour chaque phase :

- format uniforme des réponses succès/erreurs ;
- gestion centralisée des exceptions DRF ;
- pagination stable basée sur `PageNumberPagination` ;
- permissions communes : propriétaire, personnel, enseignant, étudiant ;
- filtres, recherche et tri réutilisables ;
- fixture/utilitaires de tests et données de test cohérentes ;
- `config/urls.py` et listes d'inclusion d'applications ;
- configuration CORS, médias et fichiers téléversés ;
- documentation Swagger/OpenAPI si elle est retenue.

Pour éviter les conflits de fusion :

- chaque développeur utilise des noms de fichiers distincts ;
- les classes communes sont placées dans `apps/core/` ;
- les deux développeurs ne modifient pas `models.py` sans coordination préalable ;
- les migrations sont produites dans les applications possédées et testées localement ;
- `config/urls.py` reçoit uniquement des lignes `include()` ;
- aucun développeur ne modifie directement `db.sqlite3` ;
- aucune migration récrite après partage sur une branche commune ;
- les évolutions du contrat sont validées dans une petite Pull Request séparée.

## Répartition des fichiers

| Zone | Développeur principal | Accès secondaire |
|---|---|---|
| `apps/accounts/**` | A | Revue B |
| `apps/admissions/**` | A | Revue B |
| `apps/documents/**` | B | Revue A |
| `apps/academics/**` | B | Revue A |
| `apps/core/permissions.py` | A puis B | Copropriété |
| `apps/core/exceptions.py` | A puis B | Copropriété |
| `apps/core/pagination.py` | A puis B | Copropriété |
| `apps/core/views.py` | A pour santé | B pour utilitaires |
| `config/settings.py` | Rotation par ticket | Revue obligatoire |
| `config/urls.py` | Rotation par ticket | Revue obligatoire |
| `apps/*/migrations/**` | Propriétaire du domaine | Revue obligatoire |
| `docs/api/API_CONTRACT.md` | Toutes modifications | Deuxième validation |

Les noms ci-dessus sont indicatifs : ils permettent d'identifier clairement les fichiers plutôt que d'imposer une réorganisation immédiate. Tant que les applications dédiées ne sont pas créées, les fichiers Python de chaque domaine peuvent être séparés dans `apps/core/` avec les préfixes `auth_`, `admissions_`, `academic_` ou `documents_`.

## Dépendances entre fonctionnalités

```mermaid
flowchart LR
  Accounts[Comptes et rôles] --> Admissions[Admissions]
  Accounts --> Students[Étudiants]
  Accounts --> Dashboard[Tableau de bord]
  Accounts --> Documents[Documents]
  Accounts --> Academics[UE, inscriptions, notes]
  Admissions --> Students
  AcademicYears[Années académiques] --> Admissions
  AcademicYears --> Academics
  Students --> Documents
  Students --> Academics
  TeachingUnits[UE] --> Enrollments[Inscriptions]
  Enrollments --> Grades[Notes]
  Enrollments --> Transcripts[Relevés]
```

Ordre recommandé :

1. fondations communes et rôles ;
2. login/logout/me ;
3. années académiques et étudiants ;
4. admissions et documents ;
5. UE et inscriptions ;
6. notes ;
7. relevés et tableau de bord.

## Plan de travail par étapes

### Sprint 1 — Socle parallèle

Développeur A :

- mettre en place `accounts` et le modèle de profil/rôle ;
- ajouter login/logout/me ;
- couvrir les permissions d'identité par des tests.

Développeur B :

- mettre en place les utilitaires API communs ;
- former une réponse uniforme pour succès, erreurs et pagination ;
- préparer les tests des documents et modules académiques.

Point de synchronisation : revue commune du contrat, des rôles et des routes.

### Sprint 2 — Dossiers et admissions

Développeur A :

- créer les endpoints admissions, étudiants et années académiques ;
- implémenter les transitions de statut.

Développeur B :

- créer les endpoints documents ;
- implémenter l'accès propriétaire et les validations de fichier.

Point de synchronisation : la création d'un étudiant depuis une admission doit être explicitement spécifiée avant l'intégration.

### Sprint 3 — Parcours académique

Développeur A :

- intégrer les données étudiantes au tableau de bord ;
- finaliser les filtres et permissions des étudiants.

Développeur B :

- implémenter UE, inscriptions et notes ;
- implémenter les calculs du relevé.

Point de synchronisation : contrat des réponses liste/détail et accès enseignant/personnel/étudiant.

### Sprint 4 — Stabilisation

Les deux développeurs :

- revue croisée complète ;
- tests API bout en bout ;
- vérification des migrations sur une base neuve ;
- vérification CORS avec le frontend ;
- corrections des erreurs `401`, `403`, `404`, `409` et `ValidationError` ;
- mise à jour des documents et roadmap.

## Règles techniques

### Structure d'une vue DRF

Chaque domaine doit disposer idéalement de :

- `models.py` pour les données ;
- `serializers.py` pour l'entrée/sortie JSON ;
- `permissions.py` pour les droits ;
- `services.py` pour les règles métier complexes ;
- `views.py` pour l'orchestration HTTP ;
- `urls.py` pour les routes locales ;
- `tests/` pour les tests du domaine.

### Format des réponses

Les succès restent au format :

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Les erreurs restent au format :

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

Les listes paginées doivent fournir `meta.pagination` avec `count`, `page`, `page_size`, `next` et `previous`.

### Sécurité

- Ne jamais accepter un `student_id`, un propriétaire ou un rôle fourni uniquement par le frontend sans vérification côté serveur.
- Toujours vérifier l'objet propriétaire pour les étudiants et documents.
- Ne jamais exposer directement un `FileField` sans contrôle d'accès.
- Ne jamais utiliser `get_object_or_404` sans appliquer les permissions sur l'objet obtenu.
- Limiter les fichiers téléversés par taille, extension et type MIME validé.
- Garder les mots de passe gérés par Django et désactiver les comptes appropriés.
- Ne jamais committer `.env`, secrets, jetons ou fichiers téléversés locaux.

## Workflow Git conseillé

Chaque fonctionnalité dispose d'une branche dédiée :

```text
feature/backend/accounts-login
feature/backend/admissions-crud
feature/backend/documents-upload
feature/backend/academic-enrollments
feature/backend/academic-grades
feature/backend/transcripts
```

Avant chaque branche :

```powershell
cd d:\GitHub\SIGIS
git switch dev
git pull --ff-only
```

Une Pull Request doit contenir :

- la fonctionnalité et les endpoints concernés ;
- la modification du contrat API, si applicable ;
- les migrations générées ;
- les tests exécutés ;
- les limites ou décisions à confirmer ;
- une capture ou exemple de réponse JSON si pertinent.

Une revue croisée est obligatoire : le développeur A révise les changements B et inversement.

## Vérifications obligatoires avant une fusion

```powershell
cd backend
python manage.py makemigrations --check --dry-run
python manage.py migrate
python manage.py test
```

Critères d'acceptation :

- aucune migration manquante ;
- aucune erreur Django ou DRF ;
- toutes les routes documentées répondent ;
- les permissions sont testées avec chaque rôle applicable ;
- les erreurs suivent le contrat ;
- les conflits de données renvoient `409` lorsque le contrat le permet ;
- les tests ciblent les règles métier, pas uniquement les codes HTTP ;
- aucune modification directe de `db.sqlite3` n'a été effectuée.

## Décisions à figer avant le démarrage

Les deux développeurs doivent confirmer ces points avant l'implémentation :

1. Choix définitif sessions Django ou JWT.
2. Source de vérité des rôles : modèle de profil ou groupes Django.
3. Statuts exacts des admissions et règles de transition.
4. Changement automatique de l'état admission → étudiant lors de l'acceptation.
5. Statuts ou métadonnées des documents.
6. Règles de moyenne et de validation des UE.
7. Possibilité d'inscrire un étudiant dans plusieurs années.
8. Formats exacts des détails étudiant, relevé et tableau de bord.
9. Emplacement des fichiers téléversés et comportement en production.
10. Utilisation éventuelle de PostgreSQL ou maintien de SQLite.

## Résultat attendu

À la fin de l'organisation proposée :

- le développeur A livre l'identité, les admissions, les étudiants et le tableau de bord ;
- le développeur B livre les documents, les UE, les inscriptions, les notes et les relevés ;
- les fondations REST sont communes et stables ;
- les branches peuvent évoluer avec peu de modifications croisées ;
- les intégrations frontend suivent un contrat API versionné et prévisible.
