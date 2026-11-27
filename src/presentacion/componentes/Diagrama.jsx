import Icono from './Icono';
import { carriles as catalogo } from '../datos/flujos';

// Diagrama de carriles: una columna por capa del proyecto y un "paquete" que viaja
// desde el carril de origen al de destino en cada paso.
function Diagrama({ flujo, paso }) {
    const actual = flujo.pasos[paso];
    const total = flujo.carriles.length;

    // Centro de cada carril en porcentaje del ancho (para posicionar el paquete)
    const centro = (id) => ((flujo.carriles.indexOf(id) + 0.5) / total) * 100;
    const desde = centro(actual.desde);
    const hasta = centro(actual.hasta);
    const procesando = actual.desde === actual.hasta; // el paso ocurre dentro de una misma capa
    const haciaLaIzquierda = hasta < desde;

    // Carriles que ya participaron en pasos anteriores (quedan "encendidos" suave)
    const visitados = new Set(flujo.pasos.slice(0, paso + 1).flatMap((p) => [p.desde, p.hasta]));

    return (
        <div className="pres-diagrama" style={{ '--carriles': total }}>
            {flujo.carriles.map((id) => {
                const carril = catalogo[id];
                const activo = id === actual.desde || id === actual.hasta;
                const clases = ['pres-carril', activo && 'pres-carril-activo', visitados.has(id) && 'pres-carril-visitado']
                    .filter(Boolean)
                    .join(' ');
                return (
                    <div key={id} className={clases}>
                        <div className="pres-carril-cabeza">
                            <span className="pres-carril-icono">
                                <Icono nombre={carril.icono} tamano={22} />
                            </span>
                            <strong>{carril.nombre}</strong>
                            <span>{carril.detalle}</span>
                        </div>
                        <div className="pres-carril-linea" />
                    </div>
                );
            })}

            {/* Capa del recorrido: la flecha y el paquete. key = cambia en cada paso para reiniciar la animación */}
            <div className="pres-recorrido" key={`${flujo.id}-${paso}`}>
                {!procesando && (
                    <div
                        className={`pres-flecha ${haciaLaIzquierda ? 'pres-flecha-izq' : ''}`}
                        style={{ left: `${Math.min(desde, hasta)}%`, width: `${Math.abs(hasta - desde)}%` }}
                    />
                )}
                <div
                    className={`pres-paquete ${procesando ? 'pres-paquete-procesa' : ''}`}
                    style={{ '--desde': `${desde}%`, '--hasta': `${hasta}%` }}
                >
                    <span className="pres-paquete-punto" />
                    <span className="pres-paquete-mensaje">{actual.mensaje}</span>
                </div>
            </div>
        </div>
    );
}

export default Diagrama;
