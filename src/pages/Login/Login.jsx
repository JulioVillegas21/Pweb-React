import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { login } from '../../utils/api';
import { guardarSesion, getUsuarioActual } from '../../utils/session';
import './Login.css';

// Pantalla de inicio de sesión del dashboard
function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    // Si ya hay sesión iniciada no tiene sentido mostrar el login
    if (getUsuarioActual()) {
        return <Navigate to="/" replace />;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setEnviando(true);

        try {
            // POST /api/auth/login → { token, usuario }
            const respuesta = await login(email, password);

            // El dashboard es solo para el personal de la tienda (rol admin)
            if (respuesta.usuario.role !== 'admin') {
                setError('Solo los administradores pueden entrar al dashboard.');
                return;
            }

            guardarSesion(respuesta.token, respuesta.usuario);
            navigate('/');
        } catch (err) {
            setError(err.message); // ej: "Credenciales inválidas"
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="login">
            <form className="login-caja" onSubmit={handleSubmit}>
                <h1 className="logo">
                    <strong>Mi</strong>Ecommerce
                </h1>
                <p className="login-subtitulo">Panel de administración</p>

                <label>
                    Email
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
                </label>

                <label>
                    Contraseña
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </label>

                {error && <p className="aviso aviso-error">{error}</p>}

                <button type="submit" className="boton" disabled={enviando}>
                    {enviando ? 'Ingresando...' : 'Ingresar'}
                </button>
            </form>
        </div>
    );
}

export default Login;
