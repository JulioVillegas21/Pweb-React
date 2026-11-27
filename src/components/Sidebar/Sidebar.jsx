import './Sidebar.css';

// Menú lateral. Recibe por props si está abierto (solo importa en pantallas chicas)
function Sidebar({ abierto }) {
    return (
        <aside className={abierto ? 'sidebar sidebar-abierto' : 'sidebar'}>
            <div className="sidebar-logo">Mi Ecommerce</div>
        </aside>
    );
}

export default Sidebar;
