import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Search, X, UserPlus } from 'lucide-react';

export default function AddParticipantModal({ isOpen, onClose, conversationId, currentParticipants, onParticipantAdded }) {
    const { api } = useAuth();
    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(false);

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
            setSearch('');
        }
    }, [isOpen, api]);

    const handleAddParticipant = async (userId) => {
        setLoading(true);
        try {
            await api.post(`/chat/conversations/${conversationId}/participants`, {
                participants: [userId]
            });
            onParticipantAdded();
            onClose();
        } catch (err) {
            console.error("Failed to add participant:", err);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    // Filter out users that are already in the group
    const currentParticipantIds = currentParticipants.map(p => p.id);
    const availableUsers = users.filter(u => !currentParticipantIds.includes(u.id));
    const filteredUsers = availableUsers.filter(u => u.username.toLowerCase().includes(search.toLowerCase()));

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
            background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
            animation: 'fadeIn 0.2s ease-out'
        }}>
            <div style={{
                background: 'var(--panel-bg)', width: '100%', maxWidth: '400px', 
                borderRadius: '20px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
                border: '1px solid var(--glass-border)'
            }}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                    <h2 style={{fontSize: '1.2rem', fontWeight: '600', color: 'var(--text-primary)'}}>Añadir Participante</h2>
                    <button onClick={onClose} style={{background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)'}}>
                        <X size={20} />
                    </button>
                </div>

                <div style={{
                    display: 'flex', alignItems: 'center', background: 'var(--bg-color-1)', 
                    borderRadius: '12px', padding: '10px 14px', marginBottom: '20px'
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

                <div style={{maxHeight: '300px', overflowY: 'auto', paddingRight: '5px'}}>
                    {filteredUsers.length === 0 ? (
                        <p style={{textAlign: 'center', color: 'var(--text-secondary)', padding: '20px 0'}}>No hay usuarios disponibles para añadir</p>
                    ) : (
                        filteredUsers.map(u => (
                            <div 
                                key={u.id}
                                onClick={() => !loading && handleAddParticipant(u.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '12px', borderRadius: '12px', cursor: 'pointer', transition: 'background 0.2s',
                                    opacity: loading ? 0.5 : 1
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-color-1)'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                            >
                                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                                    <img src={u.avatar_url} alt="Avatar" style={{width: '40px', height: '40px', borderRadius: '50%'}} />
                                    <div>
                                        <h4 style={{fontSize: '0.95rem', fontWeight: '500', color: 'var(--text-primary)'}}>{u.username}</h4>
                                        <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>{u.email}</p>
                                    </div>
                                </div>
                                <div style={{
                                    background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-color)',
                                    width: '32px', height: '32px', borderRadius: '50%', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center'
                                }}>
                                    <UserPlus size={16} />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
