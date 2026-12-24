import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, InventoryMovement, Sale, Expense, ShippingZone, BusinessSettings, MovementType } from '../types';
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged, isFirebaseInitialized, db, collection, getDocs, doc, setDoc, updateDoc, deleteDoc, addDoc } from '../services/firebase';
import { generateSalesNoteCode } from '../services/pdfService';

interface AppContextType {
  user: any | null;
  isDemoUser: boolean;
  loginWithGoogle: () => Promise<void>;
  loginAsDemo: () => void;
  logout: () => Promise<void>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  // Data
  products: Product[];
  movements: InventoryMovement[];
  sales: Sale[];
  expenses: Expense[];
  shippingZones: ShippingZone[];
  settings: BusinessSettings;
  
  // Actions
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  
  addMovement: (movement: Omit<InventoryMovement, 'id' | 'productId' | 'productName' | 'variant' | 'user'> & { productId?: string; productName?: string; variant?: string; user?: string }) => Promise<void>;
  
  createSale: (saleData: Omit<Sale, 'id' | 'saleCode' | 'createdAt' | 'estimatedProfit'> & { estimatedProfit?: number }) => Promise<Sale>;
  updateSaleStatus: (saleId: string, status: Sale['status']) => Promise<void>;
  deleteSale: (saleId: string) => Promise<void>;
  
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  
  saveShippingZones: (zones: ShippingZone[]) => Promise<void>;
  updateSettings: (newSettings: Partial<BusinessSettings>) => Promise<void>;
  
  importBulkData: (productos: any[], movimientos: any[], ventas: any[]) => Promise<void>;
  clearMovements: () => Promise<void>;
  
  // UI States
  isImportModalOpen: boolean;
  setIsImportModalOpen: (open: boolean) => void;
  isNewSaleModalOpen: boolean;
  setIsNewSaleModalOpen: (open: boolean) => void;
  selectedSaleForNote: Sale | null;
  setSelectedSaleForNote: (sale: Sale | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_SETTINGS: BusinessSettings = {
  businessName: "Grow Hair UIO",
  taxId: "RUC 1792837462001",
  phone: "+593 99 123 4567",
  email: "contacto@growhairuio.com",
  address: "Quito, Ecuador",
  currency: "USD",
  receiptHeaderMessage: "Comprobante de Venta",
  receiptFooterMessage: "¡Gracias por su preferencia y confianza en Grow Hair UIO!",
  logoUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200"
};

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    sku: 'BIO001',
    name: 'BIO-TÓNIC FACIAL',
    variant: 'Normal 100ml',
    category: 'Cosmética',
    description: 'Tónico facial hidratante a base de extractos naturales y manzanilla.',
    photoUrl: 'https://images.unsplash.com/photo-1608248597359-f37b799bf5d3?auto=format&fit=crop&q=80&w=400',
    unitCost: 8.50,
    salePrice: 18.00,
    stock: 45,
    minStock: 10,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p2',
    sku: 'BIO002',
    name: 'BIO-TÓNIC FACIAL',
    variant: 'Pro 250ml',
    category: 'Cosmética',
    description: 'Tónico facial presentación profesional alta duración.',
    photoUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=400',
    unitCost: 14.00,
    salePrice: 32.00,
    stock: 8, // Bajo stock para demostración
    minStock: 10,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p3',
    sku: 'ACE001',
    name: 'ACEITE DE OLIVA EXTRA VIRGEN',
    variant: 'Botella 500ml',
    category: 'Alimentos',
    description: 'Aceite de oliva virgen extra prensado en frío de cosecha selecta.',
    photoUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400',
    unitCost: 6.20,
    salePrice: 14.50,
    stock: 80,
    minStock: 15,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'p4',
    sku: 'SER001',
    name: 'SERUM FACIAL BOTÁNICO',
    variant: '30ml Vitamina C',
    category: 'Cosmética',
    description: 'Serum antioxidante iluminador con vitamina C y ácido hialurónico.',
    photoUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400',
    unitCost: 12.00,
    salePrice: 28.00,
    stock: 3, // Agotándose
    minStock: 8,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_SALES: Sale[] = [
  {
    id: 's1',
    saleCode: 'NV-837251',
    date: new Date().toISOString().split('T')[0],
    customerName: 'María Fernanda Gómez',
    customerPhone: '+593998765432',
    customerEmail: 'mfgomez@example.com',
    shippingAddress: 'Calle Las Palmas N34-12 y Los Pinos',
    city: 'Quito',
    stateOrProvince: 'Pichincha',
    deliveryReference: 'Edificio color beige, puerta blanca',
    items: [
      {
        productId: 'p1',
        sku: 'BIO001',
        productName: 'BIO-TÓNIC FACIAL',
        variant: 'Normal 100ml',
        quantity: 2,
        unitPrice: 18.00,
        unitCost: 8.50,
        discount: 0
      }
    ],
    subtotal: 36.00,
    discountTotal: 0,
    shippingCharged: 5.00,
    shippingRealCost: 3.50,
    shippingModality: 'zona',
    paymentMethod: 'transferencia',
    status: 'entregada',
    estimatedProfit: (18 - 8.50) * 2 + (5.00 - 3.50),
    createdAt: new Date().toISOString()
  }
];

const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'e1',
    date: new Date().toISOString().split('T')[0],
    category: 'Logística',
    description: 'Pago de envíos nacionales consolidados',
    amount: 45.00,
    observations: 'Guías de courier express',
    createdAt: new Date().toISOString()
  },
  {
    id: 'e2',
    date: new Date().toISOString().split('T')[0],
    category: 'Marketing',
    description: 'Campaña publicitaria en redes sociales',
    amount: 120.00,
    observations: 'Anuncios segmentados',
    createdAt: new Date().toISOString()
  }
];

