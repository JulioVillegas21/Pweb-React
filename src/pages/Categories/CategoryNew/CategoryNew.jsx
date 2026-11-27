import { useNavigate } from 'react-router-dom';
import Header from '../../../components/Header/Header';
import CategoryForm from '../../../components/CategoryForm/CategoryForm';
import { createCategory } from '../../../utils/api';

// Valores con los que arranca el formulario vacío
const categoriaVacia = { name: '', photo: '' };

// Página para dar de alta una categoría (reutiliza el mismo formulario que la edición)
function CategoryNew() {
    const navigate = useNavigate();

    // Guardar: POST a la API y, si sale bien, volvemos al listado de categorías
    async function guardar(datos) {
        await createCategory(datos);
        navigate('/categories');
    }

    return (
        <>
            <Header titulo="Nueva categoría" />
            <div className="content">
                <CategoryForm valoresIniciales={categoriaVacia} onGuardar={guardar} />
            </div>
        </>
    );
}

export default CategoryNew;
