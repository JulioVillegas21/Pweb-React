import { useEffect, useRef, useState } from 'react';
import Icono from './Icono';
import Fragmento from './Fragmento';
import { pasos, filtrar, NODOS, CABLES, EVENTOS } from '../datos/reactPorDentro';
import './ReactPorDentro.css';

// "React por dentro": el árbol de componentes de la página Productos del dashboard.
// Se recorre paso a paso (← →) o en modo libre: escribiendo en el buscador de la mini app
// o tocando ☰, se ve qué componentes se vuelven a dibujar.

const NOMBRES = {
    app: 'App',
    ruta: 'RutaProtegida',
    layout: 'Layout',
    sidebar: 'Sidebar',
    lista: 'ProductsList',
    header: 'Header',
};

// Cuántas veces se dibujó cada componente en el recorrido guiado hasta el paso "hasta" (todos arrancan en 1)
function rendersHasta(hasta) {
    const cuenta = Object.fromEntries(Object.keys(NODOS).map((id) => [id, 1]));
    pasos.slice(0, hasta + 1).forEach((p) => (p.render || []).forEach((id) => cuenta[id]++));
    return cuenta;
}

// Una caja del árbol: nombre del componente, sus props (azul) y su estado (naranja)
function Nodo({ id, escena, renders }) {
    const filtrados = filtrar(escena.busqueda).length;
    const seDibuja = (escena.render || []).includes(id);
    const quieto = escena.render && !seDibuja;
    const clases = ['rpd-nodo', seDibuja && 'rpd-nodo-render', quieto && 'rpd-nodo-quieto', escena.cambio === id && 'rpd-nodo-cambio']
        .filter(Boolean)
        .join(' ');

    return (
        <div className={clases} style={{ left: NODOS[id].x, top: NODOS[id].y }}>
            {seDibuja && <span className="rpd-nodo-aviso">se vuelve a dibujar</span>}
            <div className="rpd-nodo-nombre">{id === 'filas' ? `li × ${filtrados}` : NOMBRES[id]}</div>
            {id === 'app' && <div className="rpd-props">Routes · Route path="/products"</div>}
            {id === 'ruta' && <div className="rpd-props">children = &lt;Layout /&gt;</div>}
            {id === 'layout' && <div className="rpd-estado">state · menuAbierto = {String(Boolean(escena.menuAbierto))}</div>}
            {id === 'sidebar' && <div className="rpd-props">props · abierto, cerrarMenu</div>}
            {id === 'lista' && (
                <>
                    <div className="rpd-estado">state · busqueda = "{escena.busqueda}"</div>
                    <div className="rpd-props">filtrados: 30 → {filtrados}</div>
                </>
            )}
            {id === 'header' && <div className="rpd-props">props · titulo, children</div>}
            {id === 'filas' && <div className="rpd-props">key = producto.id</div>}
            <span className="rpd-nodo-renders" title="Veces que se dibujó">×{renders[id]}</span>
        </div>
    );
}

function Arbol({ escena, renders, pulso }) {
    return (
        <div className="rpd-arbol">
            <svg className="rpd-cables" width="560" height="470" viewBox="0 0 560 470" aria-hidden="true">
                {Object.entries(CABLES).map(([id, d]) => (
                    <path key={id} d={d} className={(escena.props || []).includes(id) ? 'rpd-cable rpd-cable-props' : 'rpd-cable'} />
                ))}
                {escena.evento && (
                    <g key={`${escena.evento}-${pulso}`} className="rpd-evento">
                        <path d={EVENTOS[escena.evento].d} />
                        <text x={EVENTOS[escena.evento].x} y={EVENTOS[escena.evento].y}>
                            {EVENTOS[escena.evento].texto}
                        </text>
                    </g>
                )}
            </svg>
            {Object.keys(NODOS).map((id) => (
                // Si se vuelve a dibujar, la key cambia con cada render: React crea la caja de nuevo
                // y la animación de "se vuelve a dibujar" arranca otra vez
                <Nodo key={(escena.render || []).includes(id) ? `${id}-${pulso}` : id} id={id} escena={escena} renders={renders} />
            ))}
            <p className="rpd-outlet">El Outlet de Layout dibuja acá la página de la ruta actual</p>
        </div>
    );
}

