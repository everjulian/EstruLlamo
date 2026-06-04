/*
 * COMPONENTE PRINCIPAL (ChatApp.jsx)
 * ----------------------------------
 * Puse este archivo como el orquestador o contenedor principal de la UI.
 * Este decide qué mostrar a la izquierda (Sidebar) y qué mostrar a la derecha (ChatWindow).
 * Además, maneja el estado global del "chat activo" y refresca la barra lateral 
 * cuando alguien abandona un grupo.
 */
import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

export default function ChatApp() {
    const [activeChat, setActiveChat] = useState(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const handleChatLeave = (chatId) => {
        if (activeChat && activeChat.id === chatId) {
            setActiveChat(null);
        }
        setRefreshTrigger(prev => prev + 1);
    };

    return (
        <div className="glass-panel main-layout">
            <Sidebar 
                onSelectChat={(chat) => setActiveChat(chat)} 
                activeChatId={activeChat?.id}
                refreshTrigger={refreshTrigger}
            />
            {activeChat ? (
                <ChatWindow 
                    chat={activeChat} 
                    onLeaveGroup={handleChatLeave}
                />
            ) : (
                <div className="chat-area" style={{justifyContent: 'center', alignItems: 'center', color: 'var(--text-secondary)'}}>
                    <div style={{textAlign: 'center'}}>
                        <h2 style={{color: 'var(--text-primary)', marginBottom: '10px'}}>Bienvenido a EstruLlamo</h2>
                        <p>Selecciona una conversación para empezar a chatear.</p>
                    </div>
                </div>
            )}
        </div>
    );
}
