// Funciones para hablar con la API Rest del e-commerce (proyecto Express).
// Todas devuelven una Promise con los datos ya convertidos de JSON a objeto.
import { getToken, cerrarSesion } from './session';

// Las variables de Vite se leen con import.meta.env y tienen que empezar con VITE_
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Dirección del servidor Express (sin el /api), para las imágenes que guarda en /public
const SERVER_URL = API_URL.replace(/\/api\/?$/, '');

// Las fotos de las categorías vienen como "/images/Bebidas.png" (relativas al servidor Express).
// Si la ruta ya es una URL completa (http...), se usa tal cual.
export function urlImagen(ruta) {
    if (!ruta) return '';
    return ruta.startsWith('http') ? ruta : `${SERVER_URL}${ruta}`;
}

// Función base: hace el fetch, manda el token JWT y convierte la respuesta a JSON
async function pedir(ruta, opciones = {}) {
    const token = getToken();

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers: {
            'Content-Type': 'application/json',
            // Si hay sesión, mandamos el token como pide el middleware verifyToken de la API
            ...(token && { Authorization: `Bearer ${token}` }),
        },
    });

    const datos = await respuesta.json();

    // 401 con sesión iniciada = el token venció o es inválido → cerramos sesión y vamos al login
    if (respuesta.status === 401 && token) {
        cerrarSesion();
        window.location.href = '/login';
    }

    if (!respuesta.ok) {
        // La API responde { error, detalles } cuando algo sale mal
        const detalle = datos.detalles ? `: ${datos.detalles.join(', ')}` : '';
        throw new Error(`${datos.error || 'Error en la petición'}${detalle}`);
    }

    return datos;
}

// ---------- Autenticación ----------
// Devuelve { token, usuario, ... } si las credenciales son correctas
export function login(email, password) {
    return pedir('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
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
