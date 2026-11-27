import { Link } from 'react-router-dom';
import './NotFound.css';

// Se muestra cuando la ruta no existe o todavía no está implementada
function NotFound() {
    return (
        <div className="not-found">
            <h1>404</h1>
            <p>La página que buscás no existe o todavía no está disponible.</p>
            <Link to="/" className="boton">Volver al inicio</Link>
        </div>
    );
}

export default NotFound;
