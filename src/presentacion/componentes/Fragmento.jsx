import { Highlight, themes } from 'prism-react-renderer';
import codigo from '../datos/codigo.json';

// Un fragmento de código con número de línea real y las líneas importantes resaltadas.
// Lo usan el panel de código de los flujos y "React por dentro".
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
                    <Highlight theme={themes.oneDark} code={bloque.lineas.join('\n')} language={lenguaje}>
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

export default Fragmento;
