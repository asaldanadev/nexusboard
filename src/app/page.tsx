'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [user, setUser]         = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [showDemoHint, setShowDemoHint] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = () => {
    if (user === 'admin' && password === 'admin123') {
      router.push('/dashboard');
    } else {
      setError('Usuario o contraseña incorrectos');
    }
  };

  const fillDemoCredentials = () => {
    setUser('admin');
    setPassword('admin123');
    setShowDemoHint(false);
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100 p-4">
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-top duration-300">
        <div className="bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-amber-600 text-base">🔧</span>
            <span className="font-semibold text-amber-700">Demo</span>
            <span className="text-amber-600">|</span>
            <code className="text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded text-[11px] font-mono">
              admin / admin123
            </code>
            <button
              onClick={fillDemoCredentials}
              className="ml-1 text-amber-600 hover:text-amber-800 transition-colors text-[11px] font-medium underline-offset-2 hover:underline"
            >
              Rellenar
            </button>
          </div>
        </div>
      </div>

      <div className="flex w-full max-w-4xl rounded-2xl overflow-hidden shadow-xl bg-white min-h-150">
        <div className="w-[45%] bg-white flex flex-col justify-center px-10 py-12 relative">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-[10px]">NB</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">NexusBoard</span>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight mb-1">Bienvenido</h1>
          <p className="text-xs text-gray-400 mb-8">Ingresa tus credenciales para continuar</p>
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">
                Usuario
              </label>
              <input
                type="text"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                placeholder="usuario"
                className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key == 'Enter' && handleLogin()}
                  placeholder="••••••••"
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            {error && (
              <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg animate-in slide-in-from-top-2">
                {error}
              </p>
            )}
            <button
              onClick={handleLogin}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-1 shadow-sm"
            >
              Ingresar →
            </button>
          </div>
          {showDemoHint && (user == '' || password == '') && (
            <div className="mt-6 p-3 bg-indigo-50 rounded-lg border border-indigo-100 animate-in fade-in duration-500">
              <p className="text-[11px] text-indigo-600 flex items-center gap-2">
                <span>💡</span>
                <span>Haz clic en <strong className="font-mono bg-indigo-100 px-1 rounded">Rellenar</strong> arriba para probar la demo</span>
              </p>
            </div>
          )}
          <p className="text-[10px] text-gray-300 text-center mt-8">
            NexusBoard · Sistema de gestión integrado
          </p>
        </div>
        <div className="w-[55%] flex flex-col justify-center px-10 py-10 relative overflow-hidden" style={{ background: '#0f172a' }}>
          <div className="absolute bottom-4 right-4 bg-amber-500/10 backdrop-blur-sm text-amber-400 text-[9px] font-bold px-2 py-1 rounded-full border border-amber-500/20">
            Vista DEMO
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-widest mb-5" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Vista previa del dashboard
          </p>
          <div className="grid grid-cols-2 gap-2.5 mb-3">
            {[
              { label: 'Productos en stock', value: '1,248', color: 'white', change: '+12%' },
              { label: 'Asientos contables', value: '342',   color: 'white', change: '+5%' },
              { label: 'Movimientos hoy',    value: '27',    color: '#4ade80', change: '+3' },
              { label: 'Alertas de stock',   value: '5',     color: '#fbbf24', change: '-2' },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl p-3.5 transition-all hover:scale-[1.02] cursor-default"
                style={{ background: 'rgba(255,255,255,0.05)', border: '0.5px solid rgba(255,255,255,0.08)' }}
              >
                <p className="text-[11px] mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>{s.label}</p>
                <p className="text-xl font-bold" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[9px] mt-1 opacity-50" style={{ color: s.color }}>{s.change}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl p-4" style={{ background: 'rgba(255,255,255,0.05)', border: '0.5px solid rgba(255,255,255,0.08)' }}>
            <p className="text-[10px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Últimos movimientos
            </p>
            {[
              { name: 'Laptop Dell XPS',  qty: '-2',  type: 'egreso', time: 'Hace 2h' },
              { name: 'Monitor LG 27"',   qty: '+10', type: 'ingreso', time: 'Hace 5h' },
              { name: 'Teclado Mecánico', qty: '-5',  type: 'egreso', time: 'Ayer' },
            ].map((row, i) => (
              <div
                key={row.name}
                className="flex items-center justify-between py-1.5 transition-all hover:bg-white/5 px-1 -mx-1 rounded"
                style={{ borderBottom: i < 2 ? '0.5px solid rgba(255,255,255,0.05)' : 'none' }}
              >
                <div className="flex flex-col">
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>{row.name}</span>
                  <span className="text-[9px]" style={{ color: 'rgba(255,255,255,0.3)' }}>{row.time}</span>
                </div>
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                  style={row.type == 'ingreso'
                    ? { background: 'rgba(74,222,128,0.15)', color: '#4ade80' }
                    : { background: 'rgba(248,113,113,0.15)', color: '#f87171' }}
                >
                  {row.qty} {row.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}