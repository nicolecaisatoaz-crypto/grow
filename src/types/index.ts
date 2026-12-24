export interface Product {
  id: string;
  sku: string; // SKU único, permanente e inmutable
  name: string; // Nombre comercial
  variant: string; // Variante (ej. Normal, Pro, 500ml, etc.)
  category: string; // Categoría
  description: string;
  photoUrl: string; // URL o base64 de la foto
  unitCost: number; // Costo unitario
  salePrice: number; // Precio de venta
  stock: number; // Stock disponible
  minStock: number; // Stock mínimo
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export type MovementType = 'entrada' | 'venta' | 'devolucion' | 'ajuste_positivo' | 'ajuste_negativo';

export interface InventoryMovement {
  id: string;
  date: string;
  sku: string;
  productId: string;
  productName: string;
  variant: string;
  type: MovementType;
  quantity: number;
  reason: string;
  observation?: string;
  user: string;
}

export interface SaleItem {
  productId: string;
  sku: string;
  productName: string;
  variant: string;
  quantity: number;
  unitPrice: number;
  unitCost: number; // Costo histórico
  discount: number; // Descuento aplicado en el ítem o proporcional
}

export type SaleStatus = 'pendiente' | 'confirmada' | 'enviada' | 'entregada' | 'cancelada' | 'devuelta';
export type PaymentMethod = 'efectivo' | 'transferencia' | 'tarjeta' | 'tarjeta_credito' | 'yape_plin' | 'otro';

export interface Sale {
  id: string;
  saleCode: string; // Ej. NV-837251 (no secuencial)
  date: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  city: string;
  stateOrProvince: string;
  deliveryReference?: string;
  items: SaleItem[];
  subtotal: number;
  discountTotal: number;
  shippingCharged: number; // Envío cobrado al cliente
  shippingRealCost: number; // Costo real del transportista
  shippingModality: 'manual' | 'zona';
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  notes?: string;
  estimatedProfit: number; // Utilidad estimada (ingresos - costo - envío real)
  createdAt: string;
}

export interface Expense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  observations?: string;
  createdAt: string;
}

export interface ShippingZone {
  id: string;
  name: string; // Ej. Zona Metropolitana, Provincia Norte
  region: string;
  cost: number; // Costo estimado para el negocio
  chargedPrice: number; // Precio cobrado al cliente
}

export interface BusinessSettings {
  businessName: string;
  taxId: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  receiptHeaderMessage: string;
  receiptFooterMessage: string;
  logoUrl: string;
}

export interface ExcelImportPreview {
  newProducts: Partial<Product>[];
  updatedProducts: Partial<Product>[];
  unchangedProducts: Partial<Product>[];
  errors: { row: number; message: string; data?: any }[];
  duplicateSkus: string[];
  priceChanges: { sku: string; oldPrice: number; newPrice: number; oldCost: number; newCost: number }[];
}
