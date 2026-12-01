import './DetallePeticion.css';

// Detalle de una petición del modo en vivo, en pestañas:
//  - Cómo se armó: cada middleware, router, ruta, consulta SQL y la respuesta, con los milisegundos
//  - Request: lo que mandó el navegador (línea inicial, headers, query y body)
//  - Response: lo que contestó Express (status, headers y body)
//  - SQL: las consultas que se ejecutaron en SQLite
// Todo viene del middleware trazas.js de ProgWeb (los datos sensibles ya llegan tapados).

const PESTANAS = [
    { id: 'armado', texto: 'Cómo se armó' },
    { id: 'request', texto: 'Request' },
    { id: 'response', texto: 'Response' },
    { id: 'sql', texto: 'SQL' },
];

// Qué hace cada middleware conocido (el nombre es el de la función que ejecutó Express)
const QUE_HACE = {
    serveStatic: ['express.static', '¿Es un archivo de /public (css, js, imagen)? No → sigue.'],
    corsMiddleware: ['cors()', 'Agrega Access-Control-Allow-Origin para que el dashboard (otro puerto) pueda leer la respuesta.'],
    jsonParser: ['express.json()', 'Si el body viene en JSON, lo convierte en objeto → req.body.'],
    urlencodedParser: ['express.urlencoded()', 'Si el body es un formulario HTML, lo convierte en objeto → req.body.'],
    session: ['express-session', 'Lee la cookie connect.sid y carga los datos de la sesión → req.session.'],
    initCart: ['initCart', 'Prepara el carrito de la sesión y deja el contador para las vistas.'],
    cargarUsuario: ['cargarUsuario', 'Deja el usuario logueado en res.locals.user (el header cambia según el rol).'],
    verifyToken: ['verifyToken', 'Valida el JWT del header Authorization: Bearer … → req.user.'],
    requireAdmin: ['requireAdmin', 'Solo deja pasar si req.user tiene rol admin (si no, 403).'],
    requireLogin: ['requireLogin', 'Exige sesión iniciada (si no, redirige al login).'],
    requireAdminSession: ['requireAdminSession', 'Exige sesión de administrador (si no, 403).'],
    soloInvitados: ['soloInvitados', 'Si ya hay sesión iniciada, no tiene sentido ver el login: redirige.'],
};

// Rol de cada paso para la etiqueta de color.
// Las funciones que corren después de que coincide una ruta son sus handlers: la que contesta es el controller.
function conRoles(pasos) {
    const indiceRespuesta = pasos.findIndex((p) => p.tipo === 'respuesta');
    let dentroDeRuta = false;
    let quienRespondio = -1;
    pasos.forEach((p, i) => {
        if (p.tipo === 'funcion' && (indiceRespuesta === -1 || i < indiceRespuesta)) quienRespondio = i;
    });

    return pasos.map((p, i) => {
        if (p.tipo === 'ruta') dentroDeRuta = true;
        if (p.tipo !== 'funcion') return { ...p, rol: p.tipo };
        const esConocido = Boolean(QUE_HACE[p.nombre]);
        const esController = dentroDeRuta && i === quienRespondio && !esConocido;
        return { ...p, rol: esController ? 'controller' : 'middleware' };
    });
}

const ETIQUETA_ROL = {
    llega: 'llega',
    middleware: 'middleware',
    router: 'router',
    ruta: 'ruta',
    controller: 'controller',
    sql: 'SQL',
    respuesta: 'respuesta',
    enviada: 'enviada',
};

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

// JSON con colores: claves, textos, números y true/false/null
const TOKENS_JSON = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;

function Json({ valor }) {
    const texto = JSON.stringify(valor, null, 2);
    const partes = [];
    let ultimo = 0;
    for (const m of texto.matchAll(TOKENS_JSON)) {
        if (m.index > ultimo) partes.push(texto.slice(ultimo, m.index));
        let clase = 'pres-json-numero';
        if (m[1]) clase = m[2] ? 'pres-json-clave' : 'pres-json-texto';
        else if (m[3]) clase = 'pres-json-literal';
        partes.push(
            <span key={m.index} className={clase}>
                {m[1] && m[2] ? m[1] : m[0]}
            </span>,
        );
        if (m[1] && m[2]) partes.push(m[2]);
        ultimo = m.index + m[0].length;
    }
    partes.push(texto.slice(ultimo));
    return <pre className="pres-http-body">{partes}</pre>;
}

function Headers({ headers }) {
    const filas = Object.entries(headers || {});
    if (filas.length === 0) return null;
    return (
        <dl className="pres-http-headers">
            {filas.map(([nombre, valor]) => (
                <div key={nombre}>
                    <dt>{nombre}:</dt>
                    <dd>{valor}</dd>
                </div>
            ))}
        </dl>
    );
}

function Cuerpo({ body, vacio }) {
    if (!body) return <p className="pres-vivo-vacio">{vacio}</p>;
    if (body.formato === 'json') return <Json valor={body.valor} />;
    return (
        <>
            <pre className="pres-http-body pres-http-html">{body.valor}</pre>
            {body.recortado && <p className="pres-http-nota">Se muestran los primeros caracteres: el documento completo es más largo.</p>}
        </>
    );
}

