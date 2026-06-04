/*
 * VENTANA CENTRAL DEL CHAT (ChatWindow.jsx)
 * -----------------------------------------
 * Puse la lógica más compleja de WebSockets en este archivo porque es el responsable 
 * de renderizar la conversación activa en tiempo real.
 * Aquí manejamos el envío/recepción (Socket.IO), el indicador de "escribiendo...", 
 * y la integración del emoji-picker-react.
 */
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { Send, Smile, Paperclip, MoreVertical } from 'lucide-react';
import ChatDetails from './ChatDetails';

import EmojiPicker from 'emoji-picker-react';

export default function ChatWindow({ chat, onLeaveGroup }) {
    const { user, api } = useAuth();
    const { socket, onlineUsers } = useSocket();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [typingUser, setTypingUser] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleEmojiClick = (emojiObject) => {
        setNewMessage(prev => prev + emojiObject.emoji);
    };

    // ... keeping the rest the same until input area
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await api.get(`/chat/conversations/${chat.id}/messages`);
                setMessages(res.data.messages);
                setTimeout(scrollToBottom, 100);
            } catch (err) {
                console.error("Failed to load messages", err);
            }
        };
        fetchMessages();
    }, [chat.id, api]);

    useEffect(() => {
        if (!socket) return;

        const handleReceiveMessage = (msg) => {
            if (msg.conversation_id === chat.id) {
                setMessages((prev) => [...prev, msg]);
                scrollToBottom();
            }
        };

        const handleUserTyping = (data) => {
            if (data.conversation_id === chat.id && data.user_id !== user.id) {
                if (data.is_typing) {
                    setTypingUser(data.user_id); // In a real app, resolve ID to name
                } else {
                    setTypingUser(null);
                }
            }
        };

        socket.on('receive_message', handleReceiveMessage);
        socket.on('user_typing', handleUserTyping);

        return () => {
            socket.off('receive_message', handleReceiveMessage);
            socket.off('user_typing', handleUserTyping);
        };
    }, [socket, chat.id, user.id]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket) return;

        socket.emit('send_message', {
            conversation_id: chat.id,
            content: newMessage
        });

        socket.emit('typing', { conversation_id: chat.id, is_typing: false });
        setNewMessage('');
    };

    const handleTyping = (e) => {
        setNewMessage(e.target.value);
        if (!socket) return;

        if (!isTyping) {
            setIsTyping(true);
            socket.emit('typing', { conversation_id: chat.id, is_typing: true });
        }

        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            socket.emit('typing', { conversation_id: chat.id, is_typing: false });
        }, 1500);
    };

    const isUserOnline = chat.other_user_id ? onlineUsers.has(Number(chat.other_user_id)) : false;

    // Local States for Right Panel Features
    const [searchQuery, setSearchQuery] = useState('');
    const [chatColor, setChatColor] = useState(() => localStorage.getItem(`chat_color_${chat.id}`) || 'var(--accent-color)');
    const [isMuted, setIsMuted] = useState(() => localStorage.getItem(`chat_muted_${chat.id}`) === 'true');
    const [clearedAt, setClearedAt] = useState(() => {
        const val = localStorage.getItem(`chat_cleared_${chat.id}`);
        return val ? parseInt(val, 10) : 0;
    });

    // Handlers for Right Panel Features
    const handleMuteToggle = () => {
        const newMuted = !isMuted;
        setIsMuted(newMuted);
        localStorage.setItem(`chat_muted_${chat.id}`, newMuted.toString());
    };

    const handleColorChange = (color) => {
        setChatColor(color);
        localStorage.setItem(`chat_color_${chat.id}`, color);
    };

    const handleClearChat = () => {
        const now = Date.now();
        setClearedAt(now);
        localStorage.setItem(`chat_cleared_${chat.id}`, now.toString());
    };

    // Filtering Messages (Soft Delete + Search)
    const filteredMessages = messages.filter(msg => {
        const msgTime = new Date(msg.created_at).getTime();
        // 1. Soft delete filter
        if (msgTime < clearedAt) return false;
        // 2. Search filter
        if (searchQuery && !msg.content.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        return true;
    });

    return (
        <div style={{'--accent-color': chatColor, display: 'flex', flex: 1, overflow: 'hidden'}}>
            <div className="chat-area">
                {/* Header */}
                <div style={{
                    padding: '20px', 
                    borderBottom: '1px solid rgba(0,0,0,0.05)', 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'var(--panel-bg)',
                    zIndex: 10
                }}>
                    <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                        <img src={chat.avatar_url || `https://ui-avatars.com/api/?name=${chat.name}&background=random`} alt="Avatar" style={{width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover'}} />
                        <div>
                            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                                <h3 style={{fontSize: '1.15rem', fontWeight: '600', color: 'var(--text-primary)'}}>{chat.name}</h3>
                                {isMuted && <span title="Silenciado" style={{fontSize: '0.8rem'}}>🔇</span>}
                            </div>
                            {!chat.is_group && (
                                <span style={{fontSize: '0.85rem', color: isUserOnline ? '#10b981' : 'var(--text-secondary)'}}>
                                    {isUserOnline ? 'En línea' : 'Desconectado'}
                                </span>
                            )}
                        </div>
                    </div>
                    <button onClick={() => setShowDetails(!showDetails)} style={{background: 'none', border: 'none', color: showDetails ? 'var(--accent-color)' : 'var(--text-secondary)', cursor: 'pointer', padding: '5px', transition: 'color 0.2s'}} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={e => e.currentTarget.style.color = showDetails ? 'var(--accent-color)' : 'var(--text-secondary)'}>
                        <MoreVertical size={24} />
                    </button>
                </div>

                {/* Messages List */}
                <div style={{flex: 1, padding: '20px 30px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px', background: 'var(--bg-color-1)'}}>
                    {filteredMessages.length === 0 && (
                        <div style={{textAlign: 'center', color: 'var(--text-secondary)', marginTop: '20px'}}>
                            {searchQuery ? 'No se encontraron mensajes' : 'No hay mensajes en este chat'}
                        </div>
                    )}
                    {filteredMessages.map((msg, index) => {
                        const isMine = msg.sender_id === user.id;
                        return (
                            <div key={index} style={{
                                alignSelf: isMine ? 'flex-end' : 'flex-start',
                                maxWidth: '70%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: isMine ? 'flex-end' : 'flex-start',
                                marginBottom: '5px'
                            }}>
                                {!isMine && chat.is_group && (
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '12px', marginBottom: '4px', fontWeight: '500' }}>
                                        {msg.sender_name}
                                    </span>
                                )}
                                <div className="chat-bubble-enter"
                                style={{
                                    background: isMine ? 'var(--accent-color)' : 'white',
                                    color: isMine ? 'white' : 'var(--text-primary)',
                                    padding: '12px 18px',
                                    borderRadius: isMine ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                                    fontSize: '0.95rem',
                                    lineHeight: '1.4'
                                }}>
                                    {msg.content}
                                </div>
                                <span style={{fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px'}}>
                                    {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                        );
                    })}
                    {typingUser && (
                        <div style={{alignSelf: 'flex-start', color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic'}}>
                            Escribiendo...
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={{padding: '20px 30px', background: 'var(--panel-bg)', borderTop: '1px solid rgba(0,0,0,0.05)', position: 'relative'}}>
                    {showEmojiPicker && (
                        <div style={{ position: 'absolute', bottom: '100%', left: '30px', zIndex: 50, marginBottom: '10px' }}>
                            <EmojiPicker onEmojiClick={handleEmojiClick} theme="light" />
                        </div>
                    )}
                    <form onSubmit={handleSendMessage} style={{
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '12px',
                        background: 'var(--bg-color-1)',
                        padding: '10px 15px',
                        borderRadius: '30px',
                    }}>
                        <button type="button" onClick={() => setShowEmojiPicker(!showEmojiPicker)} style={{background: 'none', border: 'none', color: showEmojiPicker ? 'var(--accent-color)' : 'var(--text-secondary)', cursor: 'pointer', padding: '5px'}}>
                            <Smile size={22} />
                        </button>
                        <button type="button" style={{background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '5px'}}>
                            <Paperclip size={22} />
                        </button>
                        <input 
                            type="text" 
                            placeholder="Escribe un mensaje..." 
                            value={newMessage}
                            onChange={handleTyping}
                            style={{
                                flex: 1, 
                                background: 'transparent', 
                                border: 'none', 
                                outline: 'none', 
                                color: 'var(--text-primary)', 
                                fontSize: '1rem',
                                padding: '0 10px'
                            }}
                        />
                        <button type="submit" disabled={!newMessage.trim()} style={{
                            background: newMessage.trim() ? 'var(--accent-color)' : 'var(--bg-color-2)', 
                            border: 'none', 
                            color: 'white', 
                            cursor: newMessage.trim() ? 'pointer' : 'not-allowed', 
                            padding: '12px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s ease',
                            transform: newMessage.trim() ? 'scale(1.05)' : 'scale(1)'
                        }}>
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            </div>
            
            {showDetails && (
                <ChatDetails 
                    chat={chat} 
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    chatColor={chatColor}
                    onColorChange={handleColorChange}
                    isMuted={isMuted}
                    onMuteToggle={handleMuteToggle}
                    onClearChat={handleClearChat}
                    onLeaveGroup={onLeaveGroup}
                />
            )}
        </div>
    );
}
