import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(username, email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrar');
        }
    };

    return (
        <div className="glass-panel auth-container">
            <h1>Crear Cuenta</h1>
            <p style={{textAlign: 'center', color: 'var(--text-secondary)'}}>Únete a EstruLlamo</p>
            {error && <p style={{color: '#ef4444', textAlign: 'center'}}>{error}</p>}
            
            <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                <div className="input-group">
                    <label>Nombre de Usuario</label>
                    <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)} 
                        required 
                        placeholder="ej. cooluser"
                    />
                </div>
                <div className="input-group">
                    <label>Correo Electrónico</label>
                    <input 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        required 
                        placeholder="tu@email.com"
                    />
                </div>
                <div className="input-group">
                    <label>Contraseña</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                        placeholder="••••••••"
                    />
                </div>
                <button type="submit" className="btn-primary" style={{marginTop: '10px'}}>
                    Registrarse
                </button>
            </form>

            <div className="auth-link">
                ¿Ya tienes cuenta? <Link to="/login">Inicia Sesión</Link>
            </div>
        </div>
    );
}
