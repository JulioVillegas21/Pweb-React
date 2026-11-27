import { useState } from 'react';
import './ProductForm.css';

// Formulario de producto. Se usa para editar (ProductView) y para crear (ProductNew).
// Props:
// - valoresIniciales: datos con los que arranca el formulario
// - categorias: lista para el <select> de categoría
// - onGuardar(producto): función de la página que llama a la API (devuelve una Promise)
function ProductForm({ valoresIniciales, categorias, onGuardar }) {
    // Formulario controlado: todos los inputs leen y escriben en este estado
    const [producto, setProducto] = useState(valoresIniciales);
    const [guardando, setGuardando] = useState(false);
    const [mensaje, setMensaje] = useState(null); // { tipo: 'ok' | 'error', texto }

    // Un solo handler para todos los inputs: usa el atributo "name" para saber qué campo cambiar
    function handleChange(e) {
        const { name, value } = e.target;
        setProducto({ ...producto, [name]: value });
    }

    // Botones − y + del stock (no dejamos que baje de 0)
    function cambiarStock(cantidad) {
        const nuevoStock = Math.max(0, Number(producto.stock) + cantidad);
        setProducto({ ...producto, stock: nuevoStock });
    }

    // Cancelar: vuelve a los datos originales
    function cancelar() {
        setProducto(valoresIniciales);
        setMensaje(null);
    }

    async function handleSubmit(e) {
        e.preventDefault(); // evita que el navegador recargue la página

        // Los inputs siempre devuelven texto: convertimos a número lo que la API espera como número
        const datos = {
            ...producto,
            price: Number(producto.price),
            stock: Number(producto.stock),
            id_Category: Number(producto.id_Category),
        };

        setGuardando(true);
        setMensaje(null);
        try {
            await onGuardar(datos);
            setMensaje({ tipo: 'ok', texto: 'Cambios guardados.' });
        } catch (error) {
            setMensaje({ tipo: 'error', texto: error.message });
        } finally {
            setGuardando(false);
        }
    }

    return (
        <form className="product-form tarjeta" onSubmit={handleSubmit}>
            <label>
                Nombre
                <input name="name" value={producto.name} onChange={handleChange} required />
            </label>

            <label>
                Descripción
                <textarea name="description" rows="4" value={producto.description || ''} onChange={handleChange} />
            </label>

            <div className="product-form-fila">
                <label>
                    Precio
                    <input type="number" name="price" min="0" step="0.01" value={producto.price} onChange={handleChange} required />
                </label>

                <label>
                    Stock
                    <div className="product-form-stock">
                        <button type="button" onClick={() => cambiarStock(-1)}>−</button>
                        <input type="number" name="stock" min="0" step="1" value={producto.stock} onChange={handleChange} required />
                        <button type="button" onClick={() => cambiarStock(1)}>+</button>
                    </div>
                </label>
            </div>

            <label>
                Categoría
                <select name="id_Category" value={producto.id_Category} onChange={handleChange} required>
                    <option value="">Elegí una categoría</option>
                    {categorias.map((categoria) => (
                        <option key={categoria.id} value={categoria.id}>{categoria.name}</option>
                    ))}
                </select>
            </label>

            <label>
                Imagen (URL)
                <div className="product-form-imagen">
                    <input type="url" name="images_main" value={producto.images_main} onChange={handleChange} placeholder="https://..." />
                    <button type="button" className="boton boton-secundario" onClick={() => setProducto({ ...producto, images_main: '' })}>
                        Quitar imagen
                    </button>
                </div>
            </label>
            {producto.images_main && <img className="product-form-preview" src={producto.images_main} alt="Vista previa" />}

            {mensaje && <p className={`aviso aviso-${mensaje.tipo}`}>{mensaje.texto}</p>}

            <div className="product-form-botones">
                <button type="button" className="boton boton-secundario" onClick={cancelar}>Cancelar</button>
                <button type="submit" className="boton" disabled={guardando}>
                    {guardando ? 'Guardando...' : 'Guardar'}
                </button>
            </div>
        </form>
    );
}

export default ProductForm;
