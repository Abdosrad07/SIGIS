
PRAGMA foreign_keys = ON;

-- ==========================================
-- 1. ROLES ET UTILISATEURS
-- ==========================================

CREATE TABLE IF NOT EXISTS ROLE (
    ID_Role INTEGER PRIMARY KEY,
    Libelle_Role TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS UTILISATEUR (
    ID_Utilisateur INTEGER PRIMARY KEY,
    Nom_Utilisateur TEXT NOT NULL UNIQUE,
    Mot_De_Passe TEXT NOT NULL,
    Nom_Complet TEXT NOT NULL,
    Email TEXT UNIQUE,
    Actif INTEGER NOT NULL DEFAULT 1
        CHECK (Actif IN (0, 1)),
    ID_Role INTEGER NOT NULL,
    FOREIGN KEY (ID_Role) REFERENCES ROLE(ID_Role)
);

-- ==========================================
-- 2. ANNEES ACADEMIQUES ET FORMATIONS
-- ==========================================

CREATE TABLE IF NOT EXISTS ANNEE_ACADEMIQUE (
    ID_Annee INTEGER PRIMARY KEY,
    Libelle TEXT NOT NULL UNIQUE,
    Date_Debut TEXT NOT NULL,
    Date_Fin TEXT NOT NULL,
    Cloturee INTEGER NOT NULL DEFAULT 0
        CHECK (Cloturee IN (0, 1)),
    CHECK (Date_Fin >= Date_Debut)
);

CREATE TABLE IF NOT EXISTS FORMATION (
    ID_Formation INTEGER PRIMARY KEY,
    Code_Formation TEXT NOT NULL UNIQUE,
    Libelle TEXT NOT NULL,
    Niveau TEXT
);

CREATE TABLE IF NOT EXISTS UE (
    ID_UE INTEGER PRIMARY KEY,
    Code_UE TEXT NOT NULL UNIQUE,
    Libelle TEXT NOT NULL,
    Credits INTEGER NOT NULL CHECK (Credits >= 0)
);

CREATE TABLE IF NOT EXISTS FORMATION_UE (
    ID_Formation INTEGER NOT NULL,
    ID_UE INTEGER NOT NULL,
    PRIMARY KEY (ID_Formation, ID_UE),
    FOREIGN KEY (ID_Formation) REFERENCES FORMATION(ID_Formation),
    FOREIGN KEY (ID_UE) REFERENCES UE(ID_UE)
);

-- ==========================================
-- 3. ADMISSIONS ET ETUDIANTS
-- ==========================================

CREATE TABLE IF NOT EXISTS ADMISSION (
    ID_Admission INTEGER PRIMARY KEY,
    Date_Candidature TEXT NOT NULL,
    Statut TEXT,
    Mention TEXT,
    ID_Formation INTEGER NOT NULL,
    FOREIGN KEY (ID_Formation) REFERENCES FORMATION(ID_Formation)
);

CREATE TABLE IF NOT EXISTS ETUDIANT (
    ID_Etudiant INTEGER PRIMARY KEY,
    Numero_Etudiant TEXT NOT NULL UNIQUE,
    Nom TEXT NOT NULL,
    Prenom TEXT NOT NULL,
    Date_Naissance TEXT NOT NULL,
    Sexe TEXT,
    Adresse TEXT,
    Telephone TEXT,
    Email TEXT,
    ID_Admission INTEGER,
    FOREIGN KEY (ID_Admission) REFERENCES ADMISSION(ID_Admission)
);

-- ==========================================
-- 4. DOSSIERS ET DOCUMENTS
-- ==========================================

CREATE TABLE IF NOT EXISTS DOSSIER_ETUDIANT (
    ID_Dossier INTEGER PRIMARY KEY,
    Date_Creation TEXT NOT NULL,
    Statut_Dossier TEXT,
    ID_Etudiant INTEGER NOT NULL UNIQUE,
    FOREIGN KEY (ID_Etudiant) REFERENCES ETUDIANT(ID_Etudiant)
);

CREATE TABLE IF NOT EXISTS DOCUMENT (
    ID_Document INTEGER PRIMARY KEY,
    Type_Document TEXT NOT NULL,
    Chemin_Fichier TEXT NOT NULL,
    Date_Depot TEXT NOT NULL,
    ID_Dossier INTEGER NOT NULL,
    FOREIGN KEY (ID_Dossier) REFERENCES DOSSIER_ETUDIANT(ID_Dossier)
);

-- ==========================================
-- 5. INSCRIPTIONS ET PAIEMENTS
-- ==========================================

CREATE TABLE IF NOT EXISTS INSCRIPTION (
    ID_Inscription INTEGER PRIMARY KEY,
    Date_Inscription TEXT NOT NULL,
    Type_Inscription TEXT,
    Statut TEXT,
    ID_Etudiant INTEGER NOT NULL,
    ID_Annee INTEGER NOT NULL,
    ID_Formation INTEGER NOT NULL,
    FOREIGN KEY (ID_Etudiant) REFERENCES ETUDIANT(ID_Etudiant),
    FOREIGN KEY (ID_Annee) REFERENCES ANNEE_ACADEMIQUE(ID_Annee),
    FOREIGN KEY (ID_Formation) REFERENCES FORMATION(ID_Formation)
);

CREATE TABLE IF NOT EXISTS PAIEMENT (
    ID_Paiement INTEGER PRIMARY KEY,
    Montant NUMERIC NOT NULL CHECK (Montant >= 0),
    Date_Paiement TEXT NOT NULL,
    Mode_Paiement TEXT,
    Statut_Paiement TEXT,
    ID_Inscription INTEGER NOT NULL,
    FOREIGN KEY (ID_Inscription) REFERENCES INSCRIPTION(ID_Inscription)
);

-- ==========================================
-- 6. NOTES ET INSCRIPTIONS AUX UE
-- ==========================================

CREATE TABLE IF NOT EXISTS NOTE (
    ID_Note INTEGER PRIMARY KEY,
    Valeur_Note NUMERIC NOT NULL
        CHECK (Valeur_Note >= 0 AND Valeur_Note <= 20),
    Session TEXT,
    Date_Saisie TEXT NOT NULL,
    ID_Inscription INTEGER NOT NULL,
    ID_UE INTEGER NOT NULL,
    ID_Utilisateur INTEGER,
    FOREIGN KEY (ID_Inscription) REFERENCES INSCRIPTION(ID_Inscription),
    FOREIGN KEY (ID_UE) REFERENCES UE(ID_UE),
    FOREIGN KEY (ID_Utilisateur) REFERENCES UTILISATEUR(ID_Utilisateur)
);

CREATE TABLE IF NOT EXISTS INSCRIPTION_UE (
    ID_Inscription INTEGER NOT NULL,
    ID_UE INTEGER NOT NULL,
    PRIMARY KEY (ID_Inscription, ID_UE),
    FOREIGN KEY (ID_Inscription) REFERENCES INSCRIPTION(ID_Inscription),
    FOREIGN KEY (ID_UE) REFERENCES UE(ID_UE)
);

-- ==========================================
-- 7. INDEX
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_etudiant_nom
ON ETUDIANT(Nom, Prenom);

CREATE INDEX IF NOT EXISTS idx_inscription_annee
ON INSCRIPTION(ID_Annee);

CREATE INDEX IF NOT EXISTS idx_note_inscription
ON NOTE(ID_Inscription);

CREATE INDEX IF NOT EXISTS idx_document_dossier
ON DOCUMENT(ID_Dossier);
