# SIGIS — Documentation de la base de données

## 1. Présentation générale

SIGIS (Système Intégré de Gestion des Inscriptions et de la Scolarité) est une application destinée à faciliter la gestion administrative et académique d'un établissement d'enseignement supérieur.

La base de données constitue le cœur du stockage des informations de l'application. Elle centralise les données relatives aux utilisateurs, aux admissions, aux étudiants, aux dossiers administratifs, aux formations, aux unités d'enseignement, aux inscriptions, aux paiements et aux résultats académiques.

Elle a été conçue avec **SQLite**, un système de gestion de base de données relationnelle qui stocke les informations dans un fichier unique.

Le fichier principal de la base est :

`sigis.db`

## 2. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| SQLite | Système de gestion de base de données |
| SQL | Création et manipulation des données |
| Python | Initialisation et tests de la base |
| Visual Studio Code | Environnement de travail |
| Extension SQLite (Alex Covizzi) | Consultation et exécution des requêtes SQL |

## 3. Architecture de la base de données

La base repose sur une organisation relationnelle composée de 14 tables.

Chaque table représente un élément important du fonctionnement de la scolarité. Les relations entre les tables sont établies à l'aide de clés primaires et de clés étrangères.

### 3.1 Gestion des utilisateurs et des rôles

**ROLE**

Cette table définit les différents profils d'utilisateurs autorisés à accéder à l'application.

Les rôles enregistrés sont :
- Administrateur ;
- Scolarité ;
- Enseignant ;
- Étudiant.

**UTILISATEUR**

Elle conserve les informations des comptes utilisateurs :
- Identifiant ;
- Nom d'utilisateur ;
- Mot de passe ;
- Nom complet ;
- Adresse e-mail ;
- État du compte ;
- Rôle associé.

Chaque utilisateur possède un rôle défini dans la table ROLE.

La relation est de type 1:N : un rôle peut être associé à plusieurs utilisateurs, tandis qu'un utilisateur possède un seul rôle.

### 3.2 Gestion des admissions et des étudiants

**ADMISSION**

Cette table enregistre les candidatures et les informations relatives à leur traitement :
- Date de candidature ;
- Statut ;
- Mention ;
- Formation demandée.

Elle permet de conserver la trace du processus d'admission d'un candidat.

**ETUDIANT**

Cette table contient les informations personnelles des étudiants :
- Numéro étudiant ;
- Nom et prénom ;
- Date de naissance ;
- Sexe ;
- Adresse ;
- Téléphone ;
- E-mail ;
- Admission associée.

Un étudiant peut être associé à un dossier d'admission.

### 3.3 Gestion des dossiers et documents

**DOSSIER_ETUDIANT**

Cette table représente le dossier administratif de chaque étudiant.

Elle contient notamment :
- La date de création ;
- Le statut du dossier ;
- L'identifiant de l'étudiant concerné.

La relation avec ETUDIANT est de type 1:1 : un étudiant ne peut posséder qu'un seul dossier dans le modèle actuel.

**DOCUMENT**

Cette table permet d'enregistrer les documents fournis par les étudiants :
- Type de document ;
- Chemin du fichier ;
- Date de dépôt ;
- Dossier étudiant concerné.

Un dossier peut contenir plusieurs documents.

Le fichier physique n'est pas stocké directement dans SQLite : la base conserve son chemin d'accès.

### 3.4 Gestion des formations et des unités d'enseignement

**FORMATION**

Elle contient les différentes formations proposées par l'établissement :
- Code de la formation ;
- Libellé ;
- Niveau.

**UE**

Cette table enregistre les unités d'enseignement :
- Code UE ;
- Libellé ;
- Nombre de crédits.

**FORMATION_UE**

Cette table assure la liaison entre les formations et les unités d'enseignement.

Elle permet de représenter une relation plusieurs-à-plusieurs :
- Une formation peut comporter plusieurs UE.
- Une UE peut appartenir à plusieurs formations.

La table utilise une clé primaire composée des identifiants de la formation et de l'UE.

### 3.5 Gestion des années académiques et des inscriptions

**ANNEE_ACADEMIQUE**

Cette table conserve les différentes années universitaires :
- Libellé de l'année ;
- Date de début ;
- Date de fin ;
- État de clôture.

Elle permet de distinguer les inscriptions effectuées au cours des différentes années académiques.

