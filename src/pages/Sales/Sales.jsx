import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../../components/Header/Header';
import BarList from '../../components/BarList/BarList';
import { getSalesStats, formatoPrecio } from '../../utils/api';
import './Sales.css';

// SQLite guarda las fechas en UTC como "2026-11-27 18:30:00": la pasamos a fecha local
function formatoFecha(fecha) {
    return new Date(fecha.replace(' ', 'T') + 'Z').toLocaleDateString('es-AR');
}

// Página de métricas de ventas (GET /api/stats/sales, solo admin)
function Sales() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        getSalesStats()
            .then((datos) => setStats(datos))
            .catch((err) => setError(err.message));
    }, []);

    if (!stats) {
        return (
            <>
                <Header titulo="Ventas" />
                <div className="content">
                    {error ? <p className="aviso aviso-error">{error}</p> : <p className="aviso">Cargando…</p>}
                </div>
            </>
        );
    }

    const { resumen, masVendidos, menosStock, ventasPorCategoria, pedidosPorEstado, ultimosPedidos } = stats;

    return (
        <>
            <Header titulo="Ventas" />
            <div className="content ventas">
                {/* Números principales */}
                <div className="ventas-resumen">
                    <div className="ventas-dato tarjeta">
                        <span>Total vendido</span>
                        <strong>{formatoPrecio(resumen.totalVendido)}</strong>
                    </div>
                    <div className="ventas-dato tarjeta">
                        <span>Pedidos</span>
                        <strong>{resumen.totalPedidos}</strong>
                    </div>
                    <div className="ventas-dato tarjeta">
                        <span>Ticket promedio</span>
                        <strong>{formatoPrecio(resumen.ticketPromedio)}</strong>
                    </div>
                    <div className="ventas-dato tarjeta">
                        <span>Unidades vendidas</span>
                        <strong>{resumen.unidadesVendidas}</strong>
                    </div>
                </div>

                <div className="ventas-grilla">
                    <section className="ventas-panel tarjeta">
                        <h2>Productos más vendidos</h2>
                        <BarList
                            items={masVendidos.map((p) => ({
                                id: p.id,
                                etiqueta: p.name,
                                valor: p.unidades,
                                texto: `${p.unidades} u. · ${formatoPrecio(p.ingresos)}`,
                                link: `/products/${p.id}`,
                            }))}
                        />
                    </section>

                    <section className="ventas-panel tarjeta">
                        <h2>Ventas por categoría</h2>
                        <BarList
                            items={ventasPorCategoria.map((c) => ({
                                id: c.id,
                                etiqueta: c.name,
                                valor: c.ingresos,
                                texto: formatoPrecio(c.ingresos),
                                link: `/categories/${c.id}`,
                            }))}
                        />
                    </section>

                    <section className="ventas-panel tarjeta">
                        <h2>Productos con menos stock</h2>
                        <ul className="ventas-lista">
                            {menosStock.map((p) => (
                                <li key={p.id}>
                                    <Link to={`/products/${p.id}`}>
                                        <img src={p.images_main} alt="" />
                                        <span className="ventas-lista-nombre">{p.name}</span>
                                        {/* El estado va con texto, no solo con color */}
                                        <span className={p.stock === 0 ? 'etiqueta etiqueta-sin-stock' : 'etiqueta etiqueta-poco-stock'}>
                                            {p.stock === 0 ? 'Sin stock' : `Quedan ${p.stock}`}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="ventas-panel tarjeta">
                        <h2>Pedidos por estado</h2>
                        <ul className="ventas-estados">
                            {pedidosPorEstado.map((e) => (
                                <li key={e.status}>
                                    <strong>{e.cantidad}</strong>
                                    <span>{e.status}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>

                <section className="ventas-panel tarjeta">
                    <h2>Últimos pedidos</h2>
                    <div className="ventas-tabla-contenedor">
                        <table className="ventas-tabla">
                            <thead>
                                <tr>
                                    <th>Pedido</th>
                                    <th>Cliente</th>
                                    <th>Fecha</th>
                                    <th>Unidades</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ultimosPedidos.map((pedido) => (
                                    <tr key={pedido.id}>
                                        <td>#{pedido.id}</td>
                                        <td>{pedido.cliente}</td>
                                        <td>{formatoFecha(pedido.created_at)}</td>
                                        <td>{pedido.unidades}</td>
                                        <td>{formatoPrecio(pedido.total)}</td>
                                        <td><span className="etiqueta">{pedido.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </>
    );
}

export default Sales;
