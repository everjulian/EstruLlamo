import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Error al iniciar sesión');
        }
    };

    return (
        <div className="glass-panel auth-container">
            <h1>EstruLlamo</h1>
            <p style={{textAlign: 'center', color: 'var(--text-secondary)'}}>Inicia sesión para continuar</p>
            {error && <p style={{color: '#ef4444', textAlign: 'center'}}>{error}</p>}
            
            <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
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
                    Entrar
                </button>
            </form>

            <div className="auth-link">
                ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
            </div>
        </div>
    );
}
