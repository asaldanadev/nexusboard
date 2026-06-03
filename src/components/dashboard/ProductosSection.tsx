'use client';

import { useState } from 'react';
import type { Producto } from '@/types';
import { createProducto } from '@/lib/api';

interface Props {
  productos: Producto[];
  onCreated: () => void;
}

export default function ProductosSection({ productos, onCreated }: Props) {
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const [form, setForm] = useState({
    name:         '',
    sku:          '',
    description:  '',
    currentStock: '0',
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit() {
    if (!form.name.trim() || !form.sku.trim()) {
      setError('Nombre y SKU son obligatorios.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createProducto({
        name:         form.name.trim(),
        sku:          form.sku.trim(),
        description:  form.description.trim() || undefined,
        initialStock: parseInt(form.currentStock, 10) || 0,
      });
      setForm({ name: '', sku: '', description: '', currentStock: '0' });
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
          <h1 className="text-xl font-semibold text-gray-900 tracking-tight mb-0.5">Productos</h1>
          <p className="text-xs text-gray-400">Stock actual de inventario</p>
        </div>
        <button
          onClick={() => { setOpen(true); setError(null); }}
          className="flex items-center gap-1.5 text-xs font-semibold bg-gray-900 text-white px-3.5 py-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <span className="text-base leading-none">+</span> Nuevo producto
        </button>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
          <span className="text-[10px] font-medium text-gray-300 uppercase tracking-widest">{productos.length} productos</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> En stock</span>
            <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" /> Stock bajo</span>
            <span className="flex items-center gap-1 text-[10px] text-gray-400"><span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" /> Sin stock</span>
          </div>
        </div>
        {productos.length == 0 ? (
          <p className="px-5 py-12 text-xs text-gray-400 text-center">Sin productos registrados</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50">
                <th className="text-left px-5 py-2.5 font-medium">ID</th>
                <th className="text-left px-3 py-2.5 font-medium">Producto</th>
                <th className="text-left px-3 py-2.5 font-medium">SKU</th>
                <th className="text-right px-5 py-2.5 font-medium">Stock</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p, i) => (
                <tr key={p.id} className={i < productos.length - 1 ? 'border-b border-gray-50' : ''}>
                  <td className="px-5 py-3.5 text-[11px] text-gray-300 font-mono">#{p.id}</td>
                  <td className="px-3 py-3.5 text-sm text-gray-700 font-medium">{p.nombre}</td>
                  <td className="px-3 py-3.5 text-xs text-gray-400 font-mono">{p.sku}</td>
                  <td className="px-5 py-3.5 text-right">
                    <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      p.stock == 0 ? 'bg-red-50 text-red-500' :
                      p.stock <= 3  ? 'bg-amber-50 text-amber-500' :
                                      'bg-emerald-50 text-emerald-600'
                    }`}>{p.stock}</span>
                  </td>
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
              <h2 className="text-base font-semibold text-gray-900">Nuevo producto</h2>
              <p className="text-xs text-gray-400 mt-0.5">Agrega un producto al inventario</p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Nombre *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ej. Laptop Dell XPS"
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">SKU *</label>
                <input
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder="Ej. LAP-DELL-001"
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Descripción</label>
                <input
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Descripción opcional"
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-1">Stock inicial</label>
                <input
                  name="currentStock"
                  type="number"
                  min="0"
                  value={form.currentStock}
                  onChange={handleChange}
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
                {loading ? 'Guardando…' : 'Crear producto'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}