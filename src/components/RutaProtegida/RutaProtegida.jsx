import { Navigate } from 'react-router-dom';
import { getUsuarioActual } from '../../utils/session';

// Envuelve las rutas que necesitan sesión iniciada.
// Si no hay usuario logueado (o el token venció), redirige a /login.
function RutaProtegida({ children }) {
    const usuario = getUsuarioActual();

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default RutaProtegida;
