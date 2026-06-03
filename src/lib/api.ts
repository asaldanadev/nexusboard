import type {
  ProductoAPI,
  MovimientoAPI,
  Producto,
  Movimiento,
  Asiento,
  Cuenta,
} from '@/types';

// URL para el servidor (SSR/Server Components)
const INVENTORY_URL    = 'https://inventory-api-znoz.onrender.com';
const CONTABILIDAD_URL = 'https://contabilidad-api-5hi2.onrender.com';

// URL del proxy para el cliente (browser)
const INVENTORY_CLIENT    = '/api/inventory';
const CONTABILIDAD_CLIENT = '/api/contabilidad';

function inventoryUrl()    { return typeof window === 'undefined' ? INVENTORY_URL    : INVENTORY_CLIENT; }
function contabilidadUrl() { return typeof window === 'undefined' ? CONTABILIDAD_URL : CONTABILIDAD_CLIENT; }

// ── Tipos de la API de contabilidad ─────────────

interface LineaAsientoAPI {
  id: number;
  cuentaId: number;
  cuentaCodigo: string;
  cuentaNombre: string;
  tipo: 'DEBITO' | 'CREDITO';
  monto: number;
  descripcion: string | null;
}

interface AsientoAPI {
  id: number;
  fecha: string;
  descripcion: string;
  referencia: string | null;
  estado: 'BORRADOR' | 'CONFIRMADO' | 'ANULADO';
  lineas: LineaAsientoAPI[];
}

interface CuentaAPI {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  tipo: 'ACTIVO' | 'PASIVO' | 'PATRIMONIO' | 'INGRESO' | 'GASTO';
  saldo: number;
  activa: boolean;
}

// ── Mappers ────────────────────────────────────────────

function mapProducto(p: ProductoAPI): Producto {
  return {
    id:     p.id,
    nombre: p.name,
    sku:    p.sku,
    stock:  p.currentStock,
  };
}

function mapMovimiento(m: MovimientoAPI): Movimiento {
  const tipoMap: Record<MovimientoAPI['type'], Movimiento['tipo']> = {
    ENTRY:      'INGRESO',
    EXIT:       'EGRESO',
    ADJUSTMENT: 'AJUSTE',
  };
  return {
    id:       m.id,
    producto: m.productName,
    tipo:     tipoMap[m.type],
    cantidad: m.quantity,
    fecha:    m.createdAt.split('T')[0],
  };
}

function mapAsiento(a: AsientoAPI): Asiento {
  const total = (a.lineas ?? [])
    .filter((l) => l.tipo === 'DEBITO')
    .reduce((sum, l) => sum + l.monto, 0);

  return {
    id:          a.id,
    descripcion: a.descripcion,
    estado:      a.estado,
    total,
    fecha:       a.fecha,
  };
}

function mapCuenta(c: CuentaAPI): Cuenta {
  return {
    id:     c.id,
    nombre: c.nombre,
    tipo:   c.tipo,
    saldo:  c.saldo,
  };
}

// ── GET ────────────────────────────────────────────────

export async function getProductos(): Promise<Producto[]> {
  const res = await fetch(`${inventoryUrl()}/api/products`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`Error al obtener productos: ${res.status}`);
  const data: ProductoAPI[] = await res.json();
  return data.map(mapProducto);
}

export async function getMovimientos(): Promise<Movimiento[]> {
  const productosRes = await fetch(`${inventoryUrl()}/api/products`, { cache: 'no-store' });
  if (!productosRes.ok) return [];
  const productos: ProductoAPI[] = await productosRes.json();

  const resultados = await Promise.allSettled(
    productos.map((p) =>
      fetch(`${inventoryUrl()}/api/movements/product/${p.id}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : []))
        .then((data: MovimientoAPI[]) => data.map(mapMovimiento))
    )
  );

  const todos: Movimiento[] = resultados
    .filter((r): r is PromiseFulfilledResult<Movimiento[]> => r.status === 'fulfilled')
    .flatMap((r) => r.value);

  todos.sort((a, b) => b.fecha.localeCompare(a.fecha));
  return todos;
}

export async function getAsientos(): Promise<Asiento[]> {
  const res = await fetch(`${contabilidadUrl()}/api/asientos`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Error al obtener asientos: ${res.status}`);
  const data: AsientoAPI[] = await res.json();
  return data.map(mapAsiento);
}

export async function getCuentas(): Promise<Cuenta[]> {
  const res = await fetch(`${contabilidadUrl()}/api/cuentas`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Error al obtener cuentas: ${res.status}`);
  const data: CuentaAPI[] = await res.json();
  return data.map(mapCuenta);
}

// ── POST ───────────────────────────────────────────────

export interface CreateProductoInput {
  name: string;
  sku: string;
  description?: string;
  initialStock: number;
}

export async function createProducto(input: CreateProductoInput): Promise<Producto> {
  const res = await fetch(`${inventoryUrl()}/api/products`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error al crear producto: ${err}`);
  }
  const data: ProductoAPI = await res.json();
  return mapProducto(data);
}

export interface CreateMovimientoInput {
  productId: number;
  type: 'ENTRY' | 'EXIT' | 'ADJUSTMENT';
  quantity: number;
  reason?: string;
}

export async function createMovimiento(input: CreateMovimientoInput): Promise<Movimiento> {
  const res = await fetch(`${inventoryUrl()}/api/movements`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error al crear movimiento: ${err}`);
  }
  const data: MovimientoAPI = await res.json();
  return mapMovimiento(data);
}

export interface LineaAsientoInput {
  cuentaId: number;
  tipo: 'DEBITO' | 'CREDITO';
  monto: number;
  descripcion?: string;
}

export interface CreateAsientoInput {
  descripcion: string;
  fecha: string;
  referencia?: string;
  lineas: LineaAsientoInput[];
}

export async function createAsiento(input: CreateAsientoInput): Promise<Asiento> {
  const res = await fetch(`${contabilidadUrl()}/api/asientos`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error al crear asiento: ${err}`);
  }
  const data: AsientoAPI = await res.json();
  return mapAsiento(data);
}

export interface CreateCuentaInput {
  codigo: string;
  nombre: string;
  tipo: 'ACTIVO' | 'PASIVO' | 'PATRIMONIO' | 'INGRESO' | 'GASTO';
  descripcion?: string;
}

export async function createCuenta(input: CreateCuentaInput): Promise<Cuenta> {
  const res = await fetch(`${contabilidadUrl()}/api/cuentas`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Error al crear cuenta: ${err}`);
  }
  const data: CuentaAPI = await res.json();
  return mapCuenta(data);
}