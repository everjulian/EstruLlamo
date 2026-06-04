import psycopg2
import sys
sys.stdout.reconfigure(encoding='utf-8')

try:
    print("Conectando a estrullamo...")
    conn = psycopg2.connect("postgresql://postgres:Base25.@localhost:5432/estrullamo%20")
    cur = conn.cursor()
    cur.execute("SELECT email FROM users;")
    users = cur.fetchall()
    print("Usuarios encontrados:", [u[0] for u in users])
    conn.close()
except Exception as e:
    print("ERROR:")
    print(repr(e))
