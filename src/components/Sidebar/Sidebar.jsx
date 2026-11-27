import { NavLink, Link } from 'react-router-dom';
import { getUsuarioActual } from '../../utils/session';
import './Sidebar.css';

// Opciones del menú principal
const opciones = [
    { ruta: '/', texto: 'Inicio', icono: '🏠' },
    { ruta: '/products', texto: 'Productos', icono: '📦' },
    { ruta: '/categories', texto: 'Categorías', icono: '🏷️' },
];

// Menú lateral con la navegación de la app.
// - abierto: si el menú se ve (solo importa en pantallas de 1024px o menos)
// - cerrarMenu: lo cierra al elegir una opción
function Sidebar({ abierto, cerrarMenu }) {
    const usuario = getUsuarioActual();

    return (
        <aside className={abierto ? 'sidebar sidebar-abierto' : 'sidebar'}>
            <div className="sidebar-logo">Mi Ecommerce</div>

            {/* Botón de perfil */}
            <Link to="/profile" className="sidebar-perfil" onClick={cerrarMenu}>
                <span className="sidebar-avatar">{usuario.name[0]}</span>
                <span>{usuario.name}</span>
            </Link>

            <nav className="sidebar-nav">
                {opciones.map((opcion) => (
                    // NavLink agrega la clase "active" cuando la ruta coincide con la URL actual.
                    // "end" hace que "/" solo quede activo en el inicio (y no en todas las rutas)
                    <NavLink key={opcion.ruta} to={opcion.ruta} end={opcion.ruta === '/'} onClick={cerrarMenu}>
                        <span>{opcion.icono}</span> {opcion.texto}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}

export default Sidebar;
