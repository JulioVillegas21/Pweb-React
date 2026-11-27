// Funciones para hablar con la API Rest del e-commerce (proyecto Express).
// Todas devuelven una Promise con los datos ya convertidos de JSON a objeto.

// Las variables de Vite se leen con import.meta.env y tienen que empezar con VITE_
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Token JWT de un usuario admin. La API exige token para crear/editar productos (Sprint 6).
// Como en este sprint no hay login, se pega en el archivo .env (ver .env.example).
const API_TOKEN = import.meta.env.VITE_API_TOKEN || '';

// Función base: hace el fetch, convierte la respuesta a JSON y lanza un error si el status no es 2xx
async function pedir(ruta, opciones = {}) {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers: {
            'Content-Type': 'application/json',
            ...(API_TOKEN && { Authorization: `Bearer ${API_TOKEN}` }),
        },
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        // La API responde { error, detalles } cuando algo sale mal
        const detalle = datos.detalles ? `: ${datos.detalles.join(', ')}` : '';
        throw new Error(`${datos.error || 'Error en la petición'}${detalle}`);
    }

    return datos;
}

// ---------- Productos ----------
export function getProducts() {
    return pedir('/products');
}

export function getProduct(id) {
    return pedir(`/products/${id}`);
}

export function createProduct(producto) {
    return pedir('/products', { method: 'POST', body: JSON.stringify(producto) });
}

export function updateProduct(id, producto) {
    return pedir(`/products/${id}`, { method: 'PUT', body: JSON.stringify(producto) });
}

// ---------- Categorías ----------
export function getCategories() {
    return pedir('/categories');
}

// ---------- Estadísticas (cantidad de productos y categorías) ----------
export function getStats() {
    return pedir('/stats');
}
