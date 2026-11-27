import { useEffect, useState } from 'react';
import Header from '../../../components/Header/Header';
import { getCategories } from '../../../utils/api';
import './CategoriesList.css';

// Listado simple de las categorías que devuelve la API
function CategoriesList() {
    const [categorias, setCategorias] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getCategories()
            .then((datos) => setCategorias(datos))
            .catch(() => setError('No se pudieron cargar las categorías.'))
            .finally(() => setCargando(false));
    }, []);

    return (
        <>
            <Header titulo="Categorías" />
            <div className="content">
                {cargando && <p className="aviso">Cargando…</p>}
                {error && <p className="aviso aviso-error">{error}</p>}

                <ul className="categorias">
                    {categorias.map((categoria) => (
                        <li key={categoria.id} className="categoria">
                            <span className="categoria-id">#{categoria.id}</span>
                            {categoria.name}
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}

export default CategoriesList;
