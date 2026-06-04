"""
CONTROLADOR DE CHAT Y GRUPOS (chat.py)
--------------------------------------
Puse estas rutas separadas para manejar toda la lógica de obtención de mensajes,
creación de conversaciones y las funciones avanzadas de los grupos (añadir participantes y salir).
Usamos @jwt_required para garantizar que nadie sin token válido pueda acceder a chats ajenos.
"""
from flask import Blueprint, request, jsonify
from extensions import db
from models import User, Conversation, ConversationParticipant, Message
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_, and_

chat_bp = Blueprint('chat', __name__)

@chat_bp.route('/conversations', methods=['GET'])
@jwt_required()
def get_conversations():
    current_user_id = int(get_jwt_identity())
    
    # Get all conversation participants for this user
    participants = ConversationParticipant.query.filter_by(user_id=current_user_id).all()
    conv_ids = [p.conversation_id for p in participants]
    
    conversations = Conversation.query.filter(Conversation.id.in_(conv_ids)).all()
    
    result = []
    for conv in conversations:
        # Get last message
        last_message = Message.query.filter_by(conversation_id=conv.id).order_by(Message.created_at.desc()).first()
        
        # Get participants details (if private chat, find the other user's name/avatar)
        other_user = None
        if not conv.is_group:
            other_p = ConversationParticipant.query.filter(
                and_(ConversationParticipant.conversation_id == conv.id, ConversationParticipant.user_id != current_user_id)
            ).first()
            if other_p:
                other_user = User.query.get(other_p.user_id)
        
        unread_count = 0 # To be implemented properly later
        
        result.append({
            'id': conv.id,
            'is_group': conv.is_group,
            'name': conv.name if conv.is_group else (other_user.username if other_user else "Unknown"),
            'avatar_url': other_user.avatar_url if (other_user and not conv.is_group) else None, # Future: group avatars
            'other_user_id': other_user.id if other_user else None,
            'last_message': last_message.to_dict() if last_message else None,
            'unread_count': unread_count
        })
        
    return jsonify({'conversations': result}), 200

@chat_bp.route('/conversations', methods=['POST'])
@jwt_required()
def create_conversation():
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    
    is_group = data.get('is_group', False)
    participant_ids = data.get('participants', [])
    name = data.get('name', '')
    
    if not participant_ids:
        return jsonify({'message': 'No participants provided'}), 400
        
    if current_user_id not in participant_ids:
        participant_ids.append(current_user_id)
        
    if not is_group and len(participant_ids) == 2:
        # Check if private conversation already exists
        p1, p2 = participant_ids
        # Find conversations where both are participants and is_group is false
        # This is a bit complex in SQL, simpler approach:
        convs_user1 = set([p.conversation_id for p in ConversationParticipant.query.filter_by(user_id=p1).all()])
        convs_user2 = set([p.conversation_id for p in ConversationParticipant.query.filter_by(user_id=p2).all()])
        common_convs = convs_user1.intersection(convs_user2)
        
        for cid in common_convs:
            c = Conversation.query.get(cid)
            if not c.is_group:
                return jsonify({'message': 'Conversation exists', 'conversation_id': c.id}), 200

    new_conv = Conversation(is_group=is_group, name=name)
    db.session.add(new_conv)
    db.session.commit()
    
    for pid in participant_ids:
        cp = ConversationParticipant(conversation_id=new_conv.id, user_id=pid)
        db.session.add(cp)
        
    db.session.commit()
    
    return jsonify({'message': 'Conversation created', 'conversation_id': new_conv.id}), 201

@chat_bp.route('/conversations/<int:conversation_id>/messages', methods=['GET'])
@jwt_required()
def get_messages(conversation_id):
    current_user_id = int(get_jwt_identity())
    
    # Verify participation
    participant = ConversationParticipant.query.filter_by(conversation_id=conversation_id, user_id=current_user_id).first()
    if not participant:
        return jsonify({'message': 'Not authorized'}), 403
        
    messages = Message.query.filter_by(conversation_id=conversation_id).order_by(Message.created_at.asc()).all()
    
    return jsonify({'messages': [m.to_dict() for m in messages]}), 200

@chat_bp.route('/conversations/<int:conversation_id>/participants', methods=['GET'])
@jwt_required()
def get_participants(conversation_id):
    current_user_id = int(get_jwt_identity())
    
    # Verify participation
    participant = ConversationParticipant.query.filter_by(conversation_id=conversation_id, user_id=current_user_id).first()
    if not participant:
        return jsonify({'message': 'Not authorized'}), 403
        
    participants_rows = ConversationParticipant.query.filter_by(conversation_id=conversation_id).all()
    users = []
    for p in participants_rows:
        user = User.query.get(p.user_id)
        if user:
            users.append(user.to_dict())
            
    return jsonify({'participants': users}), 200

@chat_bp.route('/conversations/<int:conversation_id>/participants', methods=['POST'])
@jwt_required()
def add_participants(conversation_id):
    current_user_id = int(get_jwt_identity())
    data = request.get_json()
    new_user_ids = data.get('participants', [])
    
    if not new_user_ids:
        return jsonify({'message': 'No participants provided'}), 400
        
    conv = Conversation.query.get(conversation_id)
    if not conv or not conv.is_group:
        return jsonify({'message': 'Not a valid group conversation'}), 400
        
    # Verify current user is part of group
    participant = ConversationParticipant.query.filter_by(conversation_id=conversation_id, user_id=current_user_id).first()
    if not participant:
        return jsonify({'message': 'Not authorized'}), 403
        
    added = 0
    for uid in new_user_ids:
        exists = ConversationParticipant.query.filter_by(conversation_id=conversation_id, user_id=uid).first()
        if not exists:
            cp = ConversationParticipant(conversation_id=conversation_id, user_id=uid)
            db.session.add(cp)
            added += 1
            
    if added > 0:
        db.session.commit()
        
    return jsonify({'message': f'Added {added} participants'}), 200

@chat_bp.route('/conversations/<int:conversation_id>/leave', methods=['DELETE'])
@jwt_required()
def leave_group(conversation_id):
    current_user_id = int(get_jwt_identity())
    
    conv = Conversation.query.get(conversation_id)
    if not conv or not conv.is_group:
        return jsonify({'message': 'Not a valid group conversation'}), 400
        
    participant = ConversationParticipant.query.filter_by(conversation_id=conversation_id, user_id=current_user_id).first()
    if not participant:
        return jsonify({'message': 'Not a participant'}), 400
        
    db.session.delete(participant)
    db.session.commit()
    
    # Check if anyone is left in the group
    remaining = ConversationParticipant.query.filter_by(conversation_id=conversation_id).count()
    if remaining == 0:
        db.session.delete(conv)
        db.session.commit()
        return jsonify({'message': 'Left group, group deleted since empty'}), 200
        
    return jsonify({'message': 'Left group successfully'}), 200
