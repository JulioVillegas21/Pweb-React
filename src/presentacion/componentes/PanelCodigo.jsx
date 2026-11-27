import { Highlight, themes } from 'prism-react-renderer';
import Icono from './Icono';
import codigo from '../datos/codigo.json';

// Un fragmento de código con número de línea real y las líneas importantes resaltadas
function Fragmento({ id }) {
    const fragmento = codigo[id];
    const lenguaje = fragmento.lenguaje === 'markup' ? 'markup' : 'jsx';

    return (
        <article className="pres-fragmento">
            <header className="pres-fragmento-archivo">
                <span className={fragmento.repo === 'ProgWeb' ? 'pres-repo pres-repo-express' : 'pres-repo pres-repo-react'}>
                    {fragmento.repo}
                </span>
                <code>{fragmento.archivo}</code>
            </header>

            {fragmento.bloques.map((bloque, b) => (
                <div key={b}>
                    {b > 0 && <div className="pres-fragmento-salto">⋮</div>}
                    <Highlight theme={themes.oneLight} code={bloque.lineas.join('\n')} language={lenguaje}>
                        {({ tokens, getLineProps, getTokenProps }) => (
                            <pre className="pres-codigo">
                                {tokens.map((linea, i) => {
                                    const numero = bloque.desde + i;
                                    const importante = fragmento.resaltar.includes(numero);
                                    const props = getLineProps({ line: linea });
                                    return (
                                        <div key={i} {...props} className={`${props.className} pres-linea ${importante ? 'pres-linea-importante' : ''}`}>
                                            <span className="pres-linea-numero">{numero}</span>
                                            <span className="pres-linea-codigo">
                                                {linea.map((token, k) => (
                                                    <span key={k} {...getTokenProps({ token })} />
                                                ))}
                                            </span>
                                        </div>
                                    );
                                })}
                            </pre>
                        )}
                    </Highlight>
                </div>
            ))}
        </article>
    );
}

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
