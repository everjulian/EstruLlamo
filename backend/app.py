"""
ARCHIVO PRINCIPAL DEL BACKEND (app.py)
--------------------------------------
Puse esto aquí porque centraliza toda la configuración del servidor en un solo punto (Factory Pattern).
Esto inicializa Flask, la BD (SQLAlchemy), la autenticación segura (JWT), y WebSockets (Socket.IO).
Al separar `routes` en blueprints, mantenemos un código escalable y profesional.
"""
from flask import Flask
from config import Config
from extensions import db, jwt, socketio, cors

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": "*"}})
    socketio.init_app(app, cors_allowed_origins="*")

    # Register blueprints
    from routes.auth import auth_bp
    from routes.chat import chat_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(chat_bp, url_prefix='/api/chat')

    # Import socket events to register them
    from sockets import events

    return app

if __name__ == '__main__':
    app = create_app()
    socketio.run(app, debug=True, host='0.0.0.0', port=5000, allow_unsafe_werkzeug=True)
