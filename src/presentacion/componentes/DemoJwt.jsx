import { useState } from 'react';
import Icono from './Icono';
import { API_URL, USUARIO_DEMO } from '../datos/config';

// ---- Base64URL (el formato de cada parte del JWT) ----
function base64UrlAJson(parte) {
    const base64 = parte.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(parte.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)); // TextDecoder: para que los acentos se lean bien
}

function jsonABase64Url(objeto) {
    const bytes = new TextEncoder().encode(JSON.stringify(objeto));
    return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fecha(segundos) {
    return new Date(segundos * 1000).toLocaleString('es-AR');
}

// Demo en vivo contra la API real: pedir un token, usarlo, y ver qué pasa si se altera.
// No toca el localStorage del dashboard: el token solo vive en este componente.
function DemoJwt({ onCerrar }) {
    const [email, setEmail] = useState(USUARIO_DEMO.email);
    const [password, setPassword] = useState(USUARIO_DEMO.password);
    const [token, setToken] = useState('');
    const [error, setError] = useState('');
    const [pruebas, setPruebas] = useState([]); // resultados de llamar a /auth/me

    async function pedirToken(e) {
        e.preventDefault();
        setError('');
        setPruebas([]);
        try {
            const respuesta = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const datos = await respuesta.json();
            if (!respuesta.ok) throw new Error(`${respuesta.status} · ${datos.error}`);
            setToken(datos.token);
        } catch (err) {
            setToken('');
            setError(err.message === 'Failed to fetch' ? 'No se pudo conectar con la API. ¿Está levantado ProgWeb en el puerto 3000?' : err.message);
        }
    }

    // Llama a GET /api/auth/me (protegida con verifyToken) con el token que se le pase
    async function probar(nombre, tokenAUsar) {
        const headers = tokenAUsar ? { Authorization: `Bearer ${tokenAUsar}` } : {};
        try {
            const respuesta = await fetch(`${API_URL}/auth/me`, { headers });
            const datos = await respuesta.json();
            setPruebas((anteriores) => [{ nombre, status: respuesta.status, datos }, ...anteriores].slice(0, 3));
        } catch {
            setError('No se pudo conectar con la API.');
        }
    }

    // Cambia el payload (rol y nombre) pero deja la firma original → la firma ya no coincide
    function tokenAlterado() {
        const [header, payload, firma] = token.split('.');
        const datos = base64UrlAJson(payload);
        return [header, jsonABase64Url({ ...datos, name: 'Hacker', role: 'superadmin' }), firma].join('.');
    }

    const partes = token ? token.split('.') : [];
    const header = token ? base64UrlAJson(partes[0]) : null;
    const payload = token ? base64UrlAJson(partes[1]) : null;

    return (
        <div className="pres-modal-fondo" onClick={onCerrar}>
            <div className="pres-modal" onClick={(e) => e.stopPropagation()}>
                <header className="pres-panel-cabecera">
                    <div>
                        <span className="pres-panel-paso">Demo en vivo contra la API</span>
                        <h2>Anatomía de un JWT</h2>
                    </div>
                    <button className="pres-cerrar" onClick={onCerrar} aria-label="Cerrar (Esc)">
                        <Icono nombre="cerrar" tamano={16} />
                    </button>
                </header>

                <form className="pres-demo-form" onSubmit={pedirToken}>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required aria-label="Email" />
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required aria-label="Contraseña" />
                    <button className="pres-boton pres-boton-principal" type="submit">
                        Pedir token
                    </button>
                </form>
                {error && <p className="pres-demo-error">{error}</p>}

                {token && (
                    <>
                        <div className="pres-token" title="header.payload.firma">
                            <span className="pres-token-header">{partes[0]}</span>.
                            <span className="pres-token-payload">{partes[1]}</span>.
                            <span className="pres-token-firma">{partes[2]}</span>
                        </div>

                        <div className="pres-token-partes">
                            <div className="pres-token-parte pres-borde-header">
                                <h3>Header</h3>
                                <pre>{JSON.stringify(header, null, 2)}</pre>
                                <p>Algoritmo de la firma (HS256).</p>
                            </div>
                            <div className="pres-token-parte pres-borde-payload">
                                <h3>Payload</h3>
                                <pre>{JSON.stringify(payload, null, 2)}</pre>
                                <p>
                                    Emitido: {fecha(payload.iat)}<br />
                                    Vence: {fecha(payload.exp)}
                                </p>
                            </div>
                            <div className="pres-token-parte pres-borde-firma">
                                <h3>Firma</h3>
                                <pre>{'HMACSHA256(\n  header + "." + payload,\n  JWT_SECRET\n)'}</pre>
                                <p>Se calcula con el secreto del .env. Sin el secreto no se puede falsificar.</p>
                            </div>
                        </div>

                        <p className="pres-demo-nota">
                            El payload se lee sin el secreto (es base64, no está encriptado): por eso nunca va la contraseña adentro.
                        </p>

                        <div className="pres-demo-pruebas">
                            <button className="pres-boton" onClick={() => probar('Con el token', token)}>Usar el token</button>
                            <button className="pres-boton" onClick={() => probar('Payload alterado', tokenAlterado())}>Alterar el payload</button>
                            <button className="pres-boton" onClick={() => probar('Sin token', null)}>Sin token</button>
                        </div>

                        {pruebas.map((prueba, i) => (
                            <div key={i} className={prueba.status === 200 ? 'pres-respuesta pres-respuesta-ok' : 'pres-respuesta pres-respuesta-error'}>
                                <strong>
                                    {prueba.nombre} → {prueba.status} {prueba.status === 200 ? 'OK' : 'Unauthorized'}
                                </strong>
                                <pre>{JSON.stringify(prueba.datos, null, 2)}</pre>
                            </div>
                        ))}
                    </>
                )}
            </div>
        </div>
    );
}

export default DemoJwt;
