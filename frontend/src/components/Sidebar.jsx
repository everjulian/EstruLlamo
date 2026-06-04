import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { LogOut, Search, MessageSquare, Plus } from 'lucide-react';
import NewChatModal from './chat/NewChatModal';

export default function Sidebar({ onSelectChat, activeChatId, refreshTrigger }) {
    const { user, api, logout } = useAuth();
    const { onlineUsers } = useSocket();
    const [conversations, setConversations] = useState([]);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchConversations = async () => {
        try {
            const res = await api.get('/chat/conversations');
            setConversations(res.data.conversations);
        } catch (err) {
            console.error("Failed to load conversations:", err);
        }
    };

    useEffect(() => {
        fetchConversations();
        const interval = setInterval(fetchConversations, 10000);
        return () => clearInterval(interval);
    }, [api, refreshTrigger]);

    const handleChatCreated = (newChatId) => {
        fetchConversations().then(() => {
            const newChat = conversations.find(c => c.id === newChatId);
            if (newChat) onSelectChat(newChat);
        });
    };

    const filteredConvs = conversations.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
    
    // Derived friends online (users from our conversations who are online)
    const friendsOnline = conversations
        .filter(c => !c.is_group && c.other_user_id && onlineUsers.has(Number(c.other_user_id)))
        .map(c => ({ id: c.other_user_id, name: c.name, avatar: c.avatar_url, conv: c }));

    return (
        <div className="sidebar" style={{display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--panel-bg)'}}>
            <div style={{padding: '24px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                    <div style={{position: 'relative'}}>
                        <img src={user.avatar_url} alt="Avatar" style={{width: '44px', height: '44px', borderRadius: '50%', background: 'var(--bg-color-1)'}} />
                        <div style={{position: 'absolute', bottom: 0, right: 0, width: '12px', height: '12px', background: '#10b981', borderRadius: '50%', border: '2px solid var(--panel-bg)'}}></div>
                    </div>
                    <div>
                        <h3 style={{fontSize: '1.05rem', fontWeight: '600', color: 'var(--text-primary)'}}>{user.username}</h3>
                        <span style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>Mi Cuenta</span>
                    </div>
                </div>
                <button onClick={logout} style={{background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', transition: 'color 0.2s'}} onMouseEnter={e => e.currentTarget.style.color = 'var(--accent-color)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                    <LogOut size={20} />
                </button>
            </div>
            
            <div style={{padding: '0 20px 15px'}}>
                <div style={{display: 'flex', alignItems: 'center', background: 'var(--bg-color-1)', borderRadius: '12px', padding: '10px 14px'}}>
                    <Search size={18} color="var(--text-secondary)" />
                    <input 
                        type="text" 
                        placeholder="Buscar chat..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', marginLeft: '10px', width: '100%', fontSize: '0.95rem'}}
                    />
                </div>
            </div>

            {/* Friends Online Section */}
            {friendsOnline.length > 0 && (
                <div style={{padding: '10px 20px'}}>
                    <h4 style={{fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '10px'}}>AMIGOS EN LÍNEA</h4>
                    <div style={{display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '10px'}}>
                        {friendsOnline.map(friend => (
                            <div key={friend.id} onClick={() => onSelectChat(friend.conv)} style={{cursor: 'pointer', textAlign: 'center', minWidth: '50px'}}>
                                <div style={{position: 'relative', display: 'inline-block'}}>
                                    <img src={friend.avatar} alt={friend.name} style={{width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover'}} />
                                    <div style={{position: 'absolute', bottom: 2, right: 2, width: '12px', height: '12px', background: '#10b981', borderRadius: '50%', border: '2px solid var(--panel-bg)'}}></div>
                                </div>
                                <p style={{fontSize: '0.75rem', color: 'var(--text-primary)', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{friend.name.split(' ')[0]}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div style={{padding: '10px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <h4 style={{fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)'}}>CHATS</h4>
                <button onClick={() => setIsModalOpen(true)} style={{background: 'none', border: 'none', color: 'var(--accent-color)', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
                    <Plus size={18} />
                </button>
            </div>

            <div style={{flex: 1, overflowY: 'auto', padding: '0 10px 20px'}}>
                {filteredConvs.map(conv => {
                    const isOnline = !conv.is_group && conv.other_user_id && onlineUsers.has(Number(conv.other_user_id));
                    return (
                        <div 
                            key={conv.id} 
                            onClick={() => onSelectChat(conv)}
                            style={{
                                padding: '12px 10px', 
                                borderRadius: '12px', 
                                cursor: 'pointer',
                                display: 'flex',
                                gap: '12px',
                                alignItems: 'center',
                                marginBottom: '2px',
                                background: activeChatId === conv.id ? 'var(--bg-color-1)' : 'transparent',
                                transition: 'background 0.2s ease'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.background = activeChatId === conv.id ? 'var(--bg-color-1)' : 'rgba(0,0,0,0.02)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = activeChatId === conv.id ? 'var(--bg-color-1)' : 'transparent'}
                        >
                            <div style={{position: 'relative'}}>
                                <img src={conv.avatar_url || `https://ui-avatars.com/api/?name=${conv.name}&background=random`} alt="Avatar" style={{width: '48px', height: '48px', borderRadius: '50%'}} />
                                {isOnline && <div style={{position: 'absolute', bottom: 0, right: 0, width: '12px', height: '12px', background: '#10b981', borderRadius: '50%', border: '2px solid var(--panel-bg)'}}></div>}
                            </div>
                            <div style={{flex: 1, overflow: 'hidden'}}>
                                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '2px'}}>
                                    <span style={{fontWeight: '600', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.95rem'}}>{conv.name}</span>
                                    {conv.last_message && (
                                        <span style={{fontSize: '0.75rem', color: 'var(--text-secondary)'}}>
                                            {new Date(conv.last_message.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </span>
                                    )}
                                </div>
                                <div style={{fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                    {conv.last_message ? conv.last_message.content : "Di hola!"}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <NewChatModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onChatCreated={handleChatCreated}
            />
        </div>
    );
}
