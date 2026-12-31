
PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

-- ==========================================
-- 1. ROLES
-- ==========================================

INSERT OR IGNORE INTO ROLE
(ID_Role, Libelle_Role)
VALUES
(1, 'Administrateur'),
(2, 'Scolarite'),
(3, 'Enseignant'),
(4, 'Etudiant');

-- ==========================================
-- 2. UTILISATEURS
-- ==========================================

INSERT OR IGNORE INTO UTILISATEUR
(ID_Utilisateur, Nom_Utilisateur, Mot_De_Passe,
 Nom_Complet, Email, Actif, ID_Role)
VALUES
(1, 'jdupont', 'hash_mdp_enseignant',
 'Jean Dupont', 'j.dupont@exemple.fr', 1, 3),
(2, 'admin', 'hash_mdp_admin',
 'Administrateur SIGIS', 'admin@exemple.fr', 1, 1);

-- ==========================================
-- 3. ANNEE ACADEMIQUE
-- ==========================================

INSERT OR IGNORE INTO ANNEE_ACADEMIQUE
(ID_Annee, Libelle, Date_Debut, Date_Fin, Cloturee)
VALUES
(1, '2026-2027', '2026-09-01', '2027-06-30', 0);

-- ==========================================
-- 4. FORMATIONS
-- ==========================================

INSERT OR IGNORE INTO FORMATION
(ID_Formation, Code_Formation, Libelle, Niveau)
VALUES
(1, 'ITT', 'Ingenierie des Travaux de Telecommunications', 'Licence'),
(2, 'IR', 'Ingenierie des Reseaux', 'Licence'),
(3, 'INFO', 'Informatique', 'Licence');

-- ==========================================
-- 5. UE
-- ==========================================

INSERT OR IGNORE INTO UE
(ID_UE, Code_UE, Libelle, Credits)
VALUES
(1, 'UE101', 'Algorithmique', 6),
(2, 'UE102', 'Mathematiques', 6);

-- ==========================================
-- 6. FORMATION_UE
-- ==========================================

INSERT OR IGNORE INTO FORMATION_UE
(ID_Formation, ID_UE)
VALUES
(1, 1),
(1, 2);

-- ==========================================
-- 7. ADMISSION
-- ==========================================

INSERT OR IGNORE INTO ADMISSION
(ID_Admission, Date_Candidature, Statut, Mention, ID_Formation)
VALUES
(1, '2026-06-15', 'ACCEPTEE', 'Bien', 1);

-- ==========================================
-- 8. ETUDIANT
-- ==========================================

INSERT OR IGNORE INTO ETUDIANT
(ID_Etudiant, Numero_Etudiant, Nom, Prenom,
 Date_Naissance, Sexe, Adresse, Telephone, Email, ID_Admission)
VALUES
(1, 'ETU2026001', 'Martin', 'Claire',
 '2007-03-12', 'F', '12 rue des Ecoles, Dakar',
 '0600000000', 'claire.martin@exemple.fr', 1);

-- ==========================================
-- 9. DOSSIER ETUDIANT
-- ==========================================

INSERT OR IGNORE INTO DOSSIER_ETUDIANT
(ID_Dossier, Date_Creation, Statut_Dossier, ID_Etudiant)
VALUES
(1, '2026-07-01', 'VALIDE', 1);

-- ==========================================
-- 10. DOCUMENT
-- ==========================================

INSERT OR IGNORE INTO DOCUMENT
(ID_Document, Type_Document, Chemin_Fichier, Date_Depot, ID_Dossier)
VALUES
(1, 'CNI', '/docs/cni_etu2026001.pdf', '2026-07-01', 1);

-- ==========================================
-- 11. INSCRIPTION
-- ==========================================

INSERT OR IGNORE INTO INSCRIPTION
(ID_Inscription, Date_Inscription, Type_Inscription,
 Statut, ID_Etudiant, ID_Annee, ID_Formation)
VALUES
(1, '2026-09-10', 'PREMIERE', 'VALIDEE', 1, 1, 1);

-- ==========================================
-- 12. INSCRIPTION UE
-- ==========================================

INSERT OR IGNORE INTO INSCRIPTION_UE
(ID_Inscription, ID_UE)
VALUES
(1, 1),
(1, 2);

-- ==========================================
-- 13. PAIEMENT
-- ==========================================

INSERT OR IGNORE INTO PAIEMENT
(ID_Paiement, Montant, Date_Paiement,
 Mode_Paiement, Statut_Paiement, ID_Inscription)
VALUES
(1, 250.00, '2026-09-10', 'VIREMENT', 'PAYE', 1);

-- ==========================================
-- 14. NOTE
-- ==========================================

INSERT OR IGNORE INTO NOTE
(ID_Note, Valeur_Note, Session, Date_Saisie,
 ID_Inscription, ID_UE, ID_Utilisateur)
VALUES
(1, 14.50, 'NORMALE', '2026-12-20', 1, 1, 1);

COMMIT;