**INSCRIPTION**

Cette table représente l'inscription administrative d'un étudiant.

Elle contient :
- La date d'inscription ;
- Le type d'inscription ;
- Le statut ;
- L'étudiant concerné ;
- L'année académique ;
- La formation choisie.

Elle établit donc le lien entre un étudiant, une formation et une année académique.

**INSCRIPTION_UE**

Cette table permet d'associer les unités d'enseignement à une inscription.

Elle représente une relation plusieurs-à-plusieurs entre INSCRIPTION et UE.

Un étudiant inscrit peut ainsi suivre plusieurs unités d'enseignement.

### 3.6 Gestion des paiements et des résultats

**PAIEMENT**

Cette table conserve les informations financières liées aux inscriptions :
- Montant ;
- Date de paiement ;
- Mode de paiement ;
- Statut du paiement ;
- Inscription concernée.

Une inscription peut être associée à plusieurs paiements.

**NOTE**

Cette table enregistre les résultats obtenus par les étudiants :
- Valeur de la note ;
- Session ;
- Date de saisie ;
- Inscription concernée ;
- Unité d'enseignement ;
- Utilisateur ayant saisi la note.

Les notes sont limitées à un intervalle compris entre 0 et 20.

L'utilisateur associé à la saisie peut être absent si cette information n'est pas renseignée.

## 4. Fonctionnement général de la base

Le fonctionnement de la base suit les principales étapes du parcours administratif et académique d'un étudiant.

### Étape 1 : Admission

Une candidature est enregistrée dans la table ADMISSION.

La formation demandée est associée à cette candidature.

### Étape 2 : Création du dossier étudiant

Après admission, les informations personnelles sont enregistrées dans ETUDIANT.

Un dossier administratif est ensuite créé dans DOSSIER_ETUDIANT.

Les pièces justificatives sont enregistrées dans DOCUMENT avec leurs chemins de stockage.

### Étape 3 : Organisation pédagogique

Les formations sont enregistrées dans FORMATION.

Les unités d'enseignement sont enregistrées dans UE.

La table FORMATION_UE permet de définir les UE qui composent chaque formation.

### Étape 4 : Inscription académique

L'étudiant est inscrit dans une formation pour une année académique donnée.

L'enregistrement est effectué dans INSCRIPTION.

Les UE suivies dans le cadre de cette inscription sont ensuite associées dans INSCRIPTION_UE.

### Étape 5 : Gestion financière

Les règlements effectués par l'étudiant sont enregistrés dans PAIEMENT.

Chaque paiement est rattaché à une inscription afin de conserver son historique financier.

### Étape 6 : Évaluation académique

Les résultats obtenus sont enregistrés dans NOTE.

Chaque note est associée à une inscription et à une unité d'enseignement.

L'utilisateur ayant effectué la saisie peut également être identifié.

## 5. Relations entre les tables

Les principales relations sont les suivantes :

| Table principale | Table associée | Relation |
|---|---|---|
| ROLE | UTILISATEUR | 1:N |
| FORMATION | ADMISSION | 1:N |
| ADMISSION | ETUDIANT | 1:N |
| ETUDIANT | DOSSIER_ETUDIANT | 1:1 |
| DOSSIER_ETUDIANT | DOCUMENT | 1:N |
| FORMATION | FORMATION_UE | 1:N |
| UE | FORMATION_UE | 1:N |
| ETUDIANT | INSCRIPTION | 1:N |
| ANNEE_ACADEMIQUE | INSCRIPTION | 1:N |
| FORMATION | INSCRIPTION | 1:N |
| INSCRIPTION | INSCRIPTION_UE | 1:N |
| UE | INSCRIPTION_UE | 1:N |
| INSCRIPTION | PAIEMENT | 1:N |
| INSCRIPTION | NOTE | 1:N |
| UE | NOTE | 1:N |
| UTILISATEUR | NOTE | 1:N |

Les clés étrangères assurent la cohérence des relations entre les différentes tables.

## 6. Contraintes d'intégrité

Plusieurs mécanismes sont utilisés pour protéger la cohérence des informations :

