import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Header from '../../../components/Header/Header';
import ProductForm from '../../../components/ProductForm/ProductForm';
import { getProduct, getCategories, updateProduct } from '../../../utils/api';
import './ProductView.css';

// Página de un producto: resumen arriba y formulario para editarlo abajo
function ProductView() {
    const { id } = useParams(); // el :id de la URL /products/:id

    const [producto, setProducto] = useState(null);
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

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
            <Header titulo={producto.name} />
            <div className="content">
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
