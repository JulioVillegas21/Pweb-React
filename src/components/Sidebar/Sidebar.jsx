import { NavLink, Link, useNavigate } from 'react-router-dom';
import { getUsuarioActual, cerrarSesion } from '../../utils/session';
import { IconoInicio, IconoProductos, IconoCategorias, IconoVentas } from '../Iconos/Iconos';
import './Sidebar.css';

// Opciones del menú principal (Icono: componente SVG de un solo color, ver components/Iconos)
const opciones = [
    { ruta: '/', texto: 'Inicio', Icono: IconoInicio },
    { ruta: '/products', texto: 'Productos', Icono: IconoProductos },
    { ruta: '/categories', texto: 'Categorías', Icono: IconoCategorias },
    { ruta: '/sales', texto: 'Ventas', Icono: IconoVentas },
];

// Menú lateral con la navegación de la app.
// - abierto: si el menú se ve (solo importa en pantallas de 1024px o menos)
// - cerrarMenu: lo cierra al elegir una opción
function Sidebar({ abierto, cerrarMenu }) {
    const navigate = useNavigate();
    const usuario = getUsuarioActual();

    // Borra el token guardado y vuelve al login
    function salir() {
        cerrarSesion();
        navigate('/login');
    }

    return (
        <aside className={abierto ? 'sidebar sidebar-abierto' : 'sidebar'}>
            <Link to="/" className="logo sidebar-logo" onClick={cerrarMenu}>
                <strong>Mi</strong>Ecommerce
            </Link>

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
                        <opcion.Icono /> {opcion.texto}
                    </NavLink>
                ))}
            </nav>

            <button className="sidebar-salir" onClick={salir}>
                Cerrar sesión
            </button>
        </aside>
    );
}

export default Sidebar;
