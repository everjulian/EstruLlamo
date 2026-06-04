from flask import Blueprint, request, jsonify
from extensions import db
from models import User, UserPresence
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import datetime

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if not username or not email or not password:
        return jsonify({'message': 'Missing data'}), 400

    if User.query.filter_by(username=username).first() or User.query.filter_by(email=email).first():
        return jsonify({'message': 'User already exists'}), 400

    new_user = User(
        username=username,
        email=email,
        avatar_url=f"https://api.dicebear.com/7.x/avataaars/svg?seed={username}"
    )
    new_user.set_password(password)
    
    db.session.add(new_user)
    db.session.commit()

    # Create presence record
    presence = UserPresence(user_id=new_user.id)
    db.session.add(presence)
    
    # Auto-join global group (Conversation ID 2)
    from models import ConversationParticipant
    group_participation = ConversationParticipant(
        conversation_id=2,
        user_id=new_user.id
    )
    db.session.add(group_participation)
    db.session.commit()

    access_token = create_access_token(identity=str(new_user.id), expires_delta=datetime.timedelta(days=7))
    return jsonify({
        'message': 'User created',
        'token': access_token,
        'user': new_user.to_dict()
    }), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({'message': 'Invalid credentials'}), 401

    access_token = create_access_token(identity=str(user.id), expires_delta=datetime.timedelta(days=7))
    return jsonify({
        'message': 'Login successful',
        'token': access_token,
        'user': user.to_dict()
    }), 200

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)
    if not user:
        return jsonify({'message': 'User not found'}), 404
    return jsonify({'user': user.to_dict()}), 200

@auth_bp.route('/users', methods=['GET'])
@jwt_required()
def get_users():
    current_user_id = int(get_jwt_identity())
    # Return all users except the current one (for starting new chats)
    users = User.query.filter(User.id != current_user_id).all()
    return jsonify({'users': [u.to_dict() for u in users]}), 200
