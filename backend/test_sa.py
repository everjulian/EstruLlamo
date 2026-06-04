from app import create_app
from extensions import db
import sys

sys.stdout.reconfigure(encoding='utf-8')
app = create_app()
with app.app_context():
    try:
        from sqlalchemy import text
        db.session.execute(text('SELECT 1'))
        print("SUCCESS")
    except Exception as e:
        print("ERROR:")
        print(repr(e.orig) if hasattr(e, 'orig') else repr(e))
