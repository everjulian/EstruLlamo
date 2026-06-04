from extensions import socketio, db
from flask_socketio import emit, join_room, leave_room, disconnect
from flask import request
from models import User, Message, ConversationParticipant, UserPresence
from flask_jwt_extended import decode_token
from datetime import datetime
import functools

connected_users = {} # Maps sid to user_id
user_connection_counts = {} # Maps user_id to count

def authenticated_only(f):
    @functools.wraps(f)
    def wrapped(*args, **kwargs):
        token = request.args.get('token')
        if not token:
            disconnect()
            return False
        try:
            decoded = decode_token(token)
            user_id = int(decoded['sub'])
            kwargs['user_id'] = user_id
            return f(*args, **kwargs)
        except Exception as e:
            print("Auth error in socket:", e)
            disconnect()
            return False
    return wrapped

@socketio.on('connect')
@authenticated_only
def handle_connect(auth=None, user_id=None):
    sid = request.sid
    connected_users[sid] = user_id
    
    # Increment connection count
    user_connection_counts[user_id] = user_connection_counts.get(user_id, 0) + 1
    
    presence = UserPresence.query.filter_by(user_id=user_id).first()
    if presence:
        presence.status = 'online'
        presence.last_active = datetime.utcnow()
        db.session.commit()
    
    join_room(f"user_{user_id}")
    
    participants = ConversationParticipant.query.filter_by(user_id=user_id).all()
    for p in participants:
        join_room(f"conv_{p.conversation_id}")
        
    # Broadcast online status to others
    emit('user_status', {'user_id': user_id, 'status': 'online'}, broadcast=True, include_self=False)
    
    # Send current online users to the connecting user
    online_user_ids = list(user_connection_counts.keys())
    emit('online_users', {'users': online_user_ids})

@socketio.on('disconnect')
def handle_disconnect():
    sid = request.sid
    if sid in connected_users:
        user_id = connected_users[sid]
        del connected_users[sid]
        
        # Decrement connection count
        if user_id in user_connection_counts:
            user_connection_counts[user_id] -= 1
            if user_connection_counts[user_id] <= 0:
                del user_connection_counts[user_id]
                
                # Only broadcast offline if no more connections exist
                presence = UserPresence.query.filter_by(user_id=user_id).first()
                if presence:
                    presence.status = 'offline'
                    presence.last_active = datetime.utcnow()
                    db.session.commit()
                    
                emit('user_status', {'user_id': user_id, 'status': 'offline'}, broadcast=True)

@socketio.on('send_message')
@authenticated_only
def handle_message(data, user_id=None):
    print(f"DEBUG: handle_message called with data={data}, user_id={user_id}")
    conversation_id = data.get('conversation_id')
    content = data.get('content')
    
    if not conversation_id or not content:
        print("DEBUG: Missing conversation_id or content")
        return
        
    participant = ConversationParticipant.query.filter_by(conversation_id=conversation_id, user_id=user_id).first()
    if not participant:
        print(f"DEBUG: User {user_id} is not a participant in conversation {conversation_id}")
        return
        
    new_message = Message(
        conversation_id=conversation_id,
        sender_id=user_id,
        content=content
    )
    db.session.add(new_message)
    db.session.commit()
    print(f"DEBUG: Message {new_message.id} saved to DB")
    
    msg_dict = new_message.to_dict()
    
    print(f"DEBUG: Emitting receive_message to room conv_{conversation_id}")
    emit('receive_message', msg_dict, room=f"conv_{conversation_id}")

@socketio.on('typing')
@authenticated_only
def handle_typing(data, user_id=None):
    conversation_id = data.get('conversation_id')
    is_typing = data.get('is_typing', False)
    
    if conversation_id:
        emit('user_typing', {
            'conversation_id': conversation_id,
            'user_id': user_id,
            'is_typing': is_typing
        }, room=f"conv_{conversation_id}", include_self=False)

