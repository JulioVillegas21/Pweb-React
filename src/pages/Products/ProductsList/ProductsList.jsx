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

    useEffect(() => {
        getProducts()
            .then((datos) => setProductos(datos))
            .catch(() => setError('No se pudieron cargar los productos. ¿Está levantada la API?'))
            .finally(() => setCargando(false));
    }, []);

    return (
        <>
            <Header titulo="Productos">
                <input type="search" className="productos-buscador" placeholder="Buscar por nombre..." />
                <Link to="/products/new" className="boton">Agregar Producto</Link>
            </Header>

            <div className="content">
                {cargando && <p className="aviso">Cargando…</p>}
                {error && <p className="aviso aviso-error">{error}</p>}

                <ul className="productos">
                    {productos.map((producto) => (
                        <li key={producto.id}>
                            {/* Cada producto es un link a su página /products/:id */}
                            <Link to={`/products/${producto.id}`} className="producto-item">
                                <img src={producto.images_main} alt={producto.name} />
                                <div className="producto-info">
                                    <strong>{producto.name}</strong>
                                    <span>ID: {producto.id}</span>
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