- **PRIMARY KEY :** identifie de manière unique chaque enregistrement.
- **FOREIGN KEY :** garantit l'existence des enregistrements référencés.
- **UNIQUE :** empêche les doublons sur certains champs.
- **NOT NULL :** impose le renseignement des champs obligatoires.
- **CHECK :** contrôle certaines valeurs, notamment les notes, les montants et les dates.
- **DEFAULT :** attribue une valeur par défaut lorsque cela est prévu.

Les clés étrangères doivent être activées sur chaque connexion SQLite avec :

```sql
PRAGMA foreign_keys = ON;
```

## 7. Organisation des fichiers

Le dossier database est organisé comme suit :

```text
database/
│
├── sigis.db
├── scolarite.sql
├── test_data.sql
├── create_database.py
├── verifier_db.py
├── verifier_donnees.py
└── verification_finale.sql
```

| Fichier | Fonction |
|---|---|
| sigis.db | Base de données principale |
| scolarite.sql | Création des 14 tables et des index |
| test_data.sql | Insertion des données de test |
| create_database.py | Initialisation et tests CRUD selon son contenu actuel |
| verifier_db.py | Vérification des tables |
| verifier_donnees.py | Vérification des enregistrements |
| verification_finale.sql | Contrôle des données par requêtes SQL |

## 8. Initialisation de la base de données

Pour reconstruire la base à partir des scripts SQL :

1. Créer ou ouvrir une base SQLite.
2. Exécuter le contenu de `scolarite.sql`.
3. Exécuter ensuite le contenu de `test_data.sql`.

L'ordre d'exécution est important, car les données dépendent des tables et de leurs relations.

Attention : une réinitialisation sur une base existante ne constitue pas une mise à jour automatique de son schéma. Il faut sauvegarder les données avant toute opération destructive.

## 9. Consultation et manipulation des données

La base peut être consultée avec l'extension SQLite de Visual Studio Code.

Après ouverture de `sigis.db`, il est possible :
- De parcourir les tables ;
- De consulter les enregistrements ;
- D'exécuter des requêtes SQL ;
- D'effectuer des opérations d'insertion, de modification et de suppression.

Exemple de requête permettant d'afficher les étudiants :

```sql
SELECT
    ID_Etudiant,
    Numero_Etudiant,
    Nom,
    Prenom,
    Date_Naissance
FROM ETUDIANT;
```

Exemple de consultation des inscriptions :

```sql
SELECT
    E.Nom,
    E.Prenom,
    F.Libelle AS Formation,
    A.Libelle AS Annee_Academique,
    I.Statut
FROM INSCRIPTION I
JOIN ETUDIANT E
    ON I.ID_Etudiant = E.ID_Etudiant
JOIN FORMATION F
    ON I.ID_Formation = F.ID_Formation
JOIN ANNEE_ACADEMIQUE A
    ON I.ID_Annee = A.ID_Annee;
```

## 10. Tests et validation

Les vérifications réalisées sur la base ont donné les résultats suivants :

| Vérification | Résultat |
|---|---|
| Nombre de tables | 14 |
| Intégrité SQLite | OK |
| Clés étrangères | OK |
| Données de test | Présentes |
| CREATE | Réussi |
| READ | Réussi |
| UPDATE | Réussi |
| DELETE | Réussi |

Les opérations CRUD ont été testées dans une transaction annulée à la fin des essais afin de préserver les données initiales.

## 11. Limites et précautions

- La base contient actuellement un jeu de données de test et non les données réelles de l'établissement.
- Les chemins des documents sont conservés dans la base, mais les fichiers doivent être gérés séparément.
- Les clés étrangères ne vérifient pas automatiquement toutes les règles métier, notamment la correspondance entre les UE inscrites et celles prévues dans une formation.
- Les règles d'accès selon les rôles doivent être appliquées par l'application.
- Les mots de passe doivent être stockés sous forme de hachages sécurisés, et non en texte brut.
- Les sauvegardes régulières du fichier `sigis.db` sont recommandées.

## 12. Conclusion

La base de données SIGIS repose sur une architecture relationnelle de 14 tables permettant de centraliser les principales opérations de gestion de la scolarité.

Elle couvre le parcours administratif et académique de l'étudiant, depuis sa candidature jusqu'à la gestion de ses inscriptions, de ses paiements et de ses résultats.

La structure a été créée avec SQLite, les relations ont été vérifiées et les opérations CRUD ont été testées avec succès.

**État du travail : base de données SQLite créée, contrôlée et prête à être intégrée dans l'application SIGIS.**