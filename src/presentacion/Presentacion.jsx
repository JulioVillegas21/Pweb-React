import { useCallback, useEffect, useState } from 'react';
import Portada from './componentes/Portada';
import Escena from './componentes/Escena';
import PanelCodigo from './componentes/PanelCodigo';
import DemoJwt from './componentes/DemoJwt';
import EnVivo from './componentes/EnVivo';
import ReactPorDentro from './componentes/ReactPorDentro';
import DotGrid from './componentes/DotGrid/DotGrid';
import { flujos } from './datos/flujos';
import { DURACION_AUTOPLAY } from './datos/config';
import './Presentacion.css';

// Presentación para defender el proyecto (ruta pública /presentacion).
// Todo lo de esta carpeta es independiente del dashboard: sus propios componentes y estilos (clases "pres-").
function Presentacion() {
    const [flujoIdx, setFlujoIdx] = useState(null); // null = portada
    const [paso, setPaso] = useState(0);
    const [panelAbierto, setPanelAbierto] = useState(false);
    const [demoAbierta, setDemoAbierta] = useState(false);
    const [autoplay, setAutoplay] = useState(false);
    const [enVivo, setEnVivo] = useState(false); // modo en vivo (peticiones reales)
    const [porDentro, setPorDentro] = useState(false); // React por dentro (árbol de componentes)

    const flujo = flujoIdx === null ? null : flujos[flujoIdx];

    const abrirFlujo = useCallback((indice) => {
        setFlujoIdx(indice);
        setPaso(0);
    }, []);

    const irAPortada = useCallback(() => {
        setFlujoIdx(null);
        setPanelAbierto(false);
        setAutoplay(false);
    }, []);

    // Avanza un paso; al final de un flujo pasa al siguiente. Devuelve false si ya no hay más.
    const siguiente = useCallback(() => {
        if (flujoIdx === null) {
            abrirFlujo(0);
            return true;
        }
        if (paso < flujos[flujoIdx].pasos.length - 1) {
            setPaso(paso + 1);
            return true;
        }
        if (flujoIdx < flujos.length - 1) {
            abrirFlujo(flujoIdx + 1);
            return true;
        }
        return false;
    }, [flujoIdx, paso, abrirFlujo]);

    const anterior = useCallback(() => {
        if (flujoIdx === null) return;
        if (paso > 0) {
            setPaso(paso - 1);
        } else if (flujoIdx > 0) {
            setFlujoIdx(flujoIdx - 1);
            setPaso(flujos[flujoIdx - 1].pasos.length - 1);
        } else {
            irAPortada();
        }
    }, [flujoIdx, paso, irAPortada]);

    // Autoplay: cada DURACION_AUTOPLAY avanza solo; se apaga al terminar el último flujo
    useEffect(() => {
        if (!autoplay || demoAbierta) return;
        const timer = setTimeout(() => {
            if (!siguiente()) setAutoplay(false);
        }, DURACION_AUTOPLAY);
        return () => clearTimeout(timer);
    }, [autoplay, demoAbierta, siguiente]);

    // Atajos de teclado
    useEffect(() => {
        function alApretar(e) {
            // No interceptar cuando se escribe en un input (demo del JWT)
            if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

            if (e.key === 'Escape') {
                if (porDentro) setPorDentro(false);
                else if (enVivo) setEnVivo(false);
                else if (demoAbierta) setDemoAbierta(false);
                else if (panelAbierto) setPanelAbierto(false);
                else irAPortada();
            } else if (e.key.toLowerCase() === 'v' && !demoAbierta && !porDentro) {
                setEnVivo((v) => !v);
                setAutoplay(false);
            } else if (e.key.toLowerCase() === 'r' && !demoAbierta && !enVivo) {
                setPorDentro((r) => !r);
                setAutoplay(false);
            } else if (demoAbierta || enVivo || porDentro) {
                return;
            } else if (e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                siguiente();
            } else if (e.key === 'ArrowLeft') {
                anterior();
            } else if (e.key === 'Enter' && flujo) {
                setPanelAbierto((abierto) => !abierto);
            } else if (e.key.toLowerCase() === 'p') {
                setAutoplay((a) => !a);
            } else if (e.key >= '1' && e.key <= String(flujos.length)) {
                abrirFlujo(Number(e.key) - 1);
            }
        }
        window.addEventListener('keydown', alApretar);
        return () => window.removeEventListener('keydown', alApretar);
    }, [siguiente, anterior, irAPortada, abrirFlujo, panelAbierto, demoAbierta, enVivo, porDentro, flujo]);

    // Título de la pestaña
    useEffect(() => {
        const anteriorTitulo = document.title;
        document.title = 'Presentación · MiEcommerce';
        return () => {
            document.title = anteriorTitulo;
        };
    }, []);

    return (
        <div className="pres">
            {/* Fondo vivo: grilla de puntos que reacciona al mouse y a los clicks (React Bits) */}
            <div className="pres-fondo-puntos" aria-hidden="true">
                <DotGrid
                    dotSize={3}
                    gap={24}
                    baseColor="#38383e"
                    activeColor="#2997ff"
                    proximity={150}
                    glow={0.7}
                    fade={0.35}
                    shockRadius={360}
                />
            </div>

            {porDentro ? (
                <ReactPorDentro onCerrar={() => setPorDentro(false)} />
            ) : enVivo ? (
                <EnVivo onCerrar={() => setEnVivo(false)} />
            ) : flujo ? (
                <Escena
                    flujos={flujos}
                    flujoIdx={flujoIdx}
                    paso={paso}
                    autoplay={autoplay}
                    onElegirFlujo={abrirFlujo}
                    onElegirPaso={(i) => {
                        setPaso(i);
                        setPanelAbierto(true);
                    }}
                    onSiguiente={siguiente}
                    onAnterior={anterior}
                    onPortada={irAPortada}
                    onAutoplay={() => setAutoplay((a) => !a)}
                    onVerCodigo={() => setPanelAbierto(true)}
                    onDemo={() => setDemoAbierta(true)}
                />
            ) : (
                <Portada flujos={flujos} onElegirFlujo={abrirFlujo} onDemo={() => setDemoAbierta(true)} onEnVivo={() => setEnVivo(true)} onPorDentro={() => setPorDentro(true)} />
            )}

            {flujo && !enVivo && !porDentro && (
                <PanelCodigo
                    abierto={panelAbierto}
                    paso={flujo.pasos[paso]}
                    numero={paso + 1}
                    total={flujo.pasos.length}
                    onCerrar={() => setPanelAbierto(false)}
                />
            )}

            {demoAbierta && <DemoJwt onCerrar={() => setDemoAbierta(false)} />}
        </div>
    );
}

export default Presentacion;
