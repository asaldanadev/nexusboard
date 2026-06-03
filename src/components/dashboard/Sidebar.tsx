'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Section } from '@/types';

const navItems: { key: Section; label: string; icon: string; iconActive?: string }[] = [
  { key: 'resumen',      label: 'Resumen',      icon: '▦' },
  { key: 'productos',    label: 'Productos',    icon: '⊟' },
  { key: 'movimientos',  label: 'Movimientos',  icon: '⇅' },
  { key: 'asientos',     label: 'Asientos',     icon: '≡' },
  { key: 'cuentas',      label: 'Cuentas',      icon: '◎' },
];

interface SidebarProps {
  section: Section;
  onSelect: (s: Section) => void;
}

export default function Sidebar({ section, onSelect }: SidebarProps) {
  const router = useRouter();
  const [isHoveringLogout, setIsHoveringLogout] = useState(false);

  return (
    <aside className="w-64 h-screen sticky top-0 bg-white border-r border-gray-100 flex flex-col shrink-0 shadow-sm">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-gray-100">
        <div className="w-8 h-8 rounded-xl bg-linear-to-br from-indigo-600 to-indigo-500 flex items-center justify-center shadow-md">
          <span className="text-white font-bold text-xs">NB</span>
        </div>
        <span className="text-base font-semibold bg-linear-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
          NexusBoard
        </span>
      </div>
      <nav className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-3 mb-3">
          Principal
        </p>
        {navItems.map((item) => {
          const active = section == item.key;
          return (
            <button
              key={item.key}
              onClick={() => onSelect(item.key)}
              className={`relative group w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-all duration-200 ${
                active
                  ? 'bg-indigo-50 text-indigo-700 font-medium shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span className={`absolute left-0 w-1 h-5 rounded-r-full transition-all duration-200 ${
                active ? 'bg-indigo-500 scale-100' : 'bg-transparent scale-0'
              }`}/>
              <span className={`relative flex items-center justify-center w-6 h-6 rounded-lg transition-all duration-200 ${
                active 
                  ? 'bg-indigo-100 text-indigo-600' 
                  : 'text-gray-400 group-hover:text-indigo-500 group-hover:bg-gray-100'
              }`}>
                <span className="text-sm">{item.icon}</span>
              </span>
              <span className="flex-1 text-left">{item.label}</span>
              {active && (
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              )}
              {!active && (
                <span className="absolute right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[10px] text-gray-400">
                  →
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="border-t border-gray-100 px-4 py-4 flex flex-col gap-3">
        <div className="relative group">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 hover:bg-gray-50 cursor-pointer">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-linear-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-sm ring-2 ring-white">
                <span className="text-white text-sm font-bold">A</span>
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-800 truncate">Admin</p>
              <p className="text-[11px] text-gray-400 truncate flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                admin@nexusboard
              </p>
            </div>
            <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-gray-400 hover:text-gray-600">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        </div>
        <button
          onClick={() => router.push('/')}
          onMouseEnter={() => setIsHoveringLogout(true)}
          onMouseLeave={() => setIsHoveringLogout(false)}
          className="relative group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 overflow-hidden"
        >
          <div className={`absolute inset-0 transition-all duration-300 ${
            isHoveringLogout 
              ? 'bg-linear-to-r from-red-50 to-red-100/50' 
              : 'bg-transparent'
          }`}/>
          <span className={`relative text-base transition-all duration-300 ${
            isHoveringLogout 
              ? 'text-red-500 translate-x-0.5' 
              : 'text-gray-400 group-hover:text-red-400'
          }`}>
            {isHoveringLogout ? '↪' : '⊗'}
          </span>
          <span className={`relative font-medium transition-all duration-200 ${
            isHoveringLogout 
              ? 'text-red-600 translate-x-0.5' 
              : 'text-gray-500 group-hover:text-red-500'
          }`}>
            Cerrar sesión
          </span>
          <span className={`absolute bottom-1 left-3 right-3 h-px transition-all duration-300 ${
            isHoveringLogout ? 'bg-red-200 scale-x-100' : 'bg-transparent scale-x-0'
          }`}/>
        </button>
        <div className="px-3 pt-2">
          <p className="text-[9px] text-gray-300 text-center">
            NexusBoard v1.0
          </p>
        </div>
      </div>
    </aside>
  );
}