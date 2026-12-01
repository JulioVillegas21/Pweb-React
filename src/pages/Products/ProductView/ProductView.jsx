import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../../components/Header/Header';
import ProductForm from '../../../components/ProductForm/ProductForm';
import { getProduct, getCategories, updateProduct, deleteProduct } from '../../../utils/api';
import './ProductView.css';

// Página de un producto: resumen arriba y formulario para editarlo abajo
function ProductView() {
    const { id } = useParams(); // el :id de la URL /products/:id
    const navigate = useNavigate();

    const [producto, setProducto] = useState(null);
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [errorEliminar, setErrorEliminar] = useState('');
    const [eliminando, setEliminando] = useState(false);

    // Se vuelve a ejecutar si cambia el id de la URL
    useEffect(() => {
        // Pedimos el producto y las categorías al mismo tiempo
        Promise.all([getProduct(id), getCategories()])
            .then(([datosProducto, datosCategorias]) => {
                setProducto(datosProducto);
                setCategorias(datosCategorias);
            })
            .catch((err) => setError(err.message))
            .finally(() => setCargando(false));
    }, [id]);

    // Guardar: PUT a la API con todos los atributos del producto
    async function guardar(datos) {
        const actualizado = await updateProduct(id, datos);
        setProducto(actualizado); // actualiza el resumen con lo que quedó guardado
    }

    // Eliminar: DELETE a la API, pide confirmación y vuelve al listado.
    // Si el producto ya figura en pedidos, la API responde 409 y mostramos ese mensaje.
    async function eliminar() {
        if (!window.confirm(`¿Eliminar el producto "${producto.name}"? No se puede deshacer.`)) return;

        setEliminando(true);
        setErrorEliminar('');
        try {
            await deleteProduct(id);
            navigate('/products');
        } catch (err) {
            setErrorEliminar(err.message);
            setEliminando(false);
        }
    }

    if (cargando || error) {
        return (
            <>
                <Header titulo="Producto" />
                <div className="content">
                    {cargando && <p className="aviso">Cargando…</p>}
                    {error && <p className="aviso aviso-error">{error}</p>}
                </div>
            </>
        );
    }

    const categoria = categorias.find((c) => c.id === producto.id_Category);

    return (
        <>
            <Header titulo={producto.name}>
                <button className="boton boton-peligro" onClick={eliminar} disabled={eliminando}>
                    {eliminando ? 'Eliminando...' : 'Eliminar'}
                </button>
            </Header>
            <div className="content">
                {errorEliminar && <p className="aviso aviso-error producto-error">{errorEliminar}</p>}

                {/* Resumen rápido del producto */}
                <div className="producto-resumen tarjeta">
                    {producto.images_main && <img src={producto.images_main} alt={producto.name} />}
                    <div>
                        <h2>{producto.name}</h2>
                        <p>ID: {producto.id}</p>
                        <p>Stock: {producto.stock}</p>
                        <p>Precio: ${producto.price}</p>
                        <p>Categoría: {categoria ? categoria.name : '-'}</p>
                    </div>
                </div>

                <h3>Editar producto</h3>
                <ProductForm valoresIniciales={producto} categorias={categorias} onGuardar={guardar} />
            </div>
        </>
    );
}

export default ProductView;
