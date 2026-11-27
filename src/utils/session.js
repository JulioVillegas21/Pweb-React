// Manejo de la sesión del dashboard con JWT.
// Cuando la persona inicia sesión, la API devuelve un token y los datos del usuario.
// Los guardamos en localStorage para que sigan ahí aunque se recargue la página.

const CLAVE_TOKEN = 'token';
const CLAVE_USUARIO = 'usuario';

export function guardarSesion(token, usuario) {
    localStorage.setItem(CLAVE_TOKEN, token);
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

export function cerrarSesion() {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
}

// El JWT tiene 3 partes separadas por puntos: header.payload.firma
// El payload es JSON en base64 y trae "exp": la fecha de vencimiento (en segundos)
function tokenVencido(token) {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000 < Date.now();
    } catch {
        return true; // si no se puede leer, lo tomamos como inválido
    }
}

// Devuelve el token si existe y no venció; si venció, borra la sesión
export function getToken() {
    const token = localStorage.getItem(CLAVE_TOKEN);
    if (!token) return null;

    if (tokenVencido(token)) {
        cerrarSesion();
        return null;
    }
    return token;
}

// Usuario logueado ({ id, name, email, role }) o null si no hay sesión
export function getUsuarioActual() {
    if (!getToken()) return null;
    return JSON.parse(localStorage.getItem(CLAVE_USUARIO));
}
