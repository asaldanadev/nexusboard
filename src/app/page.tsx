'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

type LoadingPhase = 'idle' | 'waking' | 'connecting' | 'authenticating' | 'done';

const PHASE_MESSAGES: Record<LoadingPhase, string> = {
  idle: '',
  waking: 'Despertando servidor (puede tardar ~30s)...',
  connecting: 'Conectando con las APIs...',
  authenticating: 'Verificando credenciales...',
  done: '¡Listo! Redirigiendo...',
};

const PHASE_DURATIONS: Partial<Record<LoadingPhase, number>> = {
  waking: 8000,
  connecting: 3000,
  authenticating: 1500,
};

export default function LoginPage() {
  const router = useRouter();
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState<LoadingPhase>('idle');
  const [progress, setProgress] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isLoading = loadingPhase !== 'idle' && loadingPhase !== 'done';

  const clearAllTimers = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (progressRef.current) clearInterval(progressRef.current);
    if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
  };

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  const startProgress = (targetProgress: number, duration: number, onDone?: () => void) => {
    if (progressRef.current) clearInterval(progressRef.current);
    const startVal = progress;
    const range = targetProgress - startVal;
    const steps = 60;
    const stepDuration = duration / steps;
    let step = 0;

    progressRef.current = setInterval(() => {
      step++;
      const eased = startVal + range * (1 - Math.pow(1 - step / steps, 2));
      setProgress(Math.min(eased, targetProgress));
      if (step >= steps) {
        if (progressRef.current) clearInterval(progressRef.current);
        onDone?.();
      }
    }, stepDuration);
  };

  const handleLogin = async () => {
    if (!user || !password) {
      setError('Completa todos los campos');
      return;
    }

    setError('');
    setElapsedSeconds(0);
    setProgress(0);
    setLoadingPhase('waking');

    timerRef.current = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);

    startProgress(40, PHASE_DURATIONS.waking!, () => {
      setLoadingPhase('connecting');
      startProgress(70, PHASE_DURATIONS.connecting!, () => {
        setLoadingPhase('authenticating');
        startProgress(90, PHASE_DURATIONS.authenticating!, async () => {
          try {
            if (user === 'admin' && password === 'admin123') {
              setLoadingPhase('done');
              setProgress(100);
              clearAllTimers();
              await new Promise((r) => setTimeout(r, 600));
              router.push('/dashboard');
            } else {
              clearAllTimers();
              setLoadingPhase('idle');
              setProgress(0);
              setError('Usuario o contraseña incorrectos');
            }
          } catch {
            clearAllTimers();
            setLoadingPhase('idle');
            setProgress(0);
            setError('Error de conexión. Intenta de nuevo.');
          }
        });
      });
    });
  };

  const fillDemo = () => {
    setUser('admin');
    setPassword('admin123');
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100 p-4">

      {/* ── Loading Overlay ── */}
      {(isLoading || loadingPhase === 'done') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(6px)' }}>
          <div className="bg-white rounded-2xl shadow-2xl px-8 py-7 w-full max-w-sm mx-4 flex flex-col items-center gap-5">

            {/* Spinner o check */}
            <div className="relative w-14 h-14 flex items-center justify-center">
              {loadingPhase !== 'done' ? (
                <>
                  <svg className="absolute inset-0 w-14 h-14 animate-spin" viewBox="0 0 56 56" fill="none">
                    <circle cx="28" cy="28" r="24" stroke="#e0e7ff" strokeWidth="4" />
                    <path d="M28 4a24 24 0 0124 24" stroke="#6366f1" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                  <span className="text-[11px] font-mono text-indigo-400 tabular-nums">{elapsedSeconds}s</span>
                </>
              ) : (
                <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-7 h-7 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>

            {/* Mensaje de fase */}
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-800">{PHASE_MESSAGES[loadingPhase]}</p>
              <p className="text-[11px] text-gray-400 mt-1">NexusBoard · Sistema de gestión integrado</p>
            </div>

            {/* Barra de progreso */}
            <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Fases visuales */}
            <div className="flex items-center gap-2 w-full justify-center">
              {(['waking', 'connecting', 'authenticating'] as LoadingPhase[]).map((phase, i) => {
                const phases: LoadingPhase[] = ['waking', 'connecting', 'authenticating', 'done'];
                const currentIndex = phases.indexOf(loadingPhase);
                const phaseIndex = phases.indexOf(phase);
                const isDone = currentIndex > phaseIndex || loadingPhase === 'done';
                const isActive = loadingPhase === phase;
                const labels = ['Servidor', 'APIs', 'Credenciales'];
                return (
                  <div key={phase} className="flex items-center gap-2">
                    <div className="flex flex-col items-center gap-1">
                      <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        isDone ? 'bg-green-400' : isActive ? 'bg-indigo-500 animate-pulse' : 'bg-gray-200'
                      }`} />
                      <span className={`text-[9px] font-medium ${
                        isDone ? 'text-green-500' : isActive ? 'text-indigo-500' : 'text-gray-300'
                      }`}>{labels[i]}</span>
                    </div>
                    {i < 2 && <div className="w-8 h-px bg-gray-200 mb-3" />}
                  </div>
                );
              })}
            </div>

            {/* Cold start warning — solo si tarda más de 5s */}
            {elapsedSeconds >= 5 && loadingPhase === 'waking' && (
              <div className="w-full flex items-start gap-2.5 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
                <span className="text-amber-500 text-base mt-0.5">⚠</span>
                <p className="text-[10px] text-amber-700 leading-relaxed">
                  Las APIs usan el plan gratuito de Render y se duermen tras 15 min de inactividad.
                  El primer arranque puede tardar <strong>hasta 50s</strong>. Solo sucede una vez por sesión.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Demo hint — oculto durante carga */}
      <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-40 transition-opacity duration-200 ${isLoading || loadingPhase === 'done' ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div className="bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5 shadow-sm flex items-center gap-2 text-xs">
          <span className="text-amber-600 text-base">🔧</span>
          <span className="font-semibold text-amber-700">Demo</span>
          <span className="text-amber-600">|</span>
          <code className="text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded text-[11px] font-mono">admin / admin123</code>
          <button onClick={fillDemo} className="ml-1 text-amber-600 hover:text-amber-800 text-[11px] font-medium underline underline-offset-2 transition-colors">
            Rellenar
          </button>
        </div>
      </div>

      <div className="flex w-full max-w-4xl rounded-2xl overflow-hidden shadow-xl bg-white" style={{ minHeight: '600px' }}>

        {/* ── LEFT: Form ── */}
        <div className="w-[45%] bg-white flex flex-col justify-center px-10 py-12 relative">

          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-[10px]">NB</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">NexusBoard</span>
          </div>

          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight mb-1">Bienvenido</h1>
          <p className="text-xs text-gray-400 mb-8">Ingresa tus credenciales para continuar</p>

          {/* Fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">Usuario</label>
              <input
                type="text"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                placeholder="usuario"
                disabled={isLoading}
                className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">Contraseña</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleLogin()}
                  placeholder="••••••••"
                  disabled={isLoading}
                  className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none disabled:opacity-30"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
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

            {/* Error */}
            {error && (
              <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-1 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              Ingresar →
            </button>
          </div>

          <p className="text-[10px] text-gray-300 text-center mt-8">NexusBoard · Sistema de gestión integrado</p>
        </div>

        {/* ── RIGHT: Dashboard preview ── */}
        <div
          className="w-[55%] flex flex-col justify-center px-10 py-10 relative overflow-hidden"
          style={{ background: '#0f172a' }}
        >
          <div className="absolute bottom-4 right-4 bg-amber-500/10 text-amber-400 text-[9px] font-bold px-2 py-1 rounded-full border border-amber-500/20">
            Vista DEMO
          </div>

          <p className="text-[10px] font-semibold uppercase tracking-widest mb-5" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Vista previa del dashboard
          </p>

          <div className="grid grid-cols-2 gap-2.5 mb-3">
            {[
              { label: 'Productos en stock', value: '1,248', color: 'white',    change: '+12%' },
              { label: 'Asientos contables', value: '342',   color: 'white',    change: '+5%'  },
              { label: 'Movimientos hoy',    value: '27',    color: '#4ade80',  change: '+3'   },
              { label: 'Alertas de stock',   value: '5',     color: '#fbbf24',  change: '-2'   },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl p-3.5 hover:scale-[1.02] transition-all cursor-default"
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
              { name: 'Laptop Dell XPS',  qty: '-2',  type: 'egreso',  time: 'Hace 2h' },
              { name: 'Monitor LG 27"',   qty: '+10', type: 'ingreso', time: 'Hace 5h' },
              { name: 'Teclado Mecánico', qty: '-5',  type: 'egreso',  time: 'Ayer'    },
            ].map((row, i) => (
              <div
                key={row.name}
                className="flex items-center justify-between py-1.5 hover:bg-white/5 px-1 -mx-1 rounded transition-all"
                style={{ borderBottom: i < 2 ? '0.5px solid rgba(255,255,255,0.05)' : 'none' }}
              >
                <div className="flex flex-col">
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>{row.name}</span>
                  <span className="text-[9px]" style={{ color: 'rgba(255,255,255,0.3)' }}>{row.time}</span>
                </div>
                <span
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                  style={row.type === 'ingreso'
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