function Request({ request }) {
    return (
        <div className="pres-http">
            <p className="pres-http-linea">{request.linea}</p>
            <Headers headers={request.headers} />
            {request.query && (
                <>
                    <p className="pres-http-subtitulo">Query string · req.query</p>
                    <Json valor={request.query} />
                </>
            )}
            <p className="pres-http-subtitulo">Body · req.body</p>
            <Cuerpo body={request.body ? { formato: 'json', valor: request.body } : null} vacio="Sin body (los GET no mandan body)." />
        </div>
    );
}

function Response({ response }) {
    return (
        <div className="pres-http">
            <p className="pres-http-linea">{response.linea}</p>
            <Headers headers={response.headers} />
            <p className="pres-http-subtitulo">Body · {response.bytes} bytes</p>
            <Cuerpo body={response.body} vacio="Sin body (por ejemplo un redirect: el navegador va a la dirección del header Location)." />
        </div>
    );
}

function Armado({ pasos }) {
    return (
        <ol className="pres-armado">
            {conRoles(pasos).map((p, i) => (
                <li key={i} className={`pres-armado-paso pres-armado-${p.rol}`} style={{ animationDelay: `${Math.min(i, 20) * 40}ms` }}>
                    <span className="pres-armado-tiempo">+{p.t} ms</span>
                    <span className="pres-armado-rol">{ETIQUETA_ROL[p.rol] || p.rol}</span>
                    <div className="pres-armado-texto">
                        <TextoPaso paso={p} />
                    </div>
                </li>
            ))}
        </ol>
    );
}

function TextoPaso({ paso }) {
    switch (paso.tipo) {
        case 'llega':
            return (
                <>
                    <strong>Llega la petición</strong> <code>{paso.texto}</code>
                </>
            );
        case 'router':
            return (
                <>
                    <strong>Router</strong> montado en <code>{paso.ruta}</code>
                </>
            );
        case 'ruta':
            return (
                <>
                    <strong>Coincide la ruta</strong> <code>{paso.metodo} {paso.ruta}</code>
                    {Object.keys(paso.params || {}).length > 0 && (
                        <span className="pres-armado-desc">
                            req.params = <code>{JSON.stringify(paso.params)}</code>
                        </span>
                    )}
                </>
            );
        case 'funcion': {
            const conocido = QUE_HACE[paso.nombre];
            if (conocido) {
                return (
                    <>
                        <code>{conocido[0]}</code>
                        <span className="pres-armado-desc">{conocido[1]}</span>
                    </>
                );
            }
            return (
                <>
                    <code>{paso.nombre}()</code>
                    {paso.rol === 'controller' && <span className="pres-armado-desc">Controller: pide los datos al service y arma la respuesta.</span>}
                </>
            );
        }
        case 'sql':
            return <Sql texto={paso.texto} />;
        case 'respuesta':
            return (
                <>
                    <strong>Arma la respuesta</strong> <code>{paso.texto}</code>
                </>
            );
        case 'enviada':
            return (
                <>
                    <strong>Respuesta enviada</strong> <code>{paso.texto}</code>
                </>
            );
        default:
            return <code>{paso.texto || paso.nombre}</code>;
    }
}

function DetallePeticion({ traza, pestana, onPestana }) {
    // Trazas de un servidor viejo (sin request/response): solo se puede mostrar el SQL
    const completa = Boolean(traza.request && traza.response && traza.pasos);

    return (
        <section className="pres-detalle">
            <div className="pres-detalle-pestanas" role="tablist">
                {PESTANAS.map((p) => (
                    <button
                        key={p.id}
                        role="tab"
                        aria-selected={pestana === p.id}
                        className={pestana === p.id ? 'pres-detalle-pestana pres-detalle-pestana-activa' : 'pres-detalle-pestana'}
                        onClick={() => onPestana(p.id)}
                    >
                        {p.texto}
                        {p.id === 'sql' && <span className="pres-detalle-cantidad">{traza.consultas.length}</span>}
                    </button>
                ))}
            </div>

            <div className="pres-detalle-contenido" key={`${traza.id}-${pestana}`}>
                {pestana === 'sql' ? (
                    <div className="pres-detalle-sqls">
                        {traza.consultas.length === 0 && <p className="pres-vivo-vacio">Esta petición no consultó la base de datos.</p>}
                        {traza.consultas.map((sql, i) => (
                            <Sql key={i} texto={sql} />
                        ))}
                    </div>
                ) : !completa ? (
                    <p className="pres-vivo-vacio">El servidor no mandó este detalle: reiniciá ProgWeb para tener la versión nueva de trazas.js.</p>
                ) : pestana === 'request' ? (
                    <Request request={traza.request} />
                ) : pestana === 'response' ? (
                    <Response response={traza.response} />
                ) : (
                    <Armado pasos={traza.pasos} />
                )}
            </div>
        </section>
    );
}

export default DetallePeticion;
