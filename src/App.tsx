/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardModule } from './components/modules/DashboardModule';
import { ProductsModule } from './components/modules/ProductsModule';
import { InventoryModule } from './components/modules/InventoryModule';
import { SalesModule } from './components/modules/SalesModule';
import { SalesNotesModule } from './components/modules/SalesNotesModule';
import { ShippingModule } from './components/modules/ShippingModule';
import { ExpensesModule } from './components/modules/ExpensesModule';
import { ReportsModule } from './components/modules/ReportsModule';
import { SettingsModule } from './components/modules/SettingsModule';
import { ExcelImportModal } from './components/modules/ExcelImportModal';
import { NewSaleModal } from './components/modals/NewSaleModal';
import { SalesNoteModal } from './components/modals/SalesNoteModal';
import { Leaf, ShieldCheck, ArrowRight, Lock } from 'lucide-react';

const MainContent: React.FC = () => {
  const { user, loginWithGoogle, loginAsDemo, activeTab } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F5F3EB] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-xl border border-[#DCE5D8] text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#173F35] text-white flex items-center justify-center mx-auto shadow-lg">
            <Leaf className="w-9 h-9" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-wider text-[#173F35]">OLIVA</h1>
            <p className="text-xs text-[#737A45] font-semibold mt-1">Gestión Comercial, Inventario y Analítica</p>
          </div>

          <p className="text-xs text-gray-600 leading-relaxed">
            Plataforma de uso exclusivo para la administración comercial. Inicie sesión de forma segura para acceder al inventario centralizado y notas de venta.
          </p>

          <div className="space-y-3 pt-2">
            <button
              onClick={loginWithGoogle}
              className="w-full flex items-center justify-center gap-3 bg-[#173F35] hover:bg-[#112d26] text-white py-3 px-4 rounded-xl text-xs font-semibold transition shadow-md"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Acceder con Google</span>
            </button>

            <button
              onClick={loginAsDemo}
              className="w-full flex items-center justify-center gap-2 bg-[#F5F3EB] hover:bg-[#DCE5D8] text-[#173F35] py-2.5 px-4 rounded-xl text-xs font-semibold transition border border-[#DCE5D8]"
            >
              <Lock className="w-3.5 h-3.5 text-[#737A45]" />
              <span>Modo Demostración Administradora</span>
            </button>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <span className="text-[10px] text-gray-400 font-mono">OLIVA Commercial Engine • Moneda USD ($)</span>
          </div>
        </div>
      </div>
    );
  }

  const renderModule = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardModule />;
      case 'products': return <ProductsModule />;
      case 'inventory': return <InventoryModule />;
      case 'sales': return <SalesModule />;
      case 'notes': return <SalesNotesModule />;
      case 'shipping': return <ShippingModule />;
      case 'expenses': return <ExpensesModule />;
      case 'reports': return <ReportsModule />;
      case 'settings': return <SettingsModule />;
      default: return <DashboardModule />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3EB] flex font-sans text-gray-800">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        <Header setMobileOpen={setMobileOpen} />
        
        <main className="flex-1 p-4 lg:p-8 max-w-7xl w-full mx-auto">
          {renderModule()}
        </main>
      </div>

      <ExcelImportModal />
      <NewSaleModal />
      <SalesNoteModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
