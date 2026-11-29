import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import Diagrama from './Diagrama';
import Icono from './Icono';
import { API_URL } from '../datos/config';

// Dirección del WebSocket del servidor Express (mismo host y puerto que la API, sin /api)
const WS_URL = API_URL.replace(/^http/, 'ws').replace(/\/api\/?$/, '');

// Cuánto tarda la animación en pasar de una capa a la siguiente (milisegundos)
const DURACION_PASO = 650;

// Carriles del diagrama en vivo
const CARRILES = ['navegador', 'express', 'middleware', 'controller', 'db'];

// Convierte una traza que llegó del servidor en los pasos que recorre el diagrama
function pasosDeTraza(t) {
    const fin = { mensaje: `${t.status} · ${t.ms} ms`, titulo: 'Respuesta' };
    const pasos = [
        { desde: 'navegador', hasta: 'express', mensaje: `${t.metodo} ${t.ruta}`.slice(0, 48) },
        { desde: 'express', hasta: 'middleware', mensaje: t.tipo === 'api' ? 'cors · json · token' : 'sesión · carrito · usuario' },
    ];

    // Si un middleware cortó la petición (401/403, o un redirect al login sin tocar la base),
    // nunca llegó al controller: la respuesta sale desde los middlewares.
    const cortada = t.status === 401 || t.status === 403 || (t.status === 302 && t.consultas.length === 0);
    if (cortada) {
        return [...pasos, { desde: 'middleware', hasta: 'navegador', ...fin }];
    }

    pasos.push({ desde: 'middleware', hasta: 'controller', mensaje: 'router → controller' });
    if (t.consultas.length > 0) {
        pasos.push({ desde: 'controller', hasta: 'db', mensaje: `${t.consultas.length} consulta${t.consultas.length > 1 ? 's' : ''} SQL` });
        pasos.push({ desde: 'db', hasta: 'navegador', ...fin });
    } else {
        pasos.push({ desde: 'controller', hasta: 'navegador', ...fin });
    }
    return pasos;
}

// Colorea las palabras clave de SQL (sin librerías: un split con una expresión regular)
const PALABRAS_SQL = /\b(SELECT|FROM|WHERE|LEFT JOIN|INNER JOIN|JOIN|ON|AND|OR|ORDER BY|GROUP BY|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM|AS|COUNT|SUM|AVG|COALESCE|LOWER|DESC|ASC)\b/g;

function Sql({ texto }) {
    return (
        <code className="pres-vivo-sql">
            {texto.split(PALABRAS_SQL).map((parte, i) =>
                i % 2 === 1 ? <span key={i} className="pres-vivo-sql-clave">{parte}</span> : parte,
            )}
        </code>
    );
}

function claseStatus(status) {
    if (status >= 500) return 'pres-vivo-status pres-vivo-status-error';
    if (status >= 400) return 'pres-vivo-status pres-vivo-status-aviso';
    if (status >= 300) return 'pres-vivo-status pres-vivo-status-redirect';
    return 'pres-vivo-status';
}

function hora(ms) {
    return new Date(ms).toLocaleTimeString('es-AR');
}

