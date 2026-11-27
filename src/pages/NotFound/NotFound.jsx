import { Link } from 'react-router-dom';
import Header from '../../components/Header/Header';
import './NotFound.css';

// Se muestra cuando la ruta no existe o todavía no está implementada
function NotFound() {
    return (
        <>
            <Header titulo="Página no encontrada" />
            <div className="content not-found">
                <h2>404</h2>
                <p>La página que buscás no existe o todavía no está disponible.</p>
                <Link to="/" className="boton">Volver al inicio</Link>
            </div>
        </>
    );
}

export default NotFound;
