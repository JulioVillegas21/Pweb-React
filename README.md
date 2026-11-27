# Pweb-React — Dashboard de Mi Ecommerce (Sprint 7)

Panel de administración hecho con **React + Vite** que consume la API Rest del proyecto Express
([ProgWeb](https://github.com/nolasko7/ProgWeb)). Permite ver y gestionar productos y categorías.
En este sprint no hay login ni sesiones.

## Cómo levantarlo

1. Levantar primero la API (proyecto ProgWeb): `npm start` → queda en `http://localhost:3000`.
2. En esta carpeta:

```bash
npm install
cp .env.example .env   # y completar VITE_API_TOKEN (ver abajo)
npm run dev            # abre en http://localhost:5173
```

### Token para crear/editar productos

La API exige un token de admin para `POST` y `PUT` (Sprint 6). Para obtenerlo, con la API levantada
(y el admin creado con `npm run crear-admin` en ProgWeb):

```bash
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"<email admin>\",\"password\":\"<clave admin>\"}"
```

Copiar el `token` de la respuesta en `VITE_API_TOKEN` del `.env` y reiniciar `npm run dev`.
Para solo **ver** productos y categorías no hace falta el token.

## Estructura

```
src/
├── assets/          imágenes, íconos
├── components/      componentes reutilizables (Layout, Sidebar, Header, ProductForm)
├── pages/           una carpeta por página (componente .jsx + su .css)
│   ├── Home/
│   ├── Products/ProductsList, ProductView, ProductNew
│   ├── Categories/CategoriesList
│   ├── Profile/
│   └── NotFound/
├── utils/api.js     funciones fetch para hablar con la API Rest
├── App.jsx          definición de rutas
└── main.jsx         punto de entrada (monta App dentro del BrowserRouter)
```

> En Vite los componentes con JSX usan la extensión `.jsx` (en el Notion figuran como `.js`).
