import { Link } from 'react-router-dom';
import './BarList.css';

// Lista de barras horizontales (un gráfico de barras simple hecho con CSS).
// Props:
// - items: [{ id, etiqueta, valor, texto, link }]
//     valor: el número que define el largo de la barra
//     texto: lo que se escribe al lado (ej: "9 u." o "$70.800")
//     link (opcional): a dónde lleva al hacer click
function BarList({ items }) {
    if (items.length === 0) {
        return <p className="aviso">Todavía no hay ventas.</p>;
    }

    // La barra más larga es el valor más alto; el resto se calcula en proporción
    const maximo = Math.max(...items.map((item) => item.valor));

    return (
        <ul className="barlist">
            {items.map((item) => {
                const contenido = (
                    <>
                        <div className="barlist-fila">
                            <span className="barlist-etiqueta">{item.etiqueta}</span>
                            <span className="barlist-texto">{item.texto}</span>
                        </div>
                        <div className="barlist-pista">
                            <div className="barlist-barra" style={{ width: `${(item.valor / maximo) * 100}%` }} />
                        </div>
                    </>
                );

                return (
                    // title: muestra el detalle al pasar el mouse
                    <li key={item.id} title={`${item.etiqueta}: ${item.texto}`}>
                        {item.link ? <Link to={item.link} className="barlist-item">{contenido}</Link> : <div className="barlist-item">{contenido}</div>}
                    </li>
                );
            })}
        </ul>
    );
}

export default BarList;
