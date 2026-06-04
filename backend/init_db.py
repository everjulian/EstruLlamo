import psycopg2
import sys
import os

sys.stdout.reconfigure(encoding='utf-8')

try:
    print("Conectando a estrullamo...")
    conn = psycopg2.connect("postgresql://postgres:Base25.@localhost:5432/estrullamo")
    conn.autocommit = True
    cur = conn.cursor()

    seed_path = os.path.join(os.path.dirname(__file__), '..', 'database', 'seed.sql')
    
    print("Ejecutando seed.sql...")
    with open(seed_path, 'r', encoding='utf-8') as f:
        cur.execute(f.read())

    print("¡Datos de prueba insertados correctamente!")
    cur.close()
    conn.close()

except Exception as e:
    print("Error:", repr(e))
