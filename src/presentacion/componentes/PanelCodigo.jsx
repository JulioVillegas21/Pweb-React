import Icono from './Icono';
import Fragmento from './Fragmento';

// Panel lateral con la explicación y el código del paso actual
function PanelCodigo({ abierto, paso, numero, total, onCerrar }) {
    return (
        <>
            <div className={abierto ? 'pres-velo pres-velo-visible' : 'pres-velo'} onClick={onCerrar} />
            <aside className={abierto ? 'pres-panel pres-panel-abierto' : 'pres-panel'} aria-hidden={!abierto}>
                <header className="pres-panel-cabecera">
                    <div>
                        <span className="pres-panel-paso">Paso {numero} de {total}</span>
                        <h2>{paso.titulo}</h2>
                    </div>
                    <button className="pres-cerrar" onClick={onCerrar} aria-label="Cerrar (Esc)">
                        <Icono nombre="cerrar" tamano={16} />
                    </button>
                </header>

                <p className="pres-panel-explicacion">{paso.explicacion}</p>
                <p className="pres-panel-mensaje">
                    Viaja: <code>{paso.mensaje}</code>
                </p>

                <div className="pres-panel-codigo">
                    {paso.codigo.map((id) => (
                        <Fragmento key={id} id={id} />
                    ))}
                </div>
                <p className="pres-panel-ayuda">
                    <kbd>←</kbd> <kbd>→</kbd> para cambiar de paso con el panel abierto · <kbd>Esc</kbd> para cerrar
                </p>
            </aside>
        </>
    );
}

export default PanelCodigo;
