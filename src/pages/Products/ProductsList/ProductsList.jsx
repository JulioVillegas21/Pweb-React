import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../../components/Header/Header';
import { getProducts } from '../../../utils/api';
import './ProductsList.css';

// Listado de todos los productos (GET /api/products)
function ProductsList() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [busqueda, setBusqueda] = useState(''); // texto del buscador (input controlado)

    useEffect(() => {
        getProducts()
            .then((datos) => setProductos(datos))
            .catch(() => setError('No se pudieron cargar los productos. ¿Está levantada la API?'))
            .finally(() => setCargando(false));
    }, []);

    // Filtro: nos quedamos con los productos cuyo nombre contiene lo que se escribió.
    // Si el buscador está vacío, includes('') es true para todos y se muestra la lista completa.
    const productosFiltrados = productos.filter((producto) =>
        producto.name.toLowerCase().includes(busqueda.trim().toLowerCase()),
    );

    return (
        <>
            <Header titulo="Productos">
                <input
                    type="search"
                    className="productos-buscador"
                    placeholder="Buscar por nombre..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                />
                <Link to="/products/new" className="boton">Agregar Producto</Link>
            </Header>

            <div className="content">
                {cargando && <p className="aviso">Cargando…</p>}
                {error && <p className="aviso aviso-error">{error}</p>}
                {!cargando && !error && productosFiltrados.length === 0 && (
                    <p className="aviso">No hay productos que coincidan con la búsqueda.</p>
                )}

                <ul className="productos">
                    {productosFiltrados.map((producto) => (
                        <li key={producto.id}>
                            {/* Cada producto es un link a su página /products/:id */}
                            <Link to={`/products/${producto.id}`} className="producto-item tarjeta">
                                <img src={producto.images_main} alt={producto.name} />
                                <div className="producto-info">
                                    <strong>{producto.name}</strong>
                                    <span>ID: {producto.id} · {producto.category_name}</span>
                                </div>
                                <span>Stock: {producto.stock}</span>
                                <span className="producto-precio">${producto.price}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}

export default ProductsList;
