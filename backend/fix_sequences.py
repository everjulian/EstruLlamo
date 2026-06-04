import psycopg2
import sys
sys.stdout.reconfigure(encoding='utf-8')

try:
    print("Conectando a estrullamo para arreglar secuencias...")
    conn = psycopg2.connect("postgresql://postgres:Base25.@localhost:5432/estrullamo")
    conn.autocommit = True
    cur = conn.cursor()

    cur.execute("SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));")
    cur.execute("SELECT setval('conversations_id_seq', (SELECT MAX(id) FROM conversations));")
    cur.execute("SELECT setval('messages_id_seq', (SELECT MAX(id) FROM messages));")

    print("¡Secuencias arregladas correctamente!")
    cur.close()
    conn.close()

except Exception as e:
    print("Error:", repr(e))
