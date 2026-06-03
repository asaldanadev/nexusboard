'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Producto, Movimiento, Asiento, Cuenta, Section } from '@/types';

import Sidebar            from './Sidebar';
import ResumenSection     from './ResumenSection';
import ProductosSection   from './ProductosSection';
import MovimientosSection from './MovimientosSection';
import AsientosSection    from './AsientosSection';
import CuentasSection     from './CuentasSection';

interface Props {
  productos:   Producto[];
  movimientos: Movimiento[];
  asientos:    Asiento[];
  cuentas:     Cuenta[];
}

export default function DashboardClient({ productos, movimientos, asientos, cuentas }: Props) {
  const [section, setSection]     = useState<Section>('resumen');
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const refresh = () => {
    setRefreshing(true);
    router.refresh();
    setTimeout(() => setRefreshing(false), 1500); // tiempo que tarda Render
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar section={section} onSelect={setSection} />

      <main className="flex-1 overflow-y-auto">
        {refreshing && (
          <div className="fixed top-4 right-4 z-50 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-full shadow-lg">
            Actualizando…
          </div>
        )}
        {section == 'resumen'     && <ResumenSection     productos={productos}     movimientos={movimientos} asientos={asientos} />}
        {section == 'productos'   && <ProductosSection   productos={productos}     onCreated={refresh} />}
        {section == 'movimientos' && <MovimientosSection movimientos={movimientos} productos={productos} onCreated={refresh} />}
        {section == 'asientos'    && <AsientosSection    asientos={asientos}       cuentas={cuentas}    onCreated={refresh} />}
        {section == 'cuentas'     && <CuentasSection     cuentas={cuentas}         onCreated={refresh} />}
      </main>
    </div>
  );
}