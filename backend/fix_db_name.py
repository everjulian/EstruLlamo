import psycopg2
import sys
sys.stdout.reconfigure(encoding='utf-8')

try:
    print("Conectando a la base de datos principal (postgres)...")
    # Conectamos a la db 'postgres' (que es la default)
    conn = psycopg2.connect("postgresql://postgres:Base25.@localhost:5432/postgres")
    conn.autocommit = True
    cur = conn.cursor()

    print("Cerrando otras conexiones a 'estrullamo '...")
    # Desconecta a pgAdmin o cualquier otro script que esté usando la base de datos
    cur.execute("""
    SELECT pg_terminate_backend(pid) 
    FROM pg_stat_activity 
    WHERE datname = 'estrullamo ' AND pid <> pg_backend_pid();
    """)
    
    print("Renombrando la base de datos...")
    # Renombra la base de datos (quitándole el espacio al final)
    cur.execute('ALTER DATABASE "estrullamo " RENAME TO estrullamo;')
    
    print("¡Base de datos renombrada exitosamente a 'estrullamo'!")
    cur.close()
    conn.close()

except Exception as e:
    print("Ocurrió un error:")
    print(repr(e))
