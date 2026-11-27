import { useState } from 'react';
import { urlImagen, claseFoto } from '../../utils/api';
import './CategoryForm.css';

// Formulario de categoría. Se usa para editar (CategoryView) y para crear (CategoryNew).
// Props:
// - valoresIniciales: { name, photo } con los que arranca el formulario
// - onGuardar(categoria): función de la página que llama a la API (devuelve una Promise)
function CategoryForm({ valoresIniciales, onGuardar }) {
    // Formulario controlado: los inputs leen y escriben en este estado
    const [categoria, setCategoria] = useState(valoresIniciales);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState(null); // { tipo: 'ok' | 'error', texto }

    function handleChange(e) {
        const { name, value } = e.target;
        setCategoria({ ...categoria, [name]: value });
    }

    // Cancelar: vuelve a los datos originales
    function cancelar() {
        setCategoria(valoresIniciales);
        setMensaje(null);
    }

    async function handleSubmit(e) {
        e.preventDefault(); // evita que el navegador recargue la página
        setGuardando(true);
        setMensaje(null);
        try {
            await onGuardar(categoria);
            setMensaje({ tipo: 'ok', texto: 'Cambios guardados.' });
        } catch (error) {
            setMensaje({ tipo: 'error', texto: error.message });
        } finally {
            setGuardando(false);
        }
    }

    return (
        <form className="category-form tarjeta" onSubmit={handleSubmit}>
            {/* Vista previa de la foto (mismo círculo oscuro que en el listado) */}
            <div className="category-form-preview">
                {categoria.photo ? <img className={claseFoto(categoria.photo)} src={urlImagen(categoria.photo)} alt="Vista previa" /> : <span>Sin foto</span>}
            </div>

            <label>
                Nombre
                <input name="name" value={categoria.name} onChange={handleChange} required />
            </label>

            <label>
                Foto (URL o ruta del servidor, ej: /images/Bebidas.png)
                <div className="category-form-foto">
                    <input name="photo" value={categoria.photo} onChange={handleChange} placeholder="https://..." />
                    <button type="button" className="boton boton-secundario" onClick={() => setCategoria({ ...categoria, photo: '' })}>
                        Quitar imagen
                    </button>
                </div>
            </label>

            {mensaje && <p className={`aviso aviso-${mensaje.tipo}`}>{mensaje.texto}</p>}

            <div className="category-form-botones">
                <button type="button" className="boton boton-secundario" onClick={cancelar}>Cancelar</button>
                <button type="submit" className="boton" disabled={guardando}>
                    {guardando ? 'Guardando...' : 'Guardar'}
                </button>
            </div>
        </form>
    );
}

export default CategoryForm;
