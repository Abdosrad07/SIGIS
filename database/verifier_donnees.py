
import sqlite3

connexion = sqlite3.connect("sigis.db")
curseur = connexion.cursor()

# Vérification du contenu des principales tables
tables = [
    "ROLE",
    "UTILISATEUR",
    "ANNEE_ACADEMIQUE",
    "FORMATION",
    "UE",
    "ADMISSION",
    "ETUDIANT",
    "DOSSIER_ETUDIANT",
    "DOCUMENT",
    "INSCRIPTION",
    "INSCRIPTION_UE",
    "PAIEMENT",
    "NOTE"
]

print("=== VERIFICATION DES DONNEES SIGIS ===\n")

for table in tables:
    curseur.execute(f"SELECT COUNT(*) FROM {table}")
    nombre = curseur.fetchone()[0]
    print(f"{table} : {nombre} enregistrement(s)")

# Afficher les étudiants
print("\n=== LISTE DES ETUDIANTS ===")

curseur.execute("""
    SELECT ID_Etudiant, Numero_Etudiant, Nom, Prenom
    FROM ETUDIANT
""")

for etudiant in curseur.fetchall():
    print(etudiant)

connexion.close()
