# Pweb-React — Dashboard de Mi Ecommerce (Sprint 7)

Panel de administración hecho con **React + Vite** que consume la API Rest del proyecto Express
([ProgWeb](https://github.com/nolasko7/ProgWeb)). Permite ver y gestionar productos y categorías.
Tiene login con JWT contra la misma API y usa el mismo estilo visual que la app Express.

## Cómo levantarlo

1. Levantar primero la API (proyecto ProgWeb): `npm start` → queda en `http://localhost:3000`.
2. En esta carpeta:

```bash
npm install
cp .env.example .env
npm run dev            # abre en http://localhost:5173
```

## Login y JWT

- Todas las páginas están protegidas: sin sesión, `RutaProtegida` redirige a `/login`.
- El login hace `POST /api/auth/login` a la API. Solo entran usuarios con rol **admin**
  (se crean con `npm run crear-admin` en ProgWeb).
- El token JWT y los datos del usuario se guardan en `localStorage` (`utils/session.js`).
- `utils/api.js` manda el token en cada petición (`Authorization: Bearer <token>`), así funcionan
  el `POST` y el `PUT` de productos que la API protege con `verifyToken` + `requireAdmin`.
- Si el token vence (2 h por defecto) o la API responde 401, se cierra la sesión y vuelve al login.
- "Cerrar sesión" (abajo en el menú) borra el token.

## Usuarios de prueba

Vienen cargados en la `database.db` de ProgWeb (si no están, correr `npm run seed-users` allá):

| Email | Contraseña | Rol |
|---|---|---|
| dashboard@miecommerce.com | admin123 | admin |
| vendedor@miecommerce.com | admin123 | admin |
| cliente@miecommerce.com | cliente123 | consumer (el dashboard no lo deja entrar) |

## Ventas

- `/sales` (menú **Ventas**): métricas que vienen de `GET /api/stats/sales` (solo admin).
- Total vendido, cantidad de pedidos, ticket promedio y unidades vendidas.
- Productos más vendidos y ventas por categoría (barras hechas con CSS, componente `BarList`).
- Productos con menos stock (click para ir a reponerlo), pedidos por estado y últimos pedidos.
- El Home muestra además una tarjeta con el total vendido.
- Los datos salen de los pedidos de prueba de ProgWeb (`npm run seed-orders`).

## Categorías

- `/categories`: listado con la foto de cada categoría. Click en una para editarla.
- `/categories/:id`: cambiar nombre y foto (`PUT /api/categories/:id`) o eliminarla (`DELETE`).
  La API no deja eliminar una categoría que todavía tiene productos y se muestra ese aviso.
- `/categories/new`: alta de categoría (`POST /api/categories`).
- La foto puede ser una URL (`https://...`) o una ruta del servidor Express (`/images/Bebidas.png`).

## Estructura

```
src/
├── assets/          imágenes, íconos
├── components/      componentes reutilizables (Layout, Sidebar, Header, ProductForm, CategoryForm, BarList, RutaProtegida)
├── pages/           una carpeta por página (componente .jsx + su .css)
│   ├── Login/
│   ├── Home/
│   ├── Products/ProductsList, ProductView, ProductNew
│   ├── Categories/CategoriesList, CategoryView, CategoryNew
│   ├── Sales/
│   ├── Profile/
│   └── NotFound/
├── utils/api.js     funciones fetch para hablar con la API Rest
├── utils/session.js guarda/lee el token JWT y el usuario logueado
├── App.jsx          definición de rutas
└── main.jsx         punto de entrada (monta App dentro del BrowserRouter)
```

> En Vite los componentes con JSX usan la extensión `.jsx` (en el Notion figuran como `.js`).