// Modo en vivo: muestra en el diagrama las peticiones REALES que recibe el servidor Express.
// El servidor manda cada petición por WebSocket (middleware trazas.js de ProgWeb).
function EnVivo({ onCerrar }) {
    const [conectado, setConectado] = useState(false);
    const [trazas, setTrazas] = useState([]); // últimas peticiones, la más nueva primero
    const [elegida, setElegida] = useState(null); // la que se está animando
    const [paso, setPaso] = useState(0);
    const [urls, setUrls] = useState([]);
    const [urlIdx, setUrlIdx] = useState(0);
    const [qr, setQr] = useState('');

    // Conexión al WebSocket (se reconecta sola si se corta)
    useEffect(() => {
        let ws;
        let reintento;
        let activo = true;

        function conectar() {
            ws = new WebSocket(WS_URL);
            ws.onopen = () => setConectado(true);
            ws.onclose = () => {
                setConectado(false);
                if (activo) reintento = setTimeout(conectar, 2000);
            };
            ws.onmessage = (evento) => {
                const dato = JSON.parse(evento.data);
                // Solo nos interesan las trazas (no las de la propia presentación)
                if (dato.type !== 'traza' || dato.ruta.startsWith('/api/presentacion')) return;
                setTrazas((anteriores) => [dato, ...anteriores].slice(0, 40));
                setElegida(dato);
                setPaso(0);
            };
        }

        conectar();
        return () => {
            activo = false;
            clearTimeout(reintento);
            ws.close();
        };
    }, []);

    // Direcciones de la compu en la red, para el QR
    useEffect(() => {
        fetch(`${API_URL}/presentacion/red`)
            .then((r) => r.json())
            .then((datos) => setUrls(datos.urls || []))
            .catch(() => setUrls([]));
    }, []);

    // Genera la imagen del QR cuando cambia la dirección elegida
    useEffect(() => {
        if (!urls[urlIdx]) return;
        QRCode.toDataURL(urls[urlIdx], { margin: 1, width: 360 }).then(setQr);
    }, [urls, urlIdx]);

    // Animación: avanza un paso cada DURACION_PASO hasta llegar a la respuesta
    const pasos = elegida ? pasosDeTraza(elegida) : [];
    useEffect(() => {
        if (!elegida || paso >= pasos.length - 1) return;
        const timer = setTimeout(() => setPaso((p) => p + 1), DURACION_PASO);
        return () => clearTimeout(timer);
    }, [elegida, paso, pasos.length]);

    // El Diagrama espera un "flujo": armamos uno con los pasos de esta petición
    const flujo = elegida ? { id: `vivo-${elegida.id}`, carriles: CARRILES, pasos } : null;

    return (
        <div className="pres-vivo">
            <header className="pres-barra">
                <button className="pres-logo" onClick={onCerrar} title="Volver (Esc)">
                    MiEcommerce
                </button>
                <div className="pres-vivo-titulo">
                    <span className={conectado ? 'pres-vivo-punto pres-vivo-punto-on' : 'pres-vivo-punto'} />
                    Modo en vivo
                    <span className="pres-vivo-conexion">{conectado ? WS_URL : 'Conectando…'}</span>
                </div>
                <button className="pres-boton-icono" onClick={onCerrar} aria-label="Cerrar (Esc)">
                    <Icono nombre="cerrar" tamano={16} />
                </button>
            </header>

            <div className="pres-vivo-cuerpo">
                <main className="pres-vivo-principal">
                    {flujo ? (
                        <>
                            <div className="pres-vivo-cabecera" key={elegida.id}>
                                <span className={`pres-vivo-metodo pres-vivo-metodo-${elegida.metodo.toLowerCase()}`}>{elegida.metodo}</span>
                                <h1>{elegida.ruta}</h1>
                                <span className={claseStatus(elegida.status)}>{elegida.status}</span>
                                <span className="pres-vivo-ms">{elegida.ms} ms</span>
                            </div>
                            <p className="pres-vivo-detalle">
                                {elegida.tipo === 'api' ? 'API REST (JSON)' : 'Vista EJS (HTML)'}
                                {elegida.usuario ? ` · ${elegida.usuario}` : ' · sin sesión'} · {hora(elegida.hora)}
                            </p>

                            <Diagrama flujo={flujo} paso={Math.min(paso, pasos.length - 1)} />

                            <section className="pres-vivo-sqls">
                                <p className="pres-sobretitulo">SQL ejecutado en SQLite · {elegida.consultas.length}</p>
                                {elegida.consultas.length === 0 && <p className="pres-vivo-vacio">Esta petición no consultó la base de datos.</p>}
                                {elegida.consultas.map((sql, i) => (
                                    <Sql key={i} texto={sql} />
                                ))}
                            </section>
                        </>
                    ) : (
                        <div className="pres-vivo-espera">
                            <p className="pres-sobretitulo">Esperando peticiones</p>
                            <h1>Entrá a la tienda y mirá tu petición viajar.</h1>
                            <p>Cada vez que alguien usa la tienda o la API, la petición real aparece acá con su recorrido, el tiempo que tardó y el SQL que ejecutó.</p>
                        </div>
                    )}
                </main>

                <aside className="pres-vivo-lateral">
                    <section className="pres-vivo-qr">
                        {qr ? (
                            <button onClick={() => setUrlIdx((i) => (i + 1) % urls.length)} title="Click para probar otra dirección de red">
                                <img src={qr} alt={`QR para entrar a ${urls[urlIdx]}`} />
                            </button>
                        ) : (
                            <div className="pres-vivo-qr-vacio">{urls.length === 0 ? 'Sin red local' : 'Generando…'}</div>
                        )}
                        <div>
                            <p className="pres-vivo-qr-titulo">Escaneá con el celular</p>
                            <code>{urls[urlIdx] || 'http://localhost:3000'}</code>
                            <p className="pres-vivo-qr-ayuda">Usuario de prueba: cliente@miecommerce.com · cliente123</p>
                        </div>
                    </section>

                    <section className="pres-vivo-lista">
                        <p className="pres-sobretitulo">Últimas peticiones · {trazas.length}</p>
                        <ol>
                            {trazas.map((t) => (
                                <li key={t.id}>
                                    <button
                                        className={elegida && elegida.id === t.id ? 'pres-vivo-item pres-vivo-item-activo' : 'pres-vivo-item'}
                                        onClick={() => {
                                            setElegida(t);
                                            setPaso(0);
                                        }}
                                    >
                                        <span className={`pres-vivo-metodo pres-vivo-metodo-${t.metodo.toLowerCase()}`}>{t.metodo}</span>
                                        <span className="pres-vivo-item-ruta">{t.ruta}</span>
                                        <span className={claseStatus(t.status)}>{t.status}</span>
                                        <span className="pres-vivo-item-ms">{t.ms} ms</span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </section>
                </aside>
            </div>
        </div>
    );
}

export default EnVivo;
