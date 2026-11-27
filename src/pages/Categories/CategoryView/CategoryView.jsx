import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../../components/Header/Header';
import CategoryForm from '../../../components/CategoryForm/CategoryForm';
import { getCategory, updateCategory, deleteCategory } from '../../../utils/api';
import './CategoryView.css';

// Página de una categoría: permite cambiarle el nombre y la foto, o eliminarla
function CategoryView() {
    const { id } = useParams(); // el :id de la URL /categories/:id
    const navigate = useNavigate();

    const [categoria, setCategoria] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getCategory(id)
            .then((datos) => setCategoria(datos))
            .catch((err) => setError(err.message))
            .finally(() => setCargando(false));
    }, [id]);

    // Guardar: PUT a la API con el nombre y la foto
    async function guardar(datos) {
        const actualizada = await updateCategory(id, datos);
        setCategoria(actualizada); // actualiza el título con el nombre nuevo
    }

    // Eliminar: pide confirmación y vuelve al listado.
    // Si la categoría tiene productos, la API responde 409 y mostramos ese mensaje.
    async function eliminar() {
        if (!window.confirm(`¿Eliminar la categoría "${categoria.name}"?`)) return;

        try {
            await deleteCategory(id);
            navigate('/categories');
        } catch (err) {
            setError(err.message);
        }
    }

    if (cargando || !categoria) {
        return (
            <>
                <Header titulo="Categoría" />
                <div className="content">
                    {cargando && <p className="aviso">Cargando…</p>}
                    {error && <p className="aviso aviso-error">{error}</p>}
                </div>
            </>
        );
    }

    return (
        <>
            <Header titulo={categoria.name}>
                <button className="boton boton-peligro" onClick={eliminar}>Eliminar</button>
            </Header>
            <div className="content">
                {error && <p className="aviso aviso-error categoria-error">{error}</p>}
                <CategoryForm valoresIniciales={categoria} onGuardar={guardar} />
            </div>
        </>
    );
}

export default CategoryView;
