import Diagrama from './Diagrama';
import Icono from './Icono';
import { DURACION_AUTOPLAY } from '../datos/config';

// Pantalla de un flujo: barra superior, diagrama animado, el paso actual y la línea de tiempo
function Escena({
    flujos, flujoIdx, paso, autoplay,
    onElegirFlujo, onElegirPaso, onSiguiente, onAnterior, onPortada, onAutoplay, onVerCodigo, onDemo,
}) {
    const flujo = flujos[flujoIdx];
    const actual = flujo.pasos[paso];
    const esUltimo = paso === flujo.pasos.length - 1;

    return (
        <div className="pres-escena">
            <header className="pres-barra">
                <button className="pres-logo" onClick={onPortada} title="Volver a la portada (Esc)">
                    MiEcommerce
                </button>

                {/* Control segmentado con los flujos */}
                <nav className="pres-segmentos">
                    {flujos.map((f, i) => (
                        <button
                            key={f.id}
                            className={i === flujoIdx ? 'pres-segmento pres-segmento-activo' : 'pres-segmento'}
                            onClick={() => onElegirFlujo(i)}
                            title={`${f.titulo} (${i + 1})`}
                        >
                            {f.corto}
                        </button>
                    ))}
                </nav>

                <button className="pres-boton-icono" onClick={onAutoplay} title={autoplay ? 'Pausar (P)' : 'Reproducir (P)'} aria-label={autoplay ? 'Pausar' : 'Reproducir'}>
                    <Icono nombre={autoplay ? 'pausa' : 'play'} tamano={16} />
                </button>
            </header>

            <section className="pres-titulo-flujo">
                <p className="pres-sobretitulo">{flujo.subtitulo}</p>
                <h1>{flujo.titulo}</h1>
            </section>

            <Diagrama flujo={flujo} paso={paso} />

            {/* Paso actual. key: se reinicia la animación de entrada en cada paso */}
            <section className="pres-paso" key={`${flujo.id}-${paso}`}>
                <div className="pres-paso-texto">
                    <p className="pres-paso-numero">
                        Paso {paso + 1} de {flujo.pasos.length}
                    </p>
                    <h2>{actual.titulo}</h2>
                    <p>{actual.explicacion}</p>
                    {esUltimo && flujo.cierre && (
                        <div className="pres-cierre">
                            <span>En resumen</span>
                            <p>{flujo.cierre}</p>
                        </div>
                    )}
                </div>
                <div className="pres-paso-acciones">
                    <button className="pres-boton pres-boton-principal" onClick={onVerCodigo}>
                        <Icono nombre="codigo" tamano={16} /> Ver código
                    </button>
                    {actual.demo && (
                        <button className="pres-boton" onClick={onDemo}>
                            Probar en vivo
                        </button>
                    )}
                </div>
                {autoplay && <div className="pres-progreso" style={{ animationDuration: `${DURACION_AUTOPLAY}ms` }} />}
            </section>

            <footer className="pres-pie">
                <button className="pres-boton-icono" onClick={onAnterior} aria-label="Paso anterior">
                    <Icono nombre="izquierda" tamano={18} />
                </button>

                {/* Línea de tiempo: click en un paso = ir a ese paso y abrir su código */}
                <ol className="pres-linea-tiempo">
                    {flujo.pasos.map((p, i) => (
                        <li key={i}>
                            <button
                                className={['pres-hito', i === paso && 'pres-hito-actual', i < paso && 'pres-hito-hecho'].filter(Boolean).join(' ')}
                                onClick={() => onElegirPaso(i)}
                                title={`${i + 1}. ${p.titulo}`}
                            >
                                <span className="pres-hito-punto" />
                                <span className="pres-hito-texto">{p.titulo}</span>
                            </button>
                        </li>
                    ))}
                </ol>

                <button className="pres-boton-icono" onClick={onSiguiente} aria-label="Paso siguiente">
                    <Icono nombre="derecha" tamano={18} />
                </button>
            </footer>
        </div>
    );
}

export default Escena;
