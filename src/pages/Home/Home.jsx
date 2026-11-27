import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/Header/Header';
import { getStats, getSalesStats, formatoPrecio } from '../../utils/api';
import { getUsuarioActual } from '../../utils/session';
import './Home.css';

// Página de inicio: saludo + cantidad de productos y categorías con accesos directos
function Home() {
    const usuario = getUsuarioActual();
    const [stats, setStats] = useState(null); // null = todavía cargando
    const [ventas, setVentas] = useState(null); // resumen de ventas
    const [error, setError] = useState('');

    // useEffect con [] se ejecuta una sola vez, cuando la página se muestra
    useEffect(() => {
        getStats()
            .then((datos) => setStats(datos))
            .catch(() => setError('No se pudieron cargar los datos. ¿Está levantada la API?'));

        getSalesStats()
            .then((datos) => setVentas(datos.resumen))
            .catch(() => {}); // si falla, la tarjeta de ventas queda en "..."
    }, []);

    // Mientras carga mostramos "..." en lugar del número
    const totalProductos = stats ? stats.totalProducts : '...';
    const totalCategorias = stats ? stats.totalCategories : '...';
    const totalVendido = ventas ? formatoPrecio(ventas.totalVendido) : '...';
    const totalPedidos = ventas ? ventas.totalPedidos : '...';

    return (
        <>
            <Header titulo={`¡Hola ${usuario.name}!`} />
            <div className="content">
                {error && <p className="aviso aviso-error">{error}</p>}

                <div className="home-tarjetas">
                    <section className="home-tarjeta tarjeta">
                        <h2>Productos</h2>
                        <p className="home-numero">{totalProductos}</p>
                        <p className="home-detalle">productos distintos cargados</p>
                        <div className="home-botones">
                            <Link to="/products" className="boton boton-secundario">Ver Listado</Link>
                            <Link to="/products/new" className="boton">Agregar Producto</Link>
                        </div>
                    </section>

                    <section className="home-tarjeta tarjeta">
                        <h2>Categorías</h2>
                        <p className="home-numero">{totalCategorias}</p>
                        <p className="home-detalle">categorías registradas</p>
                        <div className="home-botones">
                            <Link to="/categories" className="boton boton-secundario">Ver Listado</Link>
                            <Link to="/categories/new" className="boton">Agregar Categoría</Link>
                        </div>
                    </section>

                    <section className="home-tarjeta tarjeta">
                        <h2>Ventas</h2>
                        <p className="home-numero">{totalVendido}</p>
                        <p className="home-detalle">en {totalPedidos} pedidos</p>
                        <div className="home-botones">
                            <Link to="/sales" className="boton">Ver métricas</Link>
                        </div>
                    </section>
                </div>
            </div>
        </>
    );
}

export default Home;
