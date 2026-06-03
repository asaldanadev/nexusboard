import { getProductos, getMovimientos, getAsientos, getCuentas } from '@/lib/api';
import DashboardClient from '@/components/dashboard/DashboardClient';

/**
 * Server Component — fetch en paralelo, sin datos mock.
 * Si alguna API falla, la sección correspondiente recibirá un array vacío
 * en lugar de romper toda la página.
 */
export default async function DashboardPage() {
  const [productos, movimientos, asientos, cuentas] = await Promise.all([
    getProductos().catch(() => []),
    getMovimientos().catch(() => []),
    getAsientos().catch(() => []),
    getCuentas().catch(() => []),
  ]);

  return (
    <DashboardClient
      productos={productos}
      movimientos={movimientos}
      asientos={asientos}
      cuentas={cuentas}
    />
  );
}