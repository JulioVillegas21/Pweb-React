import { useState } from 'react';
import './ProductForm.css';

// Validaciones del producto (Sprint 7, US9):
// - el nombre es obligatorio
// - el precio y el stock son números enteros, mayores o iguales a 0 (si se dejan vacíos valen 0)
// - la descripción puede quedar vacía
// Devuelve un objeto { campo: mensaje } con los errores encontrados (vacío si está todo bien).
function validar(producto) {
    const errores = {};

    if (!producto.name || producto.name.trim() === '') {
        errores.name = 'El nombre es obligatorio.';
    }
    ['price', 'stock'].forEach((campo) => {
        const numero = Number(producto[campo]);
        if (!Number.isInteger(numero) || numero < 0) {
            errores[campo] = 'Tiene que ser un número entero mayor o igual a 0.';
        }
    });
    if (!producto.id_Category) {
        errores.id_Category = 'Elegí una categoría.';
    }

    return errores;
}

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
    const [errores, setErrores] = useState({}); // errores de validación por campo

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
        setErrores({});
    }

    async function handleSubmit(e) {
        e.preventDefault(); // evita que el navegador recargue la página

        // Los inputs siempre devuelven texto: convertimos a número lo que la API espera como número.
        // Precio y stock vacíos valen 0 (Number('') es 0); la descripción puede ir vacía.
        const datos = {
            ...producto,
            name: producto.name.trim(),
            description: producto.description || '',
            price: Number(producto.price),
            stock: Number(producto.stock),
            id_Category: Number(producto.id_Category),
        };

        const erroresEncontrados = validar(producto);
        setErrores(erroresEncontrados);
        if (Object.keys(erroresEncontrados).length > 0) {
            setMensaje({ tipo: 'error', texto: 'Revisá los campos marcados.' });
            return;
        }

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
        // noValidate: usamos nuestras validaciones (con mensajes debajo de cada campo) en lugar de las del navegador
        <form className="product-form tarjeta" onSubmit={handleSubmit} noValidate>
            <label>
                Nombre
                <input name="name" value={producto.name} onChange={handleChange} required />
                {errores.name && <span className="product-form-error">{errores.name}</span>}
            </label>

            <label>
                Descripción
                <textarea name="description" rows="4" value={producto.description || ''} onChange={handleChange} />
            </label>

            <div className="product-form-fila">
                <label>
                    Precio
                    <input type="number" name="price" min="0" step="1" value={producto.price} onChange={handleChange} placeholder="0" />
                    {errores.price && <span className="product-form-error">{errores.price}</span>}
                </label>

                <label>
                    Stock
                    <div className="product-form-stock">
                        <button type="button" onClick={() => cambiarStock(-1)}>−</button>
                        <input type="number" name="stock" min="0" step="1" value={producto.stock} onChange={handleChange} placeholder="0" />
                        <button type="button" onClick={() => cambiarStock(1)}>+</button>
                    </div>
                    {errores.stock && <span className="product-form-error">{errores.stock}</span>}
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
                {errores.id_Category && <span className="product-form-error">{errores.id_Category}</span>}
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
