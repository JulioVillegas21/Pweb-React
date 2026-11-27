import { useOutletContext } from 'react-router-dom';
import './Header.css';

// Encabezado de cada página (parte de arriba del Main Area).
// - titulo: texto de la izquierda
// - children: lo que la página quiera poner a la derecha (buscador, botones, etc.)
function Header({ titulo, children }) {
    // abrirMenu viene del Layout a través del <Outlet context>
    const { abrirMenu } = useOutletContext();

    return (
        <header className="header">
            <div className="header-izquierda">
                <button className="header-menu" onClick={abrirMenu} aria-label="Abrir menú">
                    ☰
                </button>
                <h1>{titulo}</h1>
            </div>
            <div className="header-derecha">{children}</div>
        </header>
    );
}

export default Header;
