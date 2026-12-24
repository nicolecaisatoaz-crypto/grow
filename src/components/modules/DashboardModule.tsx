import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  DollarSign, 
  TrendingUp, 
  ShoppingBag, 
  Boxes, 
  AlertTriangle, 
  ArrowUpRight, 
  Calendar,
  Award,
  Wallet
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export const DashboardModule: React.FC = () => {
  const { sales, products, expenses, movements, setIsNewSaleModalOpen } = useApp();
  const [periodFilter, setPeriodFilter] = useState<'30days' | '7days' | 'all' | 'today'>('30days');

  // Filtrar ventas por período
  const now = new Date();
  const filteredSales = sales.filter(sale => {
    if (sale.status === 'cancelada') return false;
    const saleDate = new Date(sale.date);
    if (periodFilter === 'today') {
      return sale.date === now.toISOString().split('T')[0];
    }
    if (periodFilter === '7days') {
      const diffDays = (now.getTime() - saleDate.getTime()) / (1000 * 3600 * 24);
      return diffDays <= 7;
    }
    if (periodFilter === '30days') {
      const diffDays = (now.getTime() - saleDate.getTime()) / (1000 * 3600 * 24);
      return diffDays <= 30;
    }
    return true; // 'all'
  });

  // Calcular métricas
  const totalRevenue = filteredSales.reduce((sum, s) => sum + (s.subtotal - s.discountTotal + s.shippingCharged), 0);
  const totalUnitsSold = filteredSales.reduce((sum, s) => sum + s.items.reduce((acc, i) => acc + i.quantity, 0), 0);
  const totalOrders = filteredSales.length;
  const averageTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const estimatedGrossProfit = filteredSales.reduce((sum, s) => sum + s.estimatedProfit, 0);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const estimatedNetProfit = estimatedGrossProfit - totalExpenses;

  // Valor del inventario a costo y potencial de venta
  const inventoryValueCost = products.reduce((sum, p) => sum + (p.stock * p.unitCost), 0);
  const inventoryValuePotential = products.reduce((sum, p) => sum + (p.stock * p.salePrice), 0);
  const activeProductsCount = products.filter(p => p.status === 'active').length;

  // Alertas de stock
  const lowStockProducts = products.filter(p => p.status === 'active' && p.stock <= p.minStock);

  // Datos para gráfico de ventas por día
  const salesByDateMap = new Map<string, number>();
  filteredSales.forEach(s => {
    const d = s.date;
    const rev = s.subtotal - s.discountTotal + s.shippingCharged;
    salesByDateMap.set(d, (salesByDateMap.get(d) || 0) + rev);
  });
  const salesChartData = Array.from(salesByDateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, revenue]) => ({ date, ingresos: revenue }));

  // Productos más vendidos
  const productSalesMap = new Map<string, { name: string; qty: number; revenue: number }>();
  filteredSales.forEach(s => {
    s.items.forEach(item => {
      const current = productSalesMap.get(item.sku) || { name: item.productName, qty: 0, revenue: 0 };
      productSalesMap.set(item.sku, {
        name: item.productName,
        qty: current.qty + item.quantity,
        revenue: current.revenue + (item.quantity * item.unitPrice)
      });
    });
  });
  const topProductsData = Array.from(productSalesMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const COLORS = ['#173F35', '#737A45', '#3b7a69', '#929a5c', '#12332a'];

  return (
    <div className="space-y-6">
      {/* Top Banner / Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#DCE5D8] shadow-xs">
        <div>
          <h3 className="text-lg font-bold text-[#173F35]">Métricas Comerciales</h3>
          <p className="text-xs text-gray-500">Resumen en tiempo real del rendimiento de OLIVA</p>
        </div>
        <div className="flex items-center gap-2 bg-[#F5F3EB] p-1.5 rounded-xl border border-[#DCE5D8]">
          <Calendar className="w-4 h-4 text-[#737A45] ml-2" />
          <button
            onClick={() => setPeriodFilter('today')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${periodFilter === 'today' ? 'bg-[#173F35] text-white shadow-xs' : 'text-gray-600 hover:text-[#173F35]'}`}
          >
            Hoy
          </button>
          <button
            onClick={() => setPeriodFilter('7days')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${periodFilter === '7days' ? 'bg-[#173F35] text-white shadow-xs' : 'text-gray-600 hover:text-[#173F35]'}`}
          >
            7 Días
          </button>
          <button
            onClick={() => setPeriodFilter('30days')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${periodFilter === '30days' ? 'bg-[#173F35] text-white shadow-xs' : 'text-gray-600 hover:text-[#173F35]'}`}
          >
            30 Días
          </button>
          <button
            onClick={() => setPeriodFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${periodFilter === 'all' ? 'bg-[#173F35] text-white shadow-xs' : 'text-gray-600 hover:text-[#173F35]'}`}
          >
            Todo
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Ingresos Totales</p>
            <h4 className="text-2xl font-bold text-[#173F35] mt-1">${totalRevenue.toFixed(2)}</h4>
            <span className="text-[11px] text-[#737A45] font-medium flex items-center gap-1 mt-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> {totalOrders} pedidos registrados
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#DCE5D8]/50 text-[#173F35] flex items-center justify-center">
            <DollarSign className="w-6 h-6 text-[#173F35]" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Utilidad Bruta</p>
            <h4 className="text-2xl font-bold text-[#173F35] mt-1">${estimatedGrossProfit.toFixed(2)}</h4>
            <span className="text-[11px] text-[#737A45] font-medium flex items-center gap-1 mt-1">
              Margen comercial estimado
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#DCE5D8]/50 text-[#737A45] flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-[#737A45]" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Utilidad Neta</p>
            <h4 className={`text-2xl font-bold mt-1 ${estimatedNetProfit >= 0 ? 'text-[#173F35]' : 'text-red-600'}`}>
              ${estimatedNetProfit.toFixed(2)}
            </h4>
            <span className="text-[11px] text-gray-500 font-medium flex items-center gap-1 mt-1">
              Descontando ${totalExpenses.toFixed(2)} en gastos
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#DCE5D8]/50 text-[#173F35] flex items-center justify-center">
            <Wallet className="w-6 h-6 text-[#173F35]" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Ticket Promedio</p>
            <h4 className="text-2xl font-bold text-[#173F35] mt-1">${averageTicket.toFixed(2)}</h4>
            <span className="text-[11px] text-[#737A45] font-medium flex items-center gap-1 mt-1">
              {totalUnitsSold} unidades vendidas
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#DCE5D8]/50 text-[#173F35] flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-[#173F35]" />
          </div>
        </div>
      </div>

      {/* Secondary Metrics: Inventory Valuation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500">Valor de Inventario (Costo)</p>
            <h5 className="text-xl font-bold text-[#173F35] mt-1">${inventoryValueCost.toFixed(2)}</h5>
          </div>
          <Boxes className="w-8 h-8 text-[#737A45]" />
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500">Valor Potencial de Venta</p>
            <h5 className="text-xl font-bold text-[#173F35] mt-1">${inventoryValuePotential.toFixed(2)}</h5>
          </div>
          <TrendingUp className="w-8 h-8 text-[#173F35]" />
        </div>
        <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500">Productos Activos</p>
            <h5 className="text-xl font-bold text-[#173F35] mt-1">{activeProductsCount} SKUs</h5>
          </div>
          <Award className="w-8 h-8 text-[#737A45]" />
        </div>
      </div>

      {/* Stock Alerts & Quick Notices */}
      {lowStockProducts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-amber-900">Alerta de stock mínimo alcanzado</h4>
            <p className="text-xs text-amber-700 mt-0.5">
              Hay {lowStockProducts.length} productos con existencias iguales o inferiores al stock mínimo recomendado: {' '}
              <span className="font-semibold">{lowStockProducts.map(p => `${p.sku} (${p.stock} un.)`).join(', ')}</span>
            </p>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Evolution Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-[#DCE5D8] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-base font-bold text-[#173F35]">Evolución de Ingresos</h4>
            <span className="text-xs text-gray-500">USD ($) por día</span>
          </div>
          <div className="h-72 w-full">
            {salesChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#173F35" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#173F35" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" stroke="#888" fontSize={11} />
                  <YAxis stroke="#888" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#173F35', color: '#fff', borderRadius: '12px', border: 'none' }}
                    formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Ingresos']}
                  />
                  <Area type="monotone" dataKey="ingresos" stroke="#173F35" strokeWidth={3} fillOpacity={1} fill="url(#colorIngresos)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                No hay suficientes ventas registradas para este período.
              </div>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="text-base font-bold text-[#173F35] mb-4">Productos Más Vendidos</h4>
            <div className="space-y-4">
              {topProductsData.length > 0 ? (
                topProductsData.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#DCE5D8] text-[#173F35] flex items-center justify-center font-bold text-xs">
                        #{idx + 1}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-800 line-clamp-1">{item.name}</p>
                        <p className="text-[11px] text-gray-500">{item.qty} unidades vendidas</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#173F35]">${item.revenue.toFixed(2)}</span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 text-center py-10">Sin datos de ventas aún.</p>
              )}
            </div>
          </div>

          <button
            onClick={() => setIsNewSaleModalOpen(true)}
            className="w-full mt-6 bg-[#DCE5D8]/50 hover:bg-[#DCE5D8] text-[#173F35] py-2.5 px-4 rounded-xl text-xs font-semibold transition text-center"
          >
            Registrar Nueva Venta
          </button>
        </div>
      </div>
    </div>
  );
};
