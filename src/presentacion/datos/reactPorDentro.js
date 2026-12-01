// Datos de "React por dentro": el árbol de componentes de la página Productos del dashboard,
// recorrido paso a paso mientras alguien busca "vi". Cada paso se vincula con el Notion de React.

// Los 30 productos del seed de ProgWeb (copiados para que esta sección funcione sin el servidor)
export const productos = [
    [1, 'Whisky Jack Daniels Honey 750ml', 19900], [2, 'Vino Malbec Reserva 750ml', 8500], [3, 'Gin Premium Artesanal 700ml', 14200],
    [4, 'Notebook Lenovo ThinkPad 14"', 249999], [5, 'Smart TV Samsung 55" 4K UHD', 189999], [6, 'Smartphone Xiaomi Redmi 128GB', 99999],
    [7, 'Auriculares Inalámbricos Bluetooth', 34500], [8, 'Café de Especialidad en Grano 500g', 6800], [9, 'Chocolate Amargo 70% Cacao 100g', 3200],
    [10, 'Aceite de Oliva Extra Virgen 500ml', 5400], [11, 'Kit de Limpieza y Cuidado Automotriz', 15900], [12, 'Compresor de Aire Portátil 12V', 21500],
    [13, 'Cafetera Espresso Automática', 89000], [14, 'Lámpara de Escritorio LED Inteligente', 12400], [15, 'Zapatillas Deportivas Urbanas', 45900],
    [16, 'Buzo Hoodie Algodón Oversize', 22000], [17, 'Consola de Videojuegos Next-Gen', 380000], [18, 'Joystick Inalámbrico Ergonómico', 32000],
    [19, 'Mochila Antirrobo Impermeable', 18700], [20, 'Termo de Acero Inoxidable 1L', 24500], [21, 'Cerveza Artesanal IPA Pack x6', 11800],
    [22, 'Monitor Gamer 27 pulgadas 165Hz', 215000], [23, 'Caja de Snacks Saludables', 9600], [24, 'Soporte Magnético para Celular', 7800],
    [25, 'Set de Organizadores para Cocina', 16400], [26, 'Campera Impermeable Liviana', 37900], [27, 'Silla Gamer Ergonómica', 179000],
    [28, 'Botella Térmica Inteligente 750ml', 28900], [29, 'Teclado Mecánico RGB', 62500], [30, 'Aspiradora Robot Inteligente', 145000],
].map(([id, name, price]) => ({ id, name, price }));

// El mismo filtro que ProductsList.jsx
export function filtrar(busqueda) {
    return productos.filter((p) => p.name.toLowerCase().includes(busqueda.trim().toLowerCase()));
}

// Nodos del árbol (componentes reales del dashboard) y su lugar en el dibujo (canvas de 560 x 470)
export const NODOS = {
    app: { x: 195, y: 10 },
    ruta: { x: 195, y: 84 },
    layout: { x: 195, y: 158 },
    sidebar: { x: 20, y: 262 },
    lista: { x: 345, y: 262 },
    header: { x: 205, y: 392 },
    filas: { x: 390, y: 392 },
};

// Cables padre → hijo (por donde bajan las props)
export const CABLES = {
    'app-ruta': 'M280 68 V84',
    'ruta-layout': 'M280 142 V158',
    'layout-sidebar': 'M280 216 C280 240, 105 236, 105 262',
    'layout-lista': 'M280 216 C280 240, 430 236, 430 262',
    'lista-header': 'M430 320 C430 356, 290 356, 290 392',
    'lista-filas': 'M430 320 C430 356, 475 356, 475 392',
};

// Eventos que suben de un hijo a un padre
export const EVENTOS = {
    'header-lista': { d: 'M262 392 C236 352, 300 318, 343 300', texto: 'onChange ↑', x: 196, y: 354 },
    'header-layout': { d: 'M300 392 C292 340, 262 300, 262 218', texto: 'abrirMenu ↑', x: 186, y: 300 },
};

const RAMA_LISTA = ['lista', 'header', 'filas'];