const INITIAL_ZONES: ShippingZone[] = [
  { id: 'z1', name: 'Quito Urbano', region: 'Pichincha', cost: 3.50, chargedPrice: 5.00 },
  { id: 'z2', name: 'Valles (Cumbayá / Tumbaco)', region: 'Pichincha', cost: 5.00, chargedPrice: 7.00 },
  { id: 'z3', name: 'Otras Provincias (Nacional)', region: 'Nacional', cost: 6.50, chargedPrice: 9.00 }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(() => {
    const saved = localStorage.getItem('oliva_user');
    return saved ? JSON.parse(saved) : { uid: 'demo-admin', email: 'administradora@oliva.com', displayName: 'Administradora OLIVA' };
  });
  const [isDemoUser, setIsDemoUser] = useState<boolean>(() => {
    return localStorage.getItem('oliva_is_demo') === 'true' || true;
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('oliva_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [movements, setMovements] = useState<InventoryMovement[]>(() => {
    const saved = localStorage.getItem('oliva_movements');
    return saved ? JSON.parse(saved) : [
      {
        id: 'm1',
        date: new Date().toISOString().split('T')[0],
        sku: 'BIO001',
        productId: 'p1',
        productName: 'BIO-TÓNIC FACIAL',
        variant: 'Normal 100ml',
        type: 'entrada',
        quantity: 50,
        reason: 'Carga inicial de inventario',
        user: 'Administradora'
      }
    ];
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('oliva_sales');
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('oliva_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [shippingZones, setShippingZones] = useState<ShippingZone[]>(() => {
    const saved = localStorage.getItem('oliva_shipping_zones');
    return saved ? JSON.parse(saved) : INITIAL_ZONES;
  });

  const [settings, setSettings] = useState<BusinessSettings>(() => {
    const saved = localStorage.getItem('oliva_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isNewSaleModalOpen, setIsNewSaleModalOpen] = useState(false);
  const [selectedSaleForNote, setSelectedSaleForNote] = useState<Sale | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('oliva_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('oliva_movements', JSON.stringify(movements));
  }, [movements]);

  useEffect(() => {
    localStorage.setItem('oliva_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem('oliva_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('oliva_shipping_zones', JSON.stringify(shippingZones));
  }, [shippingZones]);

  useEffect(() => {
    localStorage.setItem('oliva_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('oliva_user', JSON.stringify(user));
      localStorage.setItem('oliva_is_demo', String(isDemoUser));
    } else {
      localStorage.removeItem('oliva_user');
    }
  }, [user, isDemoUser]);

  // Auth handlers
  const loginWithGoogle = async () => {
    if (isFirebaseInitialized && auth) {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        setUser(result.user);
        setIsDemoUser(false);
        return;
      } catch (err) {
        console.warn('Google popup auth error, using demo login:', err);
      }
    }
    // Fallback demo login
    loginAsDemo();
  };

  const loginAsDemo = () => {
    const demoUser = { uid: 'demo-admin-oliva', email: 'admin@oliva.com', displayName: 'Administradora OLIVA' };
    setUser(demoUser);
    setIsDemoUser(true);
  };

  const logout = async () => {
    if (isFirebaseInitialized && auth && !isDemoUser) {
      try {
        await signOut(auth);
      } catch (e) {
        console.error(e);
      }
    }
    setUser(null);
    setIsDemoUser(false);
    localStorage.removeItem('oliva_user');
  };

  // Product CRUD with SKU rules
  const addProduct = async (productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const normalizedSku = productData.sku.trim().toUpperCase();
    const existing = products.find(p => p.sku.toUpperCase() === normalizedSku);
    if (existing) {
      throw new Error(`El SKU "${normalizedSku}" ya existe. El SKU es un identificador único e inmutable.`);
    }

    const newProd: Product = {
      ...productData,
      sku: normalizedSku,
      id: 'prod_' + Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setProducts(prev => [newProd, ...prev]);

    // Registrar movimiento de stock inicial si stock > 0
    if (newProd.stock > 0) {
      const mov: InventoryMovement = {
        id: 'mov_' + Math.random().toString(36).substring(2, 9),
        date: new Date().toISOString().split('T')[0],
        sku: newProd.sku,
        productId: newProd.id,
        productName: newProd.name,
        variant: newProd.variant,
        type: 'entrada',
        quantity: newProd.stock,
        reason: 'Stock inicial de creación',
        user: user?.displayName || 'Administradora'
      };
      setMovements(prev => [mov, ...prev]);
    }
  };

  const updateProduct = async (id: string, productData: Partial<Product>) => {
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        // Bloquear cambio de SKU si ya existe en otro producto distinto
        if (productData.sku && productData.sku.trim().toUpperCase() !== p.sku) {
          const conflicting = prev.find(item => item.id !== id && item.sku.toUpperCase() === productData.sku?.trim().toUpperCase());
          if (conflicting) {
            throw new Error(`No se puede cambiar el SKU. El SKU "${productData.sku}" ya pertenece a otro producto.`);
          }
        }
        return {
          ...p,
          ...productData,
          sku: productData.sku ? productData.sku.trim().toUpperCase() : p.sku,
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    }));
  };

  const deleteProduct = async (id: string) => {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
    // No permitir reutilizar un SKU eliminado si mantenemos registro o podemos marcarlo inactivo
    setProducts(prev => prev.map(p => p.id === id ? { ...p, status: 'inactive', sku: `${p.sku}_DELETED_${Date.now()}` } : p));
  };

  const addMovement = async (movData: Omit<InventoryMovement, 'id' | 'productId' | 'productName' | 'variant' | 'user'> & { productId?: string; productName?: string; variant?: string; user?: string }) => {
    const product = products.find(p => p.sku.toUpperCase() === movData.sku.toUpperCase());
    if (!product) {
      throw new Error(`No se encontró ningún producto con el SKU: ${movData.sku}`);
    }

    let qtyChange = movData.quantity;
    if (movData.type === 'venta' || movData.type === 'ajuste_negativo') {
      qtyChange = -Math.abs(movData.quantity);
    } else {
      qtyChange = Math.abs(movData.quantity);
    }

    const newStock = Math.max(0, product.stock + qtyChange);

    // Actualizar stock del producto
    await updateProduct(product.id, { stock: newStock });

    const newMov: InventoryMovement = {
      ...movData,
      id: 'mov_' + Math.random().toString(36).substring(2, 9),
      productId: product.id,
      productName: product.name,
      variant: product.variant,
      user: user?.displayName || 'Administradora'
    };

    setMovements(prev => [newMov, ...prev]);
  };

  const createSale = async (saleData: Omit<Sale, 'id' | 'saleCode' | 'createdAt' | 'estimatedProfit'> & { estimatedProfit?: number }): Promise<Sale> => {
    const saleCode = generateSalesNoteCode();
    
    // Calcular utilidad estimada
    let estimatedProfit = 0;
    saleData.items.forEach(item => {
      const profitPerUnit = item.unitPrice - item.unitCost;
      estimatedProfit += (profitPerUnit * item.quantity) - (item.discount || 0);
    });
    estimatedProfit += (saleData.shippingCharged - saleData.shippingRealCost);

    const newSale: Sale = {
      ...saleData,
      id: 'sale_' + Math.random().toString(36).substring(2, 9),
      saleCode,
      estimatedProfit,
      createdAt: new Date().toISOString()
    };

    // Descontar inventario automáticamente si la venta está confirmada/pendiente
    for (const item of saleData.items) {
      const prod = products.find(p => p.sku.toUpperCase() === item.sku.toUpperCase());
      if (prod) {
        const newStock = Math.max(0, prod.stock - item.quantity);
        await updateProduct(prod.id, { stock: newStock });

        // Registrar movimiento de venta
        const mov: InventoryMovement = {
          id: 'mov_' + Math.random().toString(36).substring(2, 9),
          date: saleData.date,
          sku: prod.sku,
          productId: prod.id,
          productName: prod.name,
          variant: prod.variant,
          type: 'venta',
          quantity: item.quantity,
          reason: `Venta Nota ${saleCode}`,
          user: user?.displayName || 'Administradora'
        };
        setMovements(prev => [mov, ...prev]);
      }
    }

    setSales(prev => [newSale, ...prev]);
    return newSale;
  };

  const updateSaleStatus = async (saleId: string, status: Sale['status']) => {
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;

    // Si se cancela o devuelve, reponer stock automáticamente
    if ((status === 'cancelada' || status === 'devuelta') && sale.status !== 'cancelada' && sale.status !== 'devuelta') {
      for (const item of sale.items) {
        const prod = products.find(p => p.sku.toUpperCase() === item.sku.toUpperCase());
        if (prod) {
          const newStock = prod.stock + item.quantity;
          await updateProduct(prod.id, { stock: newStock });

          const mov: InventoryMovement = {
            id: 'mov_' + Math.random().toString(36).substring(2, 9),
            date: new Date().toISOString().split('T')[0],
            sku: prod.sku,
            productId: prod.id,
            productName: prod.name,
            variant: prod.variant,
            type: status === 'devuelta' ? 'devolucion' : 'ajuste_positivo',
            quantity: item.quantity,
            reason: `Reversión por ${status} en venta ${sale.saleCode}`,
            user: user?.displayName || 'Administradora'
          };
          setMovements(prev => [mov, ...prev]);
        }
      }
    }

    setSales(prev => prev.map(s => s.id === saleId ? { ...s, status } : s));
  };

  const deleteSale = async (saleId: string) => {
    const sale = sales.find(s => s.id === saleId);
    if (!sale) return;

    if (sale.status !== 'cancelada' && sale.status !== 'devuelta') {
      for (const item of sale.items) {
        const prod = products.find(p => p.sku.toUpperCase() === item.sku.toUpperCase());
        if (prod) {
          const newStock = prod.stock + item.quantity;
          await updateProduct(prod.id, { stock: newStock });

          const mov: InventoryMovement = {
            id: 'mov_' + Math.random().toString(36).substring(2, 9),
            date: new Date().toISOString().split('T')[0],
            sku: prod.sku,
            productId: prod.id,
            productName: prod.name,
            variant: prod.variant,
            type: 'ajuste_positivo',
            quantity: item.quantity,
            reason: `Eliminación de pedido ${sale.saleCode}`,
            user: user?.displayName || 'Administradora'
          };
          setMovements(prev => [mov, ...prev]);
        }
      }
    }

    setSales(prev => prev.filter(s => s.id !== saleId));
    if (selectedSaleForNote?.id === saleId) {
      setSelectedSaleForNote(null);
    }
  };

  const addExpense = async (expData: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExp: Expense = {
      ...expData,
      id: 'exp_' + Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString()
    };
    setExpenses(prev => [newExp, ...prev]);
  };

  const deleteExpense = async (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const clearMovements = async () => {
    setMovements([]);
  };

  const saveShippingZones = async (zones: ShippingZone[]) => {
    setShippingZones(zones);
  };

  const updateSettings = async (newSettings: Partial<BusinessSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const importBulkData = async (productosRaw: any[], movimientosRaw: any[], ventasRaw: any[]) => {
    // Procesar productos importados
    for (const row of productosRaw) {
      const sku = String(row.SKU || row.sku || '').trim().toUpperCase();
      if (!sku) continue;
      const name = String(row.Nombre_producto || row.nombre_producto || row.Nombre || 'Sin Nombre').trim();
      const variant = String(row.Variante || row.variante || 'Normal').trim();
      const category = String(row.Categoria || row.categoria || 'General').trim();
      const description = String(row.Descripcion || row.descripcion || '').trim();
      const unitCost = Number(row.Costo_unitario || row.costo_unitario || 0);
      const salePrice = Number(row.Precio_venta || row.precio_venta || 0);
      const stock = Number(row.Stock_inicial || row.stock_inicial || 0);
      const minStock = Number(row.Stock_minimo || row.stock_minimo || 5);
      const status = (String(row.Estado || row.estado || 'active').toLowerCase() === 'inactive') ? 'inactive' : 'active';

      const existing = products.find(p => p.sku.toUpperCase() === sku);
      if (existing) {
        await updateProduct(existing.id, {
          name,
          variant,
          category,
          description,
          unitCost,
          salePrice,
          minStock,
          status
        });
      } else {
        await addProduct({
          sku,
          name,
          variant,
          category,
          description,
          photoUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400',
          unitCost,
          salePrice,
          stock,
          minStock,
          status
        });
      }
    }

    // Procesar movimientos importados
    for (const movRow of movimientosRaw) {
      const sku = String(movRow.SKU || movRow.sku || '').trim().toUpperCase();
      if (!sku) continue;
      const type = (String(movRow.Tipo_movimiento || movRow.tipo_movimiento || 'entrada').toLowerCase()) as MovementType;
      const quantity = Number(movRow.Cantidad || movRow.cantidad || 0);
      const reason = String(movRow.Motivo || movRow.motivo || 'Importación Excel').trim();
      const observation = String(movRow.Observacion || movRow.observacion || '').trim();
      const date = String(movRow.Fecha || movRow.fecha || new Date().toISOString().split('T')[0]);

      try {
        await addMovement({ date, sku, type, quantity, reason, observation });
      } catch (e) {
        console.warn('Movimiento importado omitido:', e);
      }
    }

    // Procesar ventas importadas
    for (const vRow of ventasRaw) {
      const sku = String(vRow.SKU || vRow.sku || '').trim().toUpperCase();
      if (!sku) continue;
      const prod = products.find(p => p.sku.toUpperCase() === sku);
      const qty = Number(vRow.Cantidad || vRow.cantidad || 1);
      const unitPrice = Number(vRow.Precio_unitario || vRow.precio_unitario || (prod ? prod.salePrice : 10));
      const unitCost = Number(vRow.Costo_unitario_historico || vRow.costo_unitario_historico || (prod ? prod.unitCost : 5));
      const discount = Number(vRow.Descuento || vRow.descuento || 0);
      const shippingCharged = Number(vRow.Envio_cobrado || vRow.envio_cobrado || 0);
      const shippingRealCost = Number(vRow.Costo_real_envio || vRow.costo_real_envio || 0);
      const paymentMethod = (String(vRow.Metodo_pago || vRow.metodo_pago || 'transferencia')) as any;
      const status = (String(vRow.Estado_venta || vRow.estado_venta || 'entregada')) as any;
      const date = String(vRow.Fecha || vRow.fecha || new Date().toISOString().split('T')[0]);

      try {
        await createSale({
          date,
          customerName: 'Cliente Importado Excel',
          customerPhone: '+593999999999',
          shippingAddress: 'Dirección Importada',
          city: 'Quito',
          stateOrProvince: 'Pichincha',
          items: [{
            productId: prod ? prod.id : 'p_imp',
            sku,
            productName: prod ? prod.name : sku,
            variant: prod ? prod.variant : 'Normal',
            quantity: qty,
            unitPrice,
            unitCost,
            discount
          }],
          subtotal: unitPrice * qty,
          discountTotal: discount,
          shippingCharged,
          shippingRealCost,
          shippingModality: 'manual',
          paymentMethod,
          status,
          notes: 'Importado desde Excel'
        });
      } catch (err) {
        console.warn('Venta importada omitida:', err);
      }
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      isDemoUser,
      loginWithGoogle,
      loginAsDemo,
      logout,
      activeTab,
      setActiveTab,
      products,
      movements,
      sales,
      expenses,
      shippingZones,
      settings,
      addProduct,
      updateProduct,
      deleteProduct,
      addMovement,
      createSale,
      updateSaleStatus,
      deleteSale,
      addExpense,
      deleteExpense,
      saveShippingZones,
      updateSettings,
      importBulkData,
      clearMovements,
      isImportModalOpen,
      setIsImportModalOpen,
      isNewSaleModalOpen,
      setIsNewSaleModalOpen,
      selectedSaleForNote,
      setSelectedSaleForNote
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
