import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import './Layout.css';

// Estructura general: Sidebar a la izquierda y Main Area a la derecha.
// <Outlet /> es donde React Router dibuja la página de la ruta actual.
function Layout() {
    // En pantallas chicas (1024px o menos) el menú está oculto hasta que se abre
    const [menuAbierto, setMenuAbierto] = useState(false);

    const abrirMenu = () => setMenuAbierto(true);
    const cerrarMenu = () => setMenuAbierto(false);

    return (
        <div className="layout">
            <Sidebar abierto={menuAbierto} cerrarMenu={cerrarMenu} />

            {/* Fondo oscuro detrás del menú abierto: al clickearlo (fuera del menú) se cierra */}
            {menuAbierto && <div className="layout-fondo" onClick={cerrarMenu} />}

            <main className="main-area">
                {/* Le pasamos abrirMenu a las páginas para que el Header tenga el botón ☰ */}
                <Outlet context={{ abrirMenu }} />
            </main>
        </div>
    );
}

export default Layout;
