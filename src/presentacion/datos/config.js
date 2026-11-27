// Cuánto dura cada paso en modo autoplay (milisegundos)
export const DURACION_AUTOPLAY = 6000;

// API del proyecto Express (para la demo en vivo del JWT)
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Usuario de prueba con el que arranca la demo (viene del seed de ProgWeb: npm run seed-users)
export const USUARIO_DEMO = { email: 'dashboard@miecommerce.com', password: 'admin123' };
