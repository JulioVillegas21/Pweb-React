import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Layout from './components/Layout/Layout';
import Home from './pages/Home/Home';
import ProductsList from './pages/Products/ProductsList/ProductsList';
import ProductView from './pages/Products/ProductView/ProductView';
import ProductNew from './pages/Products/ProductNew/ProductNew';
import CategoriesList from './pages/Categories/CategoriesList/CategoriesList';
import Profile from './pages/Profile/Profile';
import NotFound from './pages/NotFound/NotFound';

// Mapa de rutas de la app: cada path muestra una página.
// Todas están anidadas dentro de Layout, así comparten el Sidebar y el Main Area.
function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/home" element={<Navigate to="/" replace />} />
                <Route path="/products" element={<ProductsList />} />
                {/* /products/new va antes que /products/:id para que "new" no se tome como un id */}
                <Route path="/products/new" element={<ProductNew />} />
                <Route path="/products/:id" element={<ProductView />} />
                <Route path="/categories" element={<CategoriesList />} />
                <Route path="/profile" element={<Profile />} />
                {/* Ruta por defecto: cualquier otra dirección (o que todavía no existe) muestra el 404 */}
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}

export default App;
