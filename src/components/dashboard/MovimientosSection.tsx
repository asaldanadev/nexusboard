'use client';

import { useState } from 'react';
import type { Movimiento, Producto } from '@/types';
import { createMovimiento } from '@/lib/api';

interface Props {
  movimientos: Movimiento[];
  productos: Producto[];
  onCreated: () => void;
}

export default function MovimientosSection({ movimientos, productos, onCreated }: Props) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const [form, setForm] = useState({
    productId: '',
    type:      'ENTRY' as 'ENTRY' | 'EXIT' | 'ADJUSTMENT',
    quantity:  '1',
    reason:    '',
  });

  const ingresos = movimientos.filter((m) => m.tipo == 'INGRESO').length;
  const egresos  = movimientos.filter((m) => m.tipo == 'EGRESO').length;

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit() {
    if (!form.productId) {
      setError('Selecciona un producto.');
      return;
    }
    const qty = parseInt(form.quantity, 10);
    if (!qty || qty <= 0) {
      setError('La cantidad debe ser mayor a 0.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createMovimiento({
        productId: parseInt(form.productId, 10),
        type:      form.type,
        quantity:  qty,
        reason:    form.reason.trim() || undefined,
      });
      setForm({ productId: '', type: 'ENTRY', quantity: '1', reason: '' });
      setOpen(false);
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }

  const tipoLabel: Record<string, string> = { ENTRY: 'INGRESO', EXIT: 'EGRESO', ADJUSTMENT: 'AJUSTE' };

  return (
    <div className="max-w-5xl mx-auto pt-10 pb-8 px-2">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 tracking-tight mb-0.5">Movimientos</h1>
          <p className="text-xs text-gray-400">Historial de entradas y salidas</p>
        </div>
        <button
          onClick={() => { setOpen(true); setError(null); }}
          className="flex items-center gap-1.5 text-xs font-semibold bg-gray-900 text-white px-3.5 py-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <span className="text-base leading-none">+</span> Registrar movimiento
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Total',    value: movimientos.length, dot: 'bg-indigo-500'  },
          { label: 'Ingresos', value: ingresos,           dot: 'bg-emerald-500' },
          { label: 'Egresos',  value: egresos,            dot: 'bg-red-400'     },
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
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-800">Todos los movimientos</h2>
          <span className="text-[10px] font-medium text-gray-300 uppercase tracking-widest">{movimientos.length} registros</span>
        </div>
        {movimientos.length == 0 ? (
          <p className="px-5 py-12 text-xs text-gray-400 text-center">Sin movimientos registrados</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50">
                <th className="text-left px-5 py-2.5 font-medium">Producto</th>
                <th className="text-left px-3 py-2.5 font-medium">Tipo</th>
                <th className="text-right px-5 py-2.5 font-medium">Cantidad</th>
                <th className="text-right px-5 py-2.5 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((m, i) => (
                <tr key={m.id} className={i < movimientos.length - 1 ? 'border-b border-gray-50' : ''}>
                  <td className="px-5 py-3.5 text-sm text-gray-700 font-medium">{m.producto}</td>
                  <td className="px-3 py-3.5">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      m.tipo == 'INGRESO' ? 'bg-emerald-50 text-emerald-600' :
                      m.tipo == 'EGRESO'  ? 'bg-red-50 text-red-500' :
                                             'bg-gray-100 text-gray-500'
                    }`}>
                      {m.tipo == 'INGRESO' ? '↑' : m.tipo == 'EGRESO' ? '↓' : '~'} {m.tipo}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right text-sm font-semibold text-gray-800">{m.cantidad}</td>
                  <td className="px-5 py-3.5 text-right text-xs text-gray-400">{m.fecha}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-gray-900">Registrar movimiento</h2>
              <p className="text-xs text-gray-400 mt-0.5">Entrada, salida o ajuste de stock</p>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Producto *</label>
                <select
                  name="productId"
                  value={form.productId}
                  onChange={handleChange}
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 bg-white"
                >
                  <option value="">Seleccionar producto…</option>
                  {productos.map((p) => (
                    <option key={p.id} value={p.id}>{p.nombre} — {p.sku} (stock: {p.stock})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Tipo *</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['ENTRY', 'EXIT', 'ADJUSTMENT'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, type: t }))}
                      className={`text-xs font-semibold py-2 rounded-lg border transition-colors ${
                        form.type == t
                          ? t == 'ENTRY'      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : t == 'EXIT'       ? 'bg-red-50 border-red-300 text-red-600'
                          :                      'bg-gray-100 border-gray-300 text-gray-700'
                          : 'border-gray-200 text-gray-400 hover:border-gray-300'
                      }`}
                    >
                      {tipoLabel[t]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Cantidad *</label>
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={handleChange}
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Motivo</label>
                <input
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Ej. Compra a proveedor"
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                />
              </div>
            </div>
            {error && (
              <p className="mt-3 text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}
            <div className="flex gap-2 mt-5">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 text-sm font-semibold text-white bg-gray-900 hover:bg-gray-700 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? 'Guardando…' : 'Registrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}