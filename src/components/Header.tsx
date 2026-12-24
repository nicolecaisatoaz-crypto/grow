import React from 'react';
import { useApp } from '../context/AppContext';
import { Menu, PlusCircle, FileSpreadsheet, DollarSign, Bell, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  setMobileOpen: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ setMobileOpen }) => {
  const { activeTab, setIsNewSaleModalOpen, setIsImportModalOpen, products, sales } = useApp();

  const tabTitles: Record<string, { title: string; subtitle: string }> = {
    dashboard: { title: 'Panel General', subtitle: 'Resumen financiero, ingresos y analítica comercial' },
    products: { title: 'Catálogo de Productos', subtitle: 'Gestión centralizada de SKU, variantes, costos y precios' },
    inventory: { title: 'Control de Inventario', subtitle: 'Existencias, stock mínimo, alertas y movimientos' },
    sales: { title: 'Registro de Ventas', subtitle: 'Pedidos, clientes, métodos de pago y modalidades de envío' },
    notes: { title: 'Notas de Venta', subtitle: 'Comprobantes profesionales, PDF, PNG y envío por WhatsApp' },
    shipping: { title: 'Gestión de Envíos', subtitle: 'Tarifas por zonas, costos reales de transportistas y cobros' },
    expenses: { title: 'Control de Gastos', subtitle: 'Registro de egresos operativos y cálculo de utilidad neta' },
    reports: { title: 'Reportes Financieros', subtitle: 'Informes detallados de rentabilidad y exportación' },
    settings: { title: 'Configuración', subtitle: 'Datos del negocio, moneda y preferencias de seguridad' },
  };

  const currentInfo = tabTitles[activeTab] || { title: 'OLIVA', subtitle: 'Gestión Comercial' };

  // Alertas de stock bajo
  const lowStockCount = products.filter(p => p.status === 'active' && p.stock <= p.minStock).length;

  return (
    <header className="sticky top-0 z-30 bg-[#F5F3EB]/90 backdrop-blur-md border-b border-[#DCE5D8] px-4 lg:px-8 py-4 flex items-center justify-between shadow-xs">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 text-[#173F35] hover:bg-[#DCE5D8]/50 rounded-xl transition"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-[#173F35] tracking-tight">{currentInfo.title}</h2>
          <p className="text-xs text-[#737A45] font-medium hidden sm:block">{currentInfo.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Currency badge */}
        <div className="hidden md:flex items-center gap-1.5 bg-[#DCE5D8]/60 text-[#173F35] px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#cbd8c6]">
          <DollarSign className="w-3.5 h-3.5 text-[#737A45]" />
          <span>USD ($)</span>
        </div>

        {/* Low Stock Indicator badge */}
        {lowStockCount > 0 && (
          <div className="flex items-center gap-1.5 bg-amber-100 text-amber-800 px-3 py-1.5 rounded-xl text-xs font-semibold border border-amber-200">
            <Bell className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span className="hidden sm:inline">Stock bajo:</span>
            <span className="bg-amber-600 text-white rounded-full px-1.5 py-0.2 text-[10px]">{lowStockCount}</span>
          </div>
        )}

        {/* Action Buttons */}
        <button
          onClick={() => setIsImportModalOpen(true)}
          className="hidden sm:flex items-center gap-1.5 bg-white hover:bg-[#DCE5D8]/30 text-[#173F35] border border-[#DCE5D8] px-3.5 py-2 rounded-xl text-xs font-semibold transition shadow-xs"
        >
          <FileSpreadsheet className="w-4 h-4 text-[#737A45]" />
          <span>Importar Excel</span>
        </button>

        <button
          onClick={() => setIsNewSaleModalOpen(true)}
          className="flex items-center gap-1.5 bg-[#173F35] hover:bg-[#112d26] text-white px-4 py-2 rounded-xl text-xs font-semibold transition shadow-md"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Nueva Venta</span>
        </button>
      </div>
    </header>
  );
};
