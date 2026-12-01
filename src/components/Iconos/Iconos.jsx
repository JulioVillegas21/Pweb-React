// Íconos del menú en un solo color (blanco y negro), dibujados con SVG.
// Usan "currentColor": toman el color del texto, así quedan grises en las opciones
// normales y blancos en la opción activa del Sidebar.

// Base común: trazo de 2px, sin relleno, 20x20
function Icono({ children }) {
    return (
        <svg
            className="icono"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

export function IconoInicio() {
    return (
        <Icono>
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9v11h5v-6h4v6h5V9" />
        </Icono>
    );
}

export function IconoProductos() {
    return (
        <Icono>
            <path d="M21 8 12 3 3 8v8l9 5 9-5Z" />
            <path d="m3 8 9 5 9-5" />
            <path d="M12 13v8" />
        </Icono>
    );
}

export function IconoCategorias() {
    return (
        <Icono>
            <path d="M3 3h8l10 10-8 8L3 11Z" />
            <circle cx="7.5" cy="7.5" r="1.5" />
        </Icono>
    );
}

export function IconoVentas() {
    return (
        <Icono>
            <path d="M3 3v18h18" />
            <path d="m7 15 4-4 3 3 5-6" />
        </Icono>
    );
}
