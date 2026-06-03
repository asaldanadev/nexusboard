'use client';

import { useState } from 'react';
import type { Asiento, Cuenta } from '@/types';
import { createAsiento } from '@/lib/api';

interface LineaForm {
  cuentaId: string;
  tipo: 'DEBITO' | 'CREDITO';
  monto: string;
  descripcion: string;
}

interface Props {
  asientos: Asiento[];
  cuentas: Cuenta[];
  onCreated: () => void;
}

const lineaVacia = (): LineaForm => ({ cuentaId: '', tipo: 'DEBITO', monto: '', descripcion: '' });

export default function AsientosSection({ asientos, cuentas, onCreated }: Props) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const [form, setForm] = useState({
    descripcion: '',
    fecha:       new Date().toISOString().split('T')[0],
    referencia:  '',
  });
  const [lineas, setLineas] = useState<LineaForm[]>([lineaVacia(), lineaVacia()]);

  const confirmados = asientos.filter((a) => a.estado == 'CONFIRMADO').length;
  const borradores  = asientos.filter((a) => a.estado == 'BORRADOR').length;
  const anulados    = asientos.filter((a) => a.estado == 'ANULADO').length;
  const totalMonto  = asientos.reduce((sum, a) => sum + a.total, 0);

  function handleFormChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleLineaChange(index: number, field: keyof LineaForm, value: string) {
    setLineas((prev) => prev.map((l, i) => i == index ? { ...l, [field]: value } : l));
  }

  function addLinea() {
    setLineas((prev) => [...prev, lineaVacia()]);
  }

  function removeLinea(index: number) {
    if (lineas.length <= 2) return;
    setLineas((prev) => prev.filter((_, i) => i != index));
  }

  const totalDebito  = lineas.filter((l) => l.tipo == 'DEBITO').reduce((s, l)  => s + (parseFloat(l.monto) || 0), 0);
  const totalCredito = lineas.filter((l) => l.tipo == 'CREDITO').reduce((s, l) => s + (parseFloat(l.monto) || 0), 0);
  const balanceado   = Math.abs(totalDebito - totalCredito) < 0.001;

  async function handleSubmit() {
    if (!form.descripcion.trim()) { setError('La descripción es obligatoria.'); return; }
    if (!form.fecha)               { setError('La fecha es obligatoria.'); return; }

    const lineasValidas = lineas.filter((l) => l.cuentaId && parseFloat(l.monto) > 0);
    if (lineasValidas.length < 2)  { setError('Se necesitan al menos 2 líneas con cuenta y monto.'); return; }
    if (!balanceado)               { setError(`El asiento no cuadra. Débito S/ ${totalDebito.toFixed(2)} ≠ Crédito S/ ${totalCredito.toFixed(2)}`); return; }

    setLoading(true);
    setError(null);
    try {
      await createAsiento({
        descripcion: form.descripcion.trim(),
        fecha:       form.fecha,
        referencia:  form.referencia.trim() || undefined,
        lineas: lineasValidas.map((l) => ({
          cuentaId:    parseInt(l.cuentaId, 10),
          tipo:        l.tipo,
          monto:       parseFloat(l.monto),
          descripcion: l.descripcion.trim() || undefined,
        })),
      });
      setForm({ descripcion: '', fecha: new Date().toISOString().split('T')[0], referencia: '' });
      setLineas([lineaVacia(), lineaVacia()]);
      setOpen(false);
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto pt-10 pb-8 px-2">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 tracking-tight mb-0.5">Asientos contables</h1>
          <p className="text-xs text-gray-400">Registro de partida doble</p>
        </div>
        <button
          onClick={() => { setOpen(true); setError(null); }}
          className="flex items-center gap-1.5 text-xs font-semibold bg-gray-900 text-white px-3.5 py-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <span className="text-base leading-none">+</span> Nuevo asiento
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Total monto',  value: `S/ ${totalMonto}`, dot: 'bg-indigo-500'  },
          { label: 'Confirmados',  value: confirmados,        dot: 'bg-emerald-500' },
          { label: 'Borradores',   value: borradores,         dot: 'bg-gray-300'    },
          { label: 'Anulados',     value: anulados,           dot: 'bg-red-400'     },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 px-5 pt-4 pb-5">
            <div className="flex items-center gap-1.5 mb-3">
              <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
              <p className="text-[10px] text-gray-400 uppercase tracking-widest">{s.label}</p>
            </div>
            <p className="text-2xl font-bold text-gray-900 tracking-tight">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-800">Todos los asientos</h2>
          <span className="text-[10px] font-medium text-gray-300 uppercase tracking-widest">{asientos.length} registros</span>
        </div>
        {asientos.length == 0 ? (
          <p className="px-5 py-12 text-xs text-gray-400 text-center">Sin asientos registrados</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50">
                <th className="text-left px-5 py-2.5 font-medium">ID</th>
                <th className="text-left px-3 py-2.5 font-medium">Descripción</th>
                <th className="text-left px-3 py-2.5 font-medium">Estado</th>
                <th className="text-right px-5 py-2.5 font-medium">Total</th>
                <th className="text-right px-5 py-2.5 font-medium">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {asientos.map((a, i) => (
                <tr key={a.id} className={i < asientos.length - 1 ? 'border-b border-gray-50' : ''}>
                  <td className="px-5 py-3.5 text-[11px] text-gray-300 font-mono">#{a.id}</td>
                  <td className="px-3 py-3.5 text-sm text-gray-700 font-medium">{a.descripcion}</td>
                  <td className="px-3 py-3.5">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      a.estado == 'CONFIRMADO' ? 'bg-emerald-50 text-emerald-600' :
                      a.estado == 'BORRADOR'   ? 'bg-gray-100 text-gray-500'      :
                                                  'bg-red-50 text-red-500'
                    }`}>{a.estado}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right text-sm font-semibold text-gray-800">S/ {a.total}</td>
                  <td className="px-5 py-3.5 text-right text-xs text-gray-400">{a.fecha}</td>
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
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-gray-900">Nuevo asiento contable</h2>
              <p className="text-xs text-gray-400 mt-0.5">Partida doble — débitos deben igualar créditos</p>
            </div>
            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Descripción *</label>
                <input
                  name="descripcion"
                  value={form.descripcion}
                  onChange={handleFormChange}
                  placeholder="Ej. Compra de mercadería al contado"
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Fecha *</label>
                  <input
                    name="fecha"
                    type="date"
                    value={form.fecha}
                    onChange={handleFormChange}
                    className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Referencia</label>
                  <input
                    name="referencia"
                    value={form.referencia}
                    onChange={handleFormChange}
                    placeholder="Factura, orden, etc."
                    className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                  />
                </div>
              </div>
            </div>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">Líneas del asiento</label>
                <div className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  balanceado ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {balanceado ? '✓ Cuadrado' : `Débito S/ ${totalDebito.toFixed(2)} · Crédito S/ ${totalCredito.toFixed(2)}`}
                </div>
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-[2fr_1fr_1fr_1.5fr_auto] gap-2 text-[10px] text-gray-400 uppercase tracking-wider px-1">
                  <span>Cuenta</span><span>Tipo</span><span>Monto</span><span>Descripción</span><span />
                </div>
                {lineas.map((linea, i) => (
                  <div key={i} className="grid grid-cols-[2fr_1fr_1fr_1.5fr_auto] gap-2 items-center">
                    <select
                      value={linea.cuentaId}
                      onChange={(e) => handleLineaChange(i, 'cuentaId', e.target.value)}
                      className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-gray-900/10 bg-white truncate"
                    >
                      <option value="">Cuenta…</option>
                      {cuentas.map((c) => (
                        <option key={c.id} value={c.id}>{c.nombre}</option>
                      ))}
                    </select>
                    <div className="flex gap-1">
                      {(['DEBITO', 'CREDITO'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => handleLineaChange(i, 'tipo', t)}
                          className={`flex-1 text-[10px] font-semibold py-1.5 rounded border transition-colors ${
                            linea.tipo == t
                              ? t == 'DEBITO'
                                ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                                : 'bg-emerald-50 border-emerald-300 text-emerald-700'
                              : 'border-gray-200 text-gray-400 hover:border-gray-300'
                          }`}
                        >
                          {t == 'DEBITO' ? 'D' : 'C'}
                        </button>
                      ))}
                    </div>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={linea.monto}
                      onChange={(e) => handleLineaChange(i, 'monto', e.target.value)}
                      placeholder="0.00"
                      className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-gray-900/10"
                    />
                    <input
                      type="text"
                      value={linea.descripcion}
                      onChange={(e) => handleLineaChange(i, 'descripcion', e.target.value)}
                      placeholder="Nota opcional"
                      className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-gray-900/10"
                    />
                    <button
                      type="button"
                      onClick={() => removeLinea(i)}
                      disabled={lineas.length <= 2}
                      className="text-gray-300 hover:text-red-400 disabled:opacity-20 text-base leading-none transition-colors"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addLinea}
                className="mt-2 text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 transition-colors"
              >
                <span className="text-base leading-none">+</span> Agregar línea
              </button>
            </div>
            {error && (
              <p className="mb-3 text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}
            <div className="flex gap-2">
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
                {loading ? 'Guardando…' : 'Crear asiento'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}