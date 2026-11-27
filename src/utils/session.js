// Usuario que está usando el dashboard.
// Todavía no hay login ni sesiones (llegan en el próximo sprint), así que devolvemos un usuario fijo.
// Cuando se implementen las sesiones, solo hay que cambiar esta función y los componentes
// que la usan (Sidebar, Home, Profile) van a mostrar el usuario real sin tocarlos.
export function getUsuarioActual() {
    return { name: 'Admin', email: 'admin@miecommerce.com', role: 'admin' };
}
