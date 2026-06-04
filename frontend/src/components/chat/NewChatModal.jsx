import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Search, X, Users, User as UserIcon, Check } from 'lucide-react';

export default function NewChatModal({ isOpen, onClose, onChatCreated }) {
    const { api } = useAuth();
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);
    
    // Group states
    const [tab, setTab] = useState('private'); // 'private' or 'group'
    const [groupName, setGroupName] = useState('');
    const [selectedUsers, setSelectedUsers] = useState([]);

    useEffect(() => {
        if (isOpen) {
            const fetchUsers = async () => {
                try {
                    const res = await api.get('/auth/users');
                    setUsers(res.data.users);
                } catch (err) {
                    console.error("Failed to load users:", err);
                }
            };
            fetchUsers();
            
            // Reset states when opening
            setTab('private');
            setGroupName('');
            setSelectedUsers([]);
            setSearch('');
        }
    }, [isOpen, api]);

    const handleCreateChat = async (userId = null) => {
        setLoading(true);
        try {
            const payload = tab === 'private' ? {
                is_group: false,
                participants: [userId]
            } : {
                is_group: true,
                name: groupName || 'Nuevo Grupo',
                participants: selectedUsers
            };
            
            const res = await api.post('/chat/conversations', payload);
            onChatCreated(res.data.conversation_id);
            onClose();
        } catch (err) {
            console.error("Failed to create chat:", err);
        } finally {
            setLoading(false);
        }
    };

    const toggleUserSelection = (userId) => {
        setSelectedUsers(prev => 
            prev.includes(userId) 
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    if (!isOpen) return null;

    const filteredUsers = users.filter(u => u.username.toLowerCase().includes(search.toLowerCase()));

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
            background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
            animation: 'fadeIn 0.2s ease-out'
        }}>
            <div style={{
                background: 'var(--panel-bg)', width: '100%', maxWidth: '450px', 
                borderRadius: '20px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                border: '1px solid var(--glass-border)'
            }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                    <h2 style={{fontSize: '1.2rem', fontWeight: '600', color: 'var(--text-primary)'}}>Nueva Conversación</h2>
                    <button onClick={onClose} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)'}}>
                        <X size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div style={{display: 'flex', background: 'var(--bg-color-1)', borderRadius: '12px', padding: '4px', marginBottom: '20px'}}>
                    <button 
                        onClick={() => setTab('private')}
                        style={{
                            flex: 1, padding: '10px', borderRadius: '8px', border: 'none', 
                            background: tab === 'private' ? 'var(--panel-bg)' : 'transparent',
                            color: tab === 'private' ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: tab === 'private' ? '600' : '500',
                            cursor: 'pointer', transition: 'all 0.2s',
                            boxShadow: tab === 'private' ? '0 2px 5px rgba(0,0,0,0.05)' : 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                        }}
                    >
                        <UserIcon size={16} /> Privado
                    </button>
                    <button 
                        onClick={() => setTab('group')}
                        style={{
                            flex: 1, padding: '10px', borderRadius: '8px', border: 'none', 
                            background: tab === 'group' ? 'var(--panel-bg)' : 'transparent',
                            color: tab === 'group' ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: tab === 'group' ? '600' : '500',
                            cursor: 'pointer', transition: 'all 0.2s',
                            boxShadow: tab === 'group' ? '0 2px 5px rgba(0,0,0,0.05)' : 'none',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                        }}
                    >
                        <Users size={16} /> Grupo
                    </button>
                </div>

                {tab === 'group' && (
                    <div style={{marginBottom: '15px'}}>
                        <input 
                            type="text" 
                            placeholder="Nombre del grupo..." 
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                            style={{
                                background: 'var(--bg-color-1)', border: '1px solid rgba(0,0,0,0.05)', 
                                outline: 'none', color: 'var(--text-primary)', width: '100%',
                                padding: '12px 14px', borderRadius: '12px', fontSize: '0.95rem'
                            }}
                        />
                    </div>
                )}

                <div style={{
                    display: 'flex', alignItems: 'center', background: 'var(--bg-color-1)', 
                    borderRadius: '12px', padding: '10px 14px', marginBottom: '15px'
                }}>
                    <Search size={18} color="var(--text-secondary)" />
                    <input 
                        type="text" 
                        placeholder="Buscar por nombre..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', marginLeft: '10px', width: '100%'}}
                    />
                </div>

                <div style={{maxHeight: '250px', overflowY: 'auto', paddingRight: '5px'}}>
                    {filteredUsers.length === 0 ? (
                        <p style={{textAlign: 'center', color: 'var(--text-secondary)', padding: '20px 0'}}>No se encontraron usuarios</p>
                    ) : (
                        filteredUsers.map(u => {
                            const isSelected = selectedUsers.includes(u.id);
                            return (
                                <div 
                                    key={u.id}
                                    onClick={() => {
                                        if (loading) return;
                                        if (tab === 'private') {
                                            handleCreateChat(u.id);
                                        } else {
                                            toggleUserSelection(u.id);
                                        }
                                    }}
                                    style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
                                        padding: '10px', borderRadius: '12px', cursor: 'pointer', 
                                        transition: 'background 0.2s', opacity: loading ? 0.5 : 1,
                                        background: isSelected && tab === 'group' ? 'rgba(99, 102, 241, 0.1)' : 'transparent'
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isSelected || tab === 'private') e.currentTarget.style.background = 'var(--bg-color-1)';
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!isSelected || tab === 'private') e.currentTarget.style.background = 'transparent';
                                    }}
                                >
                                    <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                                        <img src={u.avatar_url} alt="Avatar" style={{width: '40px', height: '40px', borderRadius: '50%'}} />
                                        <div>
                                            <h4 style={{fontSize: '0.95rem', fontWeight: '500', color: 'var(--text-primary)'}}>{u.username}</h4>
                                            <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>{u.email}</p>
                                        </div>
                                    </div>
                                    {tab === 'group' && (
                                        <div style={{
                                            width: '22px', height: '22px', borderRadius: '50%', 
                                            border: `2px solid ${isSelected ? 'var(--accent-color)' : 'var(--text-secondary)'}`,
                                            background: isSelected ? 'var(--accent-color)' : 'transparent',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            {isSelected && <Check size={14} color="white" />}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>

                {tab === 'group' && (
                    <button 
                        onClick={() => handleCreateChat()}
                        disabled={selectedUsers.length === 0 || loading}
                        style={{
                            width: '100%', padding: '14px', borderRadius: '12px', marginTop: '15px',
                            background: selectedUsers.length > 0 ? 'var(--accent-color)' : 'var(--bg-color-2)',
                            color: 'white', border: 'none', fontWeight: '600', cursor: selectedUsers.length > 0 ? 'pointer' : 'not-allowed',
                            transition: 'all 0.2s'
                        }}
                    >
                        {loading ? 'Creando...' : `Crear Grupo (${selectedUsers.length})`}
                    </button>
                )}
            </div>
        </div>
    );
}
