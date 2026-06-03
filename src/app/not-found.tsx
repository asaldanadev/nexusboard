'use client';

import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-sm px-4">
        <div className="flex items-center justify-center gap-2.5 mb-12">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-[10px]">NB</span>
          </div>
          <span className="text-sm font-semibold text-gray-900">NexusBoard</span>
        </div>
        <div className="relative mb-6">
          <p className="text-[160px] font-bold text-gray-100 leading-none select-none tracking-tighter">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-white border border-gray-100 rounded-xl px-4 py-2 shadow-sm">
              <p className="text-xs font-semibold text-gray-500">Página no encontrada</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-400 mb-8 leading-relaxed">
          La ruta que buscas no existe o fue movida.<br />
          Vuelve al inicio para continuar.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2.5 text-sm font-medium text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            ← Volver
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
          >
            Ir al inicio
          </button>
        </div>
      </div>
    </main>
  );
}