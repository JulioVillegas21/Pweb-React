import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Layout from './components/Layout/Layout';
import RutaProtegida from './components/RutaProtegida/RutaProtegida';
import Login from './pages/Login/Login';
import Home from './pages/Home/Home';
import ProductsList from './pages/Products/ProductsList/ProductsList';
import ProductView from './pages/Products/ProductView/ProductView';
import ProductNew from './pages/Products/ProductNew/ProductNew';
import CategoriesList from './pages/Categories/CategoriesList/CategoriesList';
import CategoryView from './pages/Categories/CategoryView/CategoryView';
import CategoryNew from './pages/Categories/CategoryNew/CategoryNew';
import Sales from './pages/Sales/Sales';
import Profile from './pages/Profile/Profile';
import NotFound from './pages/NotFound/NotFound';

// La presentación está en su propia carpeta (src/presentacion) y se carga aparte (lazy):
// su código no se descarga al usar el dashboard.
const Presentacion = lazy(() => import('./presentacion/Presentacion'));

// Mapa de rutas de la app: cada path muestra una página.
function App() {
    return (
        <Routes>
            {/* Pública: inicio de sesión */}
            <Route path="/login" element={<Login />} />

            {/* Pública: presentación para la defensa del proyecto */}
            <Route
                path="/presentacion"
                element={
                    <Suspense fallback={null}>
                        <Presentacion />
                    </Suspense>
                }
            />

            {/* Todas las demás necesitan sesión (RutaProtegida) y comparten el Layout (Sidebar + Main Area) */}
            <Route
                element={
                    <RutaProtegida>
                        <Layout />
                    </RutaProtegida>
                }
            >
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Navigate to="/" replace />} />
                <Route path="/products" element={<ProductsList />} />
                {/* /products/new va antes que /products/:id para que "new" no se tome como un id */}
                <Route path="/products/new" element={<ProductNew />} />
                <Route path="/products/:id" element={<ProductView />} />
                <Route path="/categories" element={<CategoriesList />} />
                <Route path="/categories/new" element={<CategoryNew />} />
                <Route path="/categories/:id" element={<CategoryView />} />
                <Route path="/sales" element={<Sales />} />
                <Route path="/profile" element={<Profile />} />
                {/* Ruta por defecto: cualquier otra dirección (o que todavía no existe) muestra el 404 */}
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}

export default App;
