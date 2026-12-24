import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, 
  Package, 
  Boxes, 
  ShoppingCart, 
  Receipt, 
  Truck, 
  Wallet, 
  BarChart3, 
  Settings, 
  FileSpreadsheet,
  PlusCircle,
  LogOut,
  Leaf
} from 'lucide-react';

export const Sidebar: React.FC<{ mobileOpen: boolean; setMobileOpen: (open: boolean) => void }> = ({ mobileOpen, setMobileOpen }) => {
  const { activeTab, setActiveTab, setIsImportModalOpen, setIsNewSaleModalOpen, logout, user, settings } = useApp();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Productos', icon: Package },
    { id: 'inventory', label: 'Inventario', icon: Boxes },
    { id: 'sales', label: 'Ventas', icon: ShoppingCart },
    { id: 'notes', label: 'Notas de Venta', icon: Receipt },
    { id: 'shipping', label: 'Envíos', icon: Truck },
    { id: 'expenses', label: 'Gastos', icon: Wallet },
    { id: 'reports', label: 'Reportes', icon: BarChart3 },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`
        fixed top-0 left-0 z-50 h-full w-72 bg-[#173F35] text-[#F5F3EB] flex flex-col shadow-xl transition-transform duration-300 ease-in-out
        lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="p-6 border-b border-[#23584a] flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-[#737A45] flex items-center justify-center text-white shadow-md overflow-hidden shrink-0">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt={settings.businessName} className="w-full h-full object-cover" />
              ) : (
                <Leaf className="w-6 h-6" />
              )}
            </div>
            <div className="overflow-hidden">
              <h1 className="text-base font-bold tracking-wider text-white truncate">{settings.businessName}</h1>
              <p className="text-[10px] text-[#DCE5D8]">Gestión Comercial</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-4 py-4 space-y-2 border-b border-[#23584a]">
          <button
            onClick={() => { setIsNewSaleModalOpen(true); setMobileOpen(false); }}
            className="w-full flex items-center justify-center gap-2 bg-[#737A45] hover:bg-[#626839] text-white py-2.5 px-4 rounded-xl font-medium text-sm transition shadow-md"
          >
            <PlusCircle className="w-4 h-4" />
            Nueva Venta
          </button>

          <button
            onClick={() => { setIsImportModalOpen(true); setMobileOpen(false); }}
            className="w-full flex items-center justify-center gap-2 bg-[#23584a] hover:bg-[#2d6f5e] text-[#DCE5D8] hover:text-white py-2 px-4 rounded-xl font-medium text-xs transition border border-[#3b7a69]"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Importar Excel
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all
                  ${isActive 
                    ? 'bg-[#737A45] text-white shadow-md font-semibold' 
                    : 'text-[#DCE5D8] hover:bg-[#23584a] hover:text-white'
                  }
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-[#DCE5D8]'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="p-4 border-t border-[#23584a] bg-[#12332a]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-[#737A45] text-white flex items-center justify-center font-bold text-sm shrink-0">
                {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-white truncate">{user?.displayName || 'Administradora'}</p>
                <p className="text-[10px] text-[#DCE5D8] truncate">{user?.email || 'admin@oliva.com'}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Cerrar sesión"
              className="p-2 text-[#DCE5D8] hover:text-white hover:bg-[#23584a] rounded-lg transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
