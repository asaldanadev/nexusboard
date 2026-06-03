import type { Producto, Movimiento, Asiento } from '@/types';

interface Props {
  productos: Producto[];
  movimientos: Movimiento[];
  asientos: Asiento[];
}

export default function ResumenSection({ productos, movimientos, asientos }: Props) {
  const stockBajo  = productos.filter((p) => p.stock <= 3).length;
  const totalStock = productos.reduce((a, p) => a + p.stock, 0);

  return (
    <div className="max-w-5xl mx-auto pt-10 pb-8 px-2">

      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-900 tracking-tight mb-0.5">Resumen general</h1>
        <p className="text-xs text-gray-400">Estado actual del sistema</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Productos',     value: productos.length,  dot: 'bg-indigo-500'  },
          { label: 'Stock total',   value: totalStock,        dot: 'bg-emerald-500' },
          { label: 'Alertas stock', value: stockBajo,         dot: 'bg-amber-400'   },
          { label: 'Asientos hoy',  value: asientos.length,   dot: 'bg-violet-500'  },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 px-5 pt-4 pb-5">
            <div className="flex items-center gap-1.5 mb-3">
              <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
              <p className="text-[10px] text-gray-400 uppercase tracking-widest">{s.label}</p>
            </div>
            <p className="text-3xl font-bold text-gray-900 tracking-tight">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-800">Últimos movimientos</h2>
            <span className="text-[10px] font-medium text-gray-300 uppercase tracking-widest">{movimientos.length} registros</span>
          </div>
          {movimientos.length == 0 ? (
            <p className="px-5 py-8 text-xs text-gray-400 text-center">Sin movimientos registrados</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50">
                  <th className="text-left px-5 py-2.5 font-medium">Producto</th>
                  <th className="text-left px-3 py-2.5 font-medium">Tipo</th>
                  <th className="text-right px-5 py-2.5 font-medium">Cant.</th>
                </tr>
              </thead>
              <tbody>
                {[...movimientos].sort((a, b) => b.id - a.id).slice(0, 4).map((m, i) => (
                  <tr key={m.id} className={i < 3 ? 'border-b border-gray-50' : ''}>
                    <td className="px-5 py-3 text-xs text-gray-700">{m.producto}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        m.tipo == 'INGRESO' ? 'bg-emerald-50 text-emerald-600' :
                        m.tipo == 'EGRESO'  ? 'bg-red-50 text-red-500' :
                                               'bg-gray-100 text-gray-500'
                      }`}>
                        {m.tipo == 'INGRESO' ? '↑' : m.tipo == 'EGRESO' ? '↓' : '~'} {m.tipo}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-xs font-medium text-gray-700">{m.cantidad}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-800">Asientos contables</h2>
            <span className="text-[10px] font-medium text-gray-300 uppercase tracking-widest">{asientos.length} registros</span>
          </div>
          {asientos.length == 0 ? (
            <p className="px-5 py-8 text-xs text-gray-400 text-center">Sin asientos registrados</p>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50">
                  <th className="text-left px-5 py-2.5 font-medium">Descripción</th>
                  <th className="text-left px-3 py-2.5 font-medium">Estado</th>
                  <th className="text-right px-5 py-2.5 font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {[...asientos].sort((a, b) => b.id - a.id).slice(0, 4).map((a, i) => (
                  <tr key={a.id} className={i < 3 ? 'border-b border-gray-50' : ''}>
                    <td className="px-5 py-3 text-xs text-gray-700">{a.descripcion}</td>
                    <td className="px-3 py-3">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        a.estado == 'CONFIRMADO' ? 'bg-emerald-50 text-emerald-600' :
                        a.estado == 'BORRADOR'   ? 'bg-gray-100 text-gray-500'      :
                                                    'bg-red-50 text-red-500'
                      }`}>{a.estado}</span>
                    </td>
                    <td className="px-5 py-3 text-right text-xs font-semibold text-gray-800">S/ {a.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}