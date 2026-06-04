import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel, confirmText = "Confirmar", cancelText = "Cancelar", danger = false }) {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
            background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999,
            animation: 'fadeIn 0.2s ease-out'
        }}>
            <div style={{
                background: 'var(--panel-bg)', width: '100%', maxWidth: '400px', 
                borderRadius: '24px', padding: '30px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                border: '1px solid var(--glass-border)', textAlign: 'center',
                transform: 'scale(1)', animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
            }}>
                <div style={{
                    width: '60px', height: '60px', borderRadius: '50%', margin: '0 auto 20px',
                    background: danger ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg-color-1)',
                    display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}>
                    <AlertTriangle size={30} color={danger ? '#ef4444' : 'var(--accent-color)'} />
                </div>
                
                <h2 style={{fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '10px'}}>
                    {title}
                </h2>
                
                <p style={{fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '25px'}}>
                    {message}
                </p>

                <div style={{display: 'flex', gap: '15px'}}>
                    <button 
                        onClick={onCancel}
                        style={{
                            flex: 1, padding: '12px', borderRadius: '12px', border: 'none', 
                            background: 'var(--bg-color-1)', color: 'var(--text-primary)',
                            fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s',
                            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.05)'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-color-2)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-color-1)'}
                    >
                        {cancelText}
                    </button>
                    <button 
                        onClick={onConfirm}
                        style={{
                            flex: 1, padding: '12px', borderRadius: '12px', border: 'none', 
                            background: danger ? '#ef4444' : 'var(--accent-color)', color: 'white',
                            fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s',
                            boxShadow: danger ? '0 4px 14px rgba(239,68,68,0.4)' : '0 4px 14px rgba(99,102,241,0.4)'
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
            
            <style>{`
                @keyframes popIn {
                    from { opacity: 0; transform: scale(0.9); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    );
}
