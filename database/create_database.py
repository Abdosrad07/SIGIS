
import sqlite3
from pathlib import Path

# Chemins des fichiers
DOSSIER = Path(__file__).parent
DB_PATH = DOSSIER / "sigis.db"
SCHEMA_PATH = DOSSIER / "scolarite.sql"
DATA_PATH = DOSSIER / "test_data.sql"


def initialiser_base():
    # Ne jamais écraser une base existante
    if DB_PATH.exists():
        print("La base de données existe déjà.")
        print("Aucune modification effectuée.")
        return

    connexion = None

    try:
        # Vérifier la présence des scripts SQL
        if not SCHEMA_PATH.exists() or not DATA_PATH.exists():
            raise FileNotFoundError(
                "Fichier SQL de structure ou de données introuvable."
            )

        connexion = sqlite3.connect(DB_PATH)
        connexion.execute("PRAGMA foreign_keys = ON")

        # Création des tables
        schema = SCHEMA_PATH.read_text(encoding="utf-8")
        connexion.executescript(schema)

        # Insertion des données de test
        donnees = DATA_PATH.read_text(encoding="utf-8")
        connexion.executescript(donnees)

        # Vérification de l'intégrité
        resultat = connexion.execute(
            "PRAGMA integrity_check"
        ).fetchone()[0]

        if resultat != "ok":
            raise sqlite3.DatabaseError(
                "Échec de la vérification d'intégrité."
            )

        # Vérification des clés étrangères
        erreurs = connexion.execute(
            "PRAGMA foreign_key_check"
        ).fetchall()

        if erreurs:
            raise sqlite3.IntegrityError(
                f"Erreurs de clés étrangères : {erreurs}"
            )

        nombre_tables = connexion.execute(
            """
            SELECT COUNT(*)
            FROM sqlite_master
            WHERE type = 'table'
            AND name NOT LIKE 'sqlite_%'
            """
        ).fetchone()[0]

        print("Initialisation terminée avec succès.")
        print(f"Nombre de tables : {nombre_tables}")
        print("Intégrité : OK")
        print("Clés étrangères : OK")

    except Exception as erreur:
        if connexion:
            connexion.close()
            connexion = None

        # Supprimer uniquement la base créée par cette tentative
        if DB_PATH.exists():
            DB_PATH.unlink()

        print("Erreur lors de l'initialisation :", erreur)

    finally:
        if connexion:
            connexion.close()


if __name__ == "__main__":
    initialiser_base()