// El dashboard achicado: lo que ve la persona usuaria
function MiniApp({ escena, onEscribir, onMenu }) {
    const filtrados = filtrar(escena.busqueda);

    return (
        <div className="rpd-app">
            <div className="rpd-app-url">
                <span className="rpd-app-puntos">
                    <i />
                    <i />
                    <i />
                </span>
                <span className="rpd-app-dir">localhost:5173/products</span>
            </div>
            <div className="rpd-app-cuerpo">
                {escena.menuAbierto && (
                    <>
                        <div className="rpd-app-fondo" onClick={onMenu} />
                        <nav className="rpd-app-menu">
                            <strong>MiEcommerce</strong>
                            <span>Inicio</span>
                            <span className="rpd-app-activo">Productos</span>
                            <span>Categorías</span>
                            <span>Ventas</span>
                        </nav>
                    </>
                )}
                <header className="rpd-app-header">
                    <button className="rpd-app-hamburguesa" onClick={onMenu} title="Abrir el menú (estado de Layout)">
                        ☰
                    </button>
                    <h3>Productos</h3>
                    <input value={escena.busqueda} onChange={(e) => onEscribir(e.target.value)} placeholder="Buscar por nombre..." aria-label="Probá escribir" />
                    <span className="rpd-app-boton">+ Agregar</span>
                </header>
                <ul className="rpd-app-lista">
                    {filtrados.slice(0, 5).map((p) => (
                        <li key={p.id}>
                            <span className="rpd-app-img" />
                            <b>{p.name}</b>
                            <em>${p.price}</em>
                        </li>
                    ))}
                    {filtrados.length > 5 && <li className="rpd-app-mas">… y {filtrados.length - 5} más</li>}
                    {filtrados.length === 0 && <li className="rpd-app-mas">No hay productos que coincidan con la búsqueda.</li>}
                </ul>
            </div>
        </div>
    );
}

