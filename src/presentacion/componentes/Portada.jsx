// Pantalla inicial: título, tecnologías y un acceso a cada flujo
const tecnologias = ['Node.js', 'Express 5', 'EJS', 'SQLite', 'express-session', 'bcrypt', 'JWT', 'WebSocket', 'React + Vite'];

function Portada({ flujos, onElegirFlujo, onDemo }) {
    return (
        <main className="pres-portada">
            <div className="pres-portada-cabecera">
                <p className="pres-sobretitulo">Programación Web · Defensa del proyecto</p>
                <h1 className="pres-logo-grande">
                    <strong>Mi</strong>Ecommerce
                </h1>
                <p className="pres-bajada">Cómo viaja una petición por nuestro proyecto, paso a paso y con el código real.</p>
                <ul className="pres-tecnologias">
                    {tecnologias.map((t) => (
                        <li key={t}>{t}</li>
                    ))}
                </ul>
            </div>

            <div className="pres-flujos">
                {flujos.map((flujo, i) => (
                    <button key={flujo.id} className="pres-flujo-card" onClick={() => onElegirFlujo(i)} style={{ '--i': i }}>
                        <span className="pres-flujo-numero">{i + 1}</span>
                        <span className="pres-flujo-icono">{flujo.icono}</span>
                        <strong>{flujo.titulo}</strong>
                        <span className="pres-flujo-sub">{flujo.subtitulo}</span>
                        <span className="pres-flujo-pasos">{flujo.pasos.length} pasos →</span>
                    </button>
                ))}
            </div>

            <div className="pres-portada-pie">
                <button className="pres-boton pres-boton-principal" onClick={() => onElegirFlujo(0)}>
                    Empezar
                </button>
                <button className="pres-boton" onClick={onDemo}>
                    🔑 Demo en vivo del JWT
                </button>
                <p className="pres-atajos">
                    <kbd>←</kbd> <kbd>→</kbd> pasos · <kbd>Enter</kbd> código · <kbd>P</kbd> autoplay · <kbd>1</kbd>–<kbd>{flujos.length}</kbd> flujos · <kbd>Esc</kbd> volver
                </p>
            </div>
        </main>
    );
}

export default Portada;
