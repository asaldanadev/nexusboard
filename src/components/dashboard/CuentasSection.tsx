import type { Cuenta } from '@/types';

interface Props {
  cuentas:   Cuenta[];
  onCreated: () => void;
}

export default function CuentasSection({ cuentas }: Props) {
  const totalSaldo  = cuentas.reduce((sum, c) => sum + c.saldo, 0);
  const tiposUnicos = [...new Set(cuentas.map((c) => c.tipo))];

  const tipoBadge: Record<string, string> = {
    ACTIVO:     'bg-indigo-50 text-indigo-600',
    PASIVO:     'bg-amber-50 text-amber-600',
    PATRIMONIO: 'bg-violet-50 text-violet-600',
    INGRESO:    'bg-emerald-50 text-emerald-600',
    GASTO:      'bg-red-50 text-red-500',
  };

  const tipoDot: Record<string, string> = {
    ACTIVO:     'bg-indigo-500',
    PASIVO:     'bg-amber-400',
    PATRIMONIO: 'bg-violet-500',
    INGRESO:    'bg-emerald-500',
    GASTO:      'bg-red-400',
  };

  return (
    <div className="max-w-5xl mx-auto pt-10 pb-8 px-2">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-900 tracking-tight mb-0.5">Cuentas contables</h1>
        <p className="text-xs text-gray-400">Plan de cuentas activo</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Saldo total',   value: `S/ ${totalSaldo}`,                          dot: 'bg-indigo-500'  },
          { label: 'Total cuentas', value: cuentas.length,                              dot: 'bg-violet-500'  },
          { label: 'Tipos',         value: tiposUnicos.length,                          dot: 'bg-emerald-500' },
          { label: 'Promedio',      value: `S/ ${cuentas.length ? Math.round(totalSaldo / cuentas.length) : 0}`, dot: 'bg-amber-400' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-100 px-5 pt-4 pb-5">
            <div className="flex items-center gap-1.5 mb-3">
              <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`}/>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest">{s.label}</p>
            </div>
            <p className="text-2xl font-bold text-gray-900 tracking-tight">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-800">Plan de cuentas</h2>
          <div className="flex items-center gap-3">
            {tiposUnicos.map((t) => (
              <span key={t} className="flex items-center gap-1 text-[10px] text-gray-400">
                <span className={`w-1.5 h-1.5 rounded-full ${tipoDot[t] ?? 'bg-gray-300'}`} /> {t}
              </span>
            ))}
          </div>
        </div>
        {cuentas.length == 0 ? (
          <p className="px-5 py-12 text-xs text-gray-400 text-center">Sin cuentas registradas</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-[10px] text-gray-400 uppercase tracking-widest bg-gray-50">
                <th className="text-left px-5 py-2.5 font-medium">Cuenta</th>
                <th className="text-left px-3 py-2.5 font-medium">Tipo</th>
                <th className="text-right px-5 py-2.5 font-medium">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {cuentas.map((c, i) => (
                <tr key={c.id} className={i < cuentas.length - 1 ? 'border-b border-gray-50' : ''}>
                  <td className="px-5 py-3.5 text-sm text-gray-700 font-medium">{c.nombre}</td>
                  <td className="px-3 py-3.5">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${tipoBadge[c.tipo] ?? 'bg-gray-100 text-gray-500'}`}>
                      {c.tipo}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right text-sm font-semibold text-gray-800">S/ {['INGRESO', 'PATRIMONIO'].includes(c.tipo) ? Math.abs(c.saldo) : c.saldo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}