export const pasos = [
    {
        titulo: 'Una página es un árbol de componentes',
        texto: 'App elige la ruta, RutaProtegida deja pasar (llega como children), Layout dibuja el Sidebar y, en su <Outlet />, la página de la ruta: ProductsList, con su Header y un <li> por producto. Cada caja es una función que devuelve JSX, encajada dentro de otra.',
        notion: ['¿Qué es un componente?', 'Componentes dentro de componentes'],
        codigo: 'react.rutas',
        busqueda: '',
        viaja: 'URL /products → <Route> → <ProductsList />',
    },
    {
        titulo: 'Las props bajan de padre a hijo',
        texto: 'Cada padre le pasa datos a sus hijos como si fueran atributos: Layout le pasa abierto y cerrarMenu al Sidebar; ProductsList le pasa titulo y children (el buscador y el botón) al Header, y cada producto a su <li> con una key. Los hijos solo las leen: las props son inmutables.',
        notion: ['Props', 'children', '¿Cómo listar componentes? (key)'],
        codigo: 'react.header',
        busqueda: '',
        props: ['layout-sidebar', 'lista-header', 'lista-filas'],
        viaja: 'titulo="Productos" · children · key={producto.id}',
    },
    {
        titulo: 'Escribís "v": el evento sube',
        texto: 'El input se ve dentro del Header, pero su onChange es una función de ProductsList (viajó en children). Al escribir, React llama a esa función con el evento: el dato sube del hijo al padre que tiene el estado.',
        notion: ['Respondiendo a eventos'],
        codigo: 'react.filtro',
        busqueda: 'v',
        evento: 'header-lista',
        viaja: 'onChange(e) → setBusqueda(e.target.value)',
    },
    {
        titulo: 'setBusqueda cambia el estado',
        texto: 'busqueda es la memoria de ProductsList (useState). setBusqueda("v") no cambia la variable en ese instante: le avisa a React que el componente tiene un estado nuevo y que hay que volver a dibujarlo.',
        notion: ['Estados', 'Hooks (useState)'],
        codigo: 'react.listaEstado',
        busqueda: 'v',
        cambio: 'lista',
        viaja: 'busqueda: "" → "v"',
    },
    {
        titulo: 'React vuelve a dibujar esa rama',
        texto: 'React vuelve a ejecutar ProductsList con busqueda = "v": filter calcula los productos que coinciden y .map arma un <li> por cada uno. Se vuelven a dibujar ProductsList y sus hijos; Layout y Sidebar no, porque su estado no cambió.',
        notion: ['Estados y renderizaciones'],
        codigo: 'react.listaRender',
        busqueda: 'v',
        cambio: 'lista',
        render: RAMA_LISTA,
        viaja: 'render de ProductsList → Header y <li>',
    },
    {
        titulo: 'Otra letra: "vi"',
        texto: 'Se repite el mismo ciclo: evento → setBusqueda → render. La lista queda en 4 productos sin pedirle nada a la API: el filtro es un cálculo puro que se hace en cada render con lo que ya está en el estado.',
        notion: ['Componentes puros', 'Estados y renderizaciones'],
        codigo: 'react.filtro',
        busqueda: 'vi',
        evento: 'header-lista',
        cambio: 'lista',
        render: RAMA_LISTA,
        viaja: 'setBusqueda("vi") → 4 de 30, sin fetch',
    },
    {
        titulo: 'Abrir el menú: el estado vive más arriba',
        texto: 'El botón ☰ también está en el Header, pero el estado menuAbierto es de Layout, que le pasó abrirMenu con <Outlet context={{ abrirMenu }}> sin pasar por cada página. Como cambia el estado de Layout, se vuelve a dibujar Layout con todo lo que tiene adentro, y el Sidebar se abre.',
        notion: ['Contexto (evitar el prop drilling)', 'Estados y renderizaciones'],
        codigo: 'react.layout',
        busqueda: 'vi',
        menuAbierto: true,
        evento: 'header-layout',
        cambio: 'layout',
        render: ['layout', 'sidebar', ...RAMA_LISTA],
        viaja: 'abrirMenu() → setMenuAbierto(true)',
    },
];