function ReactPorDentro({ onCerrar }) {
    const [pasoIdx, setPasoIdx] = useState(0);
    // Modo libre: la persona escribe en la mini app o toca ☰ (null = recorrido guiado)
    const [libre, setLibre] = useState(null);

    const paso = pasos[pasoIdx];
    const escena = libre || paso;
    const renders = libre ? libre.renders : rendersHasta(pasoIdx);
    const pulso = libre ? libre.pulso : pasoIdx;
    const idCodigo = (libre ? pasos[libre.cambio === 'layout' ? 6 : 2] : paso).codigo;

    // Si el código no entra entero, lo desplazamos para que se vean las líneas resaltadas del paso
    const cajaCodigo = useRef(null);
    useEffect(() => {
        const caja = cajaCodigo.current;
        const primera = caja && caja.querySelector('.pres-linea-importante');
        if (!primera) return;
        const arriba = primera.getBoundingClientRect().top - caja.getBoundingClientRect().top + caja.scrollTop;
        caja.scrollTo({ top: Math.max(0, arriba - 60), behavior: 'smooth' });
    }, [idCodigo]);

    function irAPaso(i) {
        setLibre(null);
        setPasoIdx(Math.max(0, Math.min(pasos.length - 1, i)));
    }

    // En modo libre cada cambio es un render nuevo de la rama que tiene ese estado
    function cambiarLibre(cambios, rama, evento, viaja, cambio) {
        setLibre((anterior) => {
            const base = anterior || { ...escena, renders: rendersHasta(pasoIdx), pulso: 100 };
            const cuenta = { ...base.renders };
            rama.forEach((id) => cuenta[id]++);
            return { ...base, ...cambios, render: rama, evento, cambio, viaja, props: [], renders: cuenta, pulso: base.pulso + 1 };
        });
    }

    function escribir(texto) {
        cambiarLibre({ busqueda: texto }, ['lista', 'header', 'filas'], 'header-lista', `setBusqueda("${texto}") → ${filtrar(texto).length} de 30`, 'lista');
    }

    function alternarMenu() {
        const abierto = !escena.menuAbierto;
        cambiarLibre({ menuAbierto: abierto }, ['layout', 'sidebar', 'lista', 'header', 'filas'], abierto ? 'header-layout' : null, `setMenuAbierto(${abierto})`, 'layout');
    }

    // ← → para cambiar de paso (Esc lo maneja la presentación). Si se está escribiendo en el buscador, no.
    useEffect(() => {
        function alApretar(e) {
            if (e.target.tagName === 'INPUT') return;
            if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                setLibre(null);
                setPasoIdx((i) => Math.min(pasos.length - 1, i + 1));
            } else if (e.key === 'ArrowLeft') {
                setLibre(null);
                setPasoIdx((i) => Math.max(0, i - 1));
            }
        }
        window.addEventListener('keydown', alApretar);
        return () => window.removeEventListener('keydown', alApretar);
    }, []);

    return (
        <div className="rpd">
            <header className="pres-barra">
                <button className="pres-logo" onClick={onCerrar} title="Volver (Esc)">
                    MiEcommerce
                </button>
                <div className="rpd-barra-titulo">React por dentro · Árbol de componentes</div>
                <button className="pres-boton-icono" onClick={onCerrar} aria-label="Cerrar (Esc)">
                    <Icono nombre="cerrar" tamano={16} />
                </button>
            </header>

            <div className="rpd-cuerpo">
                <section className="rpd-columna">
                    <p className="pres-sobretitulo">Lo que ves</p>
                    <MiniApp escena={escena} onEscribir={escribir} onMenu={alternarMenu} />
                    <div className={escena.evento ? 'rpd-viaja rpd-viaja-evento' : 'rpd-viaja'}>
                        <span>{libre ? 'Modo libre' : `Paso ${pasoIdx + 1}`}</span>
                        <code>{escena.viaja}</code>
                    </div>
                    <p className="rpd-ayuda">Probá escribir en el buscador o tocar ☰: el árbol muestra qué se vuelve a dibujar.</p>
                </section>

                <section className="rpd-centro">
                    <p className="pres-sobretitulo">Lo que pasa adentro</p>
                    <Arbol escena={escena} renders={renders} pulso={pulso} />
                    <div className="rpd-leyenda">
                        <span className="rpd-ley-props">props bajan</span>
                        <span className="rpd-ley-evento">eventos suben</span>
                        <span className="rpd-ley-estado">estado (memoria)</span>
                        <span className="rpd-ley-render">se vuelve a dibujar</span>
                        <span className="rpd-ley-cuenta">×N veces dibujado</span>
                    </div>
                </section>

                <section className="rpd-columna rpd-explicacion">
                    {libre ? (
                        <>
                            <p className="pres-sobretitulo">Modo libre</p>
                            <h2>{libre.cambio === 'layout' ? 'Cambió el estado de Layout' : 'Cambió el estado de ProductsList'}</h2>
                            <p>
                                {libre.cambio === 'layout'
                                    ? 'menuAbierto es de Layout: se vuelve a dibujar Layout y todo lo que tiene adentro (el Sidebar y la página del Outlet).'
                                    : 'busqueda es de ProductsList: se vuelven a dibujar ProductsList, el Header y las filas. Layout y Sidebar quedan quietos. Fijate cómo suben los contadores ×N.'}
                            </p>
                            <button className="pres-boton" onClick={() => irAPaso(pasoIdx)}>
                                Volver al recorrido
                            </button>
                        </>
                    ) : (
                        <>
                            <p className="pres-sobretitulo">
                                Paso {pasoIdx + 1} de {pasos.length}
                            </p>
                            <h2 key={pasoIdx}>{paso.titulo}</h2>
                            <p>{paso.texto}</p>
                            <div className="rpd-notion">
                                <span>Notion</span>
                                {paso.notion.map((tema) => (
                                    <em key={tema}>{tema}</em>
                                ))}
                            </div>
                        </>
                    )}
                    <div className="rpd-codigo" ref={cajaCodigo}>
                        <Fragmento id={idCodigo} />
                    </div>
                </section>
            </div>

            <footer className="rpd-pie">
                <button className="pres-boton-icono" onClick={() => irAPaso(pasoIdx - 1)} disabled={!libre && pasoIdx === 0} aria-label="Paso anterior">
                    <Icono nombre="izquierda" tamano={18} />
                </button>
                <ol className="rpd-pasos">
                    {pasos.map((p, i) => (
                        <li key={p.titulo}>
                            <button className={!libre && i === pasoIdx ? 'rpd-paso rpd-paso-activo' : i < pasoIdx ? 'rpd-paso rpd-paso-visto' : 'rpd-paso'} onClick={() => irAPaso(i)}>
                                <span className="rpd-paso-punto" />
                                {p.titulo}
                            </button>
                        </li>
                    ))}
                </ol>
                <button className="pres-boton-icono" onClick={() => irAPaso(pasoIdx + 1)} disabled={!libre && pasoIdx === pasos.length - 1} aria-label="Paso siguiente">
                    <Icono nombre="derecha" tamano={18} />
                </button>
            </footer>
        </div>
    );
}

export default ReactPorDentro;
