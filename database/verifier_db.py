import sqlite3

connexion = sqlite3.connect("sigis.db")
curseur = connexion.cursor()

curseur.execute("""
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
    ORDER BY name;
""")

tables = curseur.fetchall()

print("Tables présentes dans sigis.db :")

for table in tables:
    print("-", table[0])

connexion.close()