import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../../components/Header/Header';
import { getCategories, urlImagen, claseFoto } from '../../../utils/api';
import './CategoriesList.css';

// Listado de las categorías que devuelve la API, cada una con su foto.
// Al hacer click en una categoría se abre su página para editarla.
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
            <Header titulo="Categorías">
                <Link to="/categories/new" className="boton">Agregar Categoría</Link>
            </Header>
            <div className="content">
                {cargando && <p className="aviso">Cargando…</p>}
                {error && <p className="aviso aviso-error">{error}</p>}

                <ul className="categorias">
                    {categorias.map((categoria) => (
                        <li key={categoria.id}>
                            <Link to={`/categories/${categoria.id}`} className="categoria tarjeta">
                                {/* La foto está en el servidor Express (public/images), por eso usamos urlImagen */}
                                <div className="categoria-foto">
                                    <img className={claseFoto(categoria.photo)} src={urlImagen(categoria.photo)} alt={categoria.name} />
                                </div>
                                <strong>{categoria.name}</strong>
                                <span className="categoria-id">ID: {categoria.id}</span>
                                <span className="categoria-editar">Editar</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}

export default CategoriesList;
