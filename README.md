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

## Estructura

```
src/
├── assets/          imágenes, íconos
├── components/      componentes reutilizables (Layout, Sidebar, Header, ProductForm, RutaProtegida)
├── pages/           una carpeta por página (componente .jsx + su .css)
│   ├── Login/
│   ├── Home/
│   ├── Products/ProductsList, ProductView, ProductNew
│   ├── Categories/CategoriesList
│   ├── Profile/
│   └── NotFound/
├── utils/api.js     funciones fetch para hablar con la API Rest
├── utils/session.js guarda/lee el token JWT y el usuario logueado
├── App.jsx          definición de rutas
└── main.jsx         punto de entrada (monta App dentro del BrowserRouter)
```

> En Vite los componentes con JSX usan la extensión `.jsx` (en el Notion figuran como `.js`).
