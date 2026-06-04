from app import create_app
from extensions import db
from models import User
from werkzeug.security import generate_password_hash

app = create_app()
with app.app_context():
    users = User.query.all()
    for user in users:
        user.password_hash = generate_password_hash('password123')
    db.session.commit()
    print("Todas las contraseñas actualizadas a 'password123'")
