import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../../components/Header/Header';
import ProductForm from '../../../components/ProductForm/ProductForm';
import { getCategories, createProduct } from '../../../utils/api';

// Valores con los que arranca el formulario vacío
const productoVacio = {
    name: '',
    description: '',
    price: '',
    stock: 0,
    id_Category: '',
    images_main: '',
};

// Página para dar de alta un producto (reutiliza el mismo formulario que la edición)
function ProductNew() {
    const navigate = useNavigate(); // permite cambiar de ruta desde el código
    const [categorias, setCategorias] = useState([]);

    useEffect(() => {
        getCategories().then((datos) => setCategorias(datos));
    }, []);

    // Guardar: POST a la API y, si sale bien, vamos a la página del producto nuevo
    async function guardar(datos) {
        const creado = await createProduct(datos);
        navigate(`/products/${creado.id}`);
    }

    return (
        <>
            <Header titulo="Nuevo producto" />
            <div className="content">
                <ProductForm valoresIniciales={productoVacio} categorias={categorias} onGuardar={guardar} />
            </div>
        </>
    );
}

export default ProductNew;
