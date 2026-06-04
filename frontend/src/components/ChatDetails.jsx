/*
 * PANEL DE DETALLES DEL CHAT / GRUPO (ChatDetails.jsx)
 * ----------------------------------------------------
 * Puse todo lo referente a configuraciones de chat en este componente lateral (Right Panel).
 * Aquí se concentra la lógica de ver participantes de un grupo, 
 * buscar a quién añadir o salir de un grupo de forma segura.
 * Es mejor separarlo de ChatWindow para mantener el código limpio.
 */
import { useState, useEffect } from 'react';
import { Bell, BellOff, Ban, Search, Palette, Trash2, Users, UserPlus, LogOut } from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import { useAuth } from '../contexts/AuthContext';
import AddParticipantModal from './chat/AddParticipantModal';

export default function ChatDetails({ 
    chat, 
    searchQuery, 
    setSearchQuery, 
    chatColor, 
    onColorChange,
    isMuted,
    onMuteToggle,
    onClearChat,
    onLeaveGroup
}) {
    const { api } = useAuth();
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);
    const [isAddParticipantOpen, setIsAddParticipantOpen] = useState(false);
    const [participants, setParticipants] = useState([]);

    useEffect(() => {
        if (chat && chat.is_group) {
            const fetchParticipants = async () => {
                try {
                    const res = await api.get(`/chat/conversations/${chat.id}/participants`);
                    setParticipants(res.data.participants);
                } catch (err) {
                    console.error("Failed to load participants:", err);
                }
            };
            fetchParticipants();
        }
    }, [chat, api]);

    const THEME_COLORS = [
        '#6366f1', // Indigo (default)
        '#10b981', // Emerald
        '#f43f5e', // Rose
        '#8b5cf6', // Violet
        '#f59e0b', // Amber
        '#0ea5e9'  // Sky
    ];

    const handleClearClick = () => {
        setIsConfirmOpen(true);
    };

    const handleConfirmClear = () => {
        onClearChat();
        setIsConfirmOpen(false);
    };

    const handleLeaveGroupClick = () => {
        setIsLeaveConfirmOpen(true);
    };

    const handleConfirmLeaveGroup = async () => {
        try {
            await api.delete(`/chat/conversations/${chat.id}/leave`);
            onLeaveGroup(chat.id);
        } catch (err) {
            console.error("Failed to leave group:", err);
        }
    };

    const handleParticipantAdded = () => {
        // Refresh participants list
        if (chat && chat.is_group) {
            api.get(`/chat/conversations/${chat.id}/participants`)
                .then(res => setParticipants(res.data.participants))
                .catch(err => console.error(err));
        }
    };

    return (
        <div className="details-panel" style={{background: 'var(--panel-bg)', borderLeft: '1px solid rgba(0,0,0,0.05)'}}>
            <div style={{padding: '30px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', borderBottom: '1px solid rgba(0,0,0,0.05)'}}>
                <img src={chat.avatar_url || `https://ui-avatars.com/api/?name=${chat.name}&background=random`} alt="Avatar" style={{width: '90px', height: '90px', borderRadius: '50%', marginBottom: '15px', objectFit: 'cover', boxShadow: '0 4px 10px rgba(0,0,0,0.1)'}} />
                <h2 style={{fontSize: '1.2rem', fontWeight: '600', color: 'var(--text-primary)'}}>{chat.name}</h2>
                <p style={{color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '5px'}}>
                    {chat.is_group ? 'Grupo' : 'Contacto privado'}
                </p>
            </div>

            <div style={{padding: '20px', flex: 1, overflowY: 'auto'}}>
                
                {/* Search in Chat */}
                <div style={{marginBottom: '25px'}}>
                    <h4 style={{fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '1px'}}>Buscar Mensajes</h4>
                    <div style={{display: 'flex', alignItems: 'center', background: 'var(--bg-color-1)', borderRadius: '10px', padding: '8px 12px', border: '1px solid rgba(0,0,0,0.05)'}}>
                        <Search size={16} color="var(--text-secondary)" />
                        <input 
                            type="text" 
                            placeholder="Buscar en el chat..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', marginLeft: '10px', width: '100%', fontSize: '0.9rem'}}
                        />
                    </div>
                </div>

                {/* Theme Colors */}
                <div style={{marginBottom: '25px'}}>
                    <h4 style={{fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px'}}>
                        <Palette size={16} /> Tema del Chat
                    </h4>
                    <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap'}}>
                        {THEME_COLORS.map(color => (
                            <button
                                key={color}
                                onClick={() => onColorChange(color)}
                                style={{
                                    width: '30px', 
                                    height: '30px', 
                                    borderRadius: '50%', 
                                    background: color, 
                                    border: chatColor === color ? '3px solid var(--text-primary)' : '2px solid transparent',
                                    cursor: 'pointer',
                                    transition: 'transform 0.2s',
                                    outline: 'none'
                                }}
                                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                title={color}
                            />
                        ))}
                    </div>
                </div>

                {/* Group Participants */}
                {chat.is_group && (
                    <div style={{marginBottom: '30px'}}>
                        <h4 style={{fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '15px', letterSpacing: '1px'}}>
                            Participantes ({participants.length})
                        </h4>
                        <div style={{display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '180px', overflowY: 'auto', paddingRight: '5px'}}>
                            {participants.map(p => (
                                <div key={p.id} style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                                    <img src={p.avatar_url} alt="Avatar" style={{width: '32px', height: '32px', borderRadius: '50%'}} />
                                    <div>
                                        <h5 style={{fontSize: '0.9rem', fontWeight: '500', color: 'var(--text-primary)', margin: 0}}>{p.username}</h5>
                                        <p style={{fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0}}>{p.status === 'online' ? 'En línea' : 'Desconectado'}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button 
                            onClick={() => setIsAddParticipantOpen(true)}
                            style={{
                                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', 
                                padding: '10px', marginTop: '15px', borderRadius: '10px', border: '1px dashed var(--glass-border)',
                                background: 'transparent', color: 'var(--accent-color)', fontWeight: '600', cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.05)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                        >
                            <UserPlus size={16} /> Añadir Participante
                        </button>
                    </div>
                )}

                {/* Options */}
                <div>
                    <h4 style={{fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '15px', letterSpacing: '1px'}}>Opciones</h4>
                    
                    <button onClick={onMuteToggle} style={{width: '100%', display: 'flex', alignItems: 'center', gap: '15px', padding: '10px 0', background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', textAlign: 'left', transition: 'opacity 0.2s'}} onMouseEnter={e => e.currentTarget.style.opacity = 0.7} onMouseLeave={e => e.currentTarget.style.opacity = 1}>
                        <div style={{background: isMuted ? 'rgba(239,68,68,0.1)' : 'var(--bg-color-1)', padding: '8px', borderRadius: '8px'}}>
                            {isMuted ? <BellOff size={18} color="#ef4444" /> : <Bell size={18} color="var(--text-secondary)" />}
                        </div>
                        <span style={{fontWeight: '500', color: isMuted ? '#ef4444' : 'var(--text-primary)'}}>
                            {isMuted ? 'Activar notificaciones' : 'Silenciar chat'}
                        </span>
                    </button>
                    
                    <button onClick={handleClearClick} style={{width: '100%', display: 'flex', alignItems: 'center', gap: '15px', padding: '10px 0', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', textAlign: 'left', marginTop: '5px', transition: 'opacity 0.2s'}} onMouseEnter={e => e.currentTarget.style.opacity = 0.7} onMouseLeave={e => e.currentTarget.style.opacity = 1}>
                        <div style={{background: 'rgba(239,68,68,0.1)', padding: '8px', borderRadius: '8px'}}><Trash2 size={18} /></div>
                        <span style={{fontWeight: '500'}}>Vaciar chat</span>
                    </button>

                    {chat.is_group && (
                        <button onClick={handleLeaveGroupClick} style={{width: '100%', display: 'flex', alignItems: 'center', gap: '15px', padding: '10px 0', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', textAlign: 'left', marginTop: '5px', transition: 'opacity 0.2s'}} onMouseEnter={e => e.currentTarget.style.opacity = 0.7} onMouseLeave={e => e.currentTarget.style.opacity = 1}>
                            <div style={{background: 'rgba(239,68,68,0.1)', padding: '8px', borderRadius: '8px'}}><LogOut size={18} /></div>
                            <span style={{fontWeight: '500'}}>Salir del grupo</span>
                        </button>
                    )}
                </div>
            </div>

            <ConfirmModal 
                isOpen={isConfirmOpen}
                title="¿Vaciar chat?"
                message="¿Estás seguro de que deseas vaciar este chat localmente? Los mensajes ya no se mostrarán en tu pantalla, pero seguirán existiendo para la otra persona."
                confirmText="Sí, vaciar"
                cancelText="Cancelar"
                danger={true}
                onConfirm={handleConfirmClear}
                onCancel={() => setIsConfirmOpen(false)}
            />

            <ConfirmModal 
                isOpen={isLeaveConfirmOpen}
                title="¿Salir del grupo?"
                message="¿Estás seguro de que deseas abandonar este grupo? Dejarás de recibir mensajes y el grupo desaparecerá de tu lista."
                confirmText="Sí, salir"
                cancelText="Cancelar"
                danger={true}
                onConfirm={handleConfirmLeaveGroup}
                onCancel={() => setIsLeaveConfirmOpen(false)}
            />

            <AddParticipantModal
                isOpen={isAddParticipantOpen}
                onClose={() => setIsAddParticipantOpen(false)}
                conversationId={chat.id}
                currentParticipants={participants}
                onParticipantAdded={handleParticipantAdded}
            />
        </div>
    );
}
