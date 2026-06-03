// ── API (Inventory) ───────────────────────────────
export interface ProductoAPI {
  id: number;
  name: string;
  sku: string;
  description?: string;
  currentStock: number;
}

export interface MovimientoAPI {
  id: number;
  productId: number;
  productName: string;
  type: 'ENTRY' | 'EXIT' | 'ADJUSTMENT';
  quantity: number;
  reason?: string;
  stockAfterMovement: number;
  createdAt: string;
}

// ── API (Contabilidad) ────────────────────────────
export interface AsientoAPI {
  id: number;
  descripcion: string;
  estado: 'CONFIRMADO' | 'BORRADOR' | 'ANULADO';
  total: number;
  fecha: string;
}

export interface CuentaAPI {
  id: number;
  nombre: string;
  tipo: 'ACTIVO' | 'PASIVO' | 'PATRIMONIO' | 'INGRESO' | 'GASTO';
  saldo: number;
}

// ── UI (lo que usan los componentes) ──────────────────
export interface Producto {
  id: number;
  nombre: string;
  sku: string;
  stock: number;
}

export interface Movimiento {
  id: number;
  producto: string;
  tipo: 'INGRESO' | 'EGRESO' | 'AJUSTE';
  cantidad: number;
  fecha: string;
}

export interface Asiento {
  id: number;
  descripcion: string;
  estado: 'CONFIRMADO' | 'BORRADOR' | 'ANULADO';
  total: number;
  fecha: string;
}

export interface Cuenta {
  id: number;
  nombre: string;
  tipo: 'ACTIVO' | 'PASIVO' | 'PATRIMONIO' | 'INGRESO' | 'GASTO';
  saldo: number;
}

export type Section = 'resumen' | 'productos' | 'movimientos' | 'asientos' | 'cuentas';