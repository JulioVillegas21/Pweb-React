import Diagrama from './Diagrama';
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
                    <strong>Mi</strong>Ecommerce
                </button>

                <nav className="pres-pestanias">
                    {flujos.map((f, i) => (
                        <button
                            key={f.id}
                            className={i === flujoIdx ? 'pres-pestania pres-pestania-activa' : 'pres-pestania'}
                            onClick={() => onElegirFlujo(i)}
                            title={`${f.titulo} (${i + 1})`}
                        >
                            <span>{f.icono}</span>
                            <span className="pres-pestania-texto">{f.corto}</span>
                        </button>
                    ))}
                </nav>

                <button className={autoplay ? 'pres-boton pres-boton-play pres-boton-activo' : 'pres-boton pres-boton-play'} onClick={onAutoplay} title="Autoplay (P)">
                    {autoplay ? '⏸ Pausa' : '▶ Autoplay'}
                </button>
            </header>

            <section className="pres-titulo-flujo">
                <span className="pres-titulo-icono">{flujo.icono}</span>
                <div>
                    <h1>{flujo.titulo}</h1>
                    <p>{flujo.subtitulo}</p>
                </div>
            </section>

            <Diagrama flujo={flujo} paso={paso} />

            {/* Paso actual. key: se reinicia la animación de entrada en cada paso */}
            <section className="pres-paso" key={`${flujo.id}-${paso}`}>
                <div className="pres-paso-numero">
                    {paso + 1}
                    <span>/{flujo.pasos.length}</span>
                </div>
                <div className="pres-paso-texto">
                    <h2>{actual.titulo}</h2>
                    <p>{actual.explicacion}</p>
                    {esUltimo && flujo.cierre && <p className="pres-cierre">💡 {flujo.cierre}</p>}
                </div>
                <div className="pres-paso-acciones">
                    <button className="pres-boton pres-boton-principal" onClick={onVerCodigo}>
                        {'</>'} Ver código
                    </button>
                    {actual.demo && (
                        <button className="pres-boton" onClick={onDemo}>
                            🔑 Probar en vivo
                        </button>
                    )}
                </div>
                {autoplay && <div className="pres-progreso" style={{ animationDuration: `${DURACION_AUTOPLAY}ms` }} />}
            </section>

            <footer className="pres-pie">
                <button className="pres-flecha-nav" onClick={onAnterior} aria-label="Paso anterior">←</button>

                {/* Línea de tiempo: click en un paso = ir a ese paso y abrir su código */}
                <ol className="pres-linea-tiempo">
                    {flujo.pasos.map((p, i) => (
                        <li key={i}>
                            <button
                                className={['pres-hito', i === paso && 'pres-hito-actual', i < paso && 'pres-hito-hecho'].filter(Boolean).join(' ')}
                                onClick={() => onElegirPaso(i)}
                                title={`${i + 1}. ${p.titulo}`}
                            >
                                <span className="pres-hito-punto">{i + 1}</span>
                                <span className="pres-hito-texto">{p.titulo}</span>
                            </button>
                        </li>
                    ))}
                </ol>

                <button className="pres-flecha-nav" onClick={onSiguiente} aria-label="Paso siguiente">→</button>
            </footer>
        </div>
    );
}

export default Escena;
