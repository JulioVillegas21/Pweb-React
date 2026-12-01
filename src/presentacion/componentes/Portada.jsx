import Icono from './Icono';

// Pantalla inicial: título, tecnologías y un acceso a cada flujo
const tecnologias = ['Node.js', 'Express', 'EJS', 'SQLite', 'express-session', 'bcrypt', 'JWT', 'WebSocket', 'React', 'React Router'];

// La cantidad de flujos en palabras ("Ocho recorridos…"), así el texto no queda viejo al agregar uno
const RECORRIDOS = ['Cero', 'Un', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez'];

function Portada({ flujos, onElegirFlujo, onDemo, onEnVivo, onPorDentro }) {
    return (
        <main className="pres-portada">
            <header className="pres-portada-cabecera">
                <p className="pres-sobretitulo">MiEcommerce · Programación Web</p>
                <h1 className="pres-titular">Cómo viaja una petición.</h1>
                <p className="pres-bajada">{RECORRIDOS[flujos.length] || flujos.length} recorridos por el proyecto, paso a paso y con el código real.</p>
                <p className="pres-tecnologias">{tecnologias.join('  ·  ')}</p>
                <div className="pres-portada-acciones">
                    <button className="pres-boton pres-boton-principal" onClick={() => onElegirFlujo(0)}>
                        Empezar
                    </button>
                    <button className="pres-boton pres-boton-vivo" onClick={onEnVivo}>
                        <span className="pres-vivo-punto pres-vivo-punto-on" /> Modo en vivo
                    </button>
                    <button className="pres-boton" onClick={onPorDentro}>
                        <Icono nombre="react" tamano={16} /> React por dentro
                    </button>
                    <button className="pres-enlace" onClick={onDemo}>
                        Demo en vivo del JWT <Icono nombre="derecha" tamano={16} />
                    </button>
                </div>
            </header>

            <div className="pres-flujos">
                {flujos.map((flujo, i) => (
                    <button key={flujo.id} className="pres-flujo-card" onClick={() => onElegirFlujo(i)} style={{ '--i': i }}>
                        <span className="pres-flujo-icono">
                            <Icono nombre={flujo.icono} tamano={22} />
                        </span>
                        <span className="pres-flujo-numero">0{i + 1}</span>
                        <strong>{flujo.titulo}</strong>
                        <span className="pres-flujo-sub">{flujo.subtitulo}</span>
                        <span className="pres-flujo-pasos">
                            {flujo.pasos.length} pasos <Icono nombre="derecha" tamano={14} />
                        </span>
                    </button>
                ))}
            </div>

            <p className="pres-atajos">
                <kbd>←</kbd> <kbd>→</kbd> pasos · <kbd>Enter</kbd> código · <kbd>P</kbd> reproducir · <kbd>V</kbd> en vivo · <kbd>R</kbd> React por dentro · <kbd>1</kbd>–<kbd>{flujos.length}</kbd> flujos · <kbd>Esc</kbd> volver
            </p>
        </main>
    );
}

export default Portada;
