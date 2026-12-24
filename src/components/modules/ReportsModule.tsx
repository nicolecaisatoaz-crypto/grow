import React from 'react';
import { useApp } from '../../context/AppContext';
import * as XLSX from 'xlsx';
import { BarChart3, FileSpreadsheet, Download, FileText, Award, DollarSign } from 'lucide-react';

export const ReportsModule: React.FC = () => {
  const { products, sales, expenses, movements } = useApp();

  // Exportar Inventario Excel
  const exportInventoryExcel = () => {
    const data = products.map(p => ({
      SKU: p.sku,
      Nombre: p.name,
      Variante: p.variant,
      Categoria: p.category,
      Costo_Unitario: p.unitCost,
      Precio_Venta: p.salePrice,
      Stock_Actual: p.stock,
      Stock_Minimo: p.minStock,
      Valor_Costo_Total: p.stock * p.unitCost,
      Estado: p.status
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventario_OLIVA");
    XLSX.writeFile(wb, "Reporte_Inventario_OLIVA.xlsx");
  };

  // Exportar Ventas Excel
  const exportSalesExcel = () => {
    const data = sales.map(s => ({
      Codigo_NV: s.saleCode,
      Fecha: s.date,
      Cliente: s.customerName,
      Telefono: s.customerPhone,
      Ciudad: s.city,
      Subtotal: s.subtotal,
      Descuento: s.discountTotal,
      Envio_Cobrado: s.shippingCharged,
      Total_Pagado: s.subtotal - s.discountTotal + s.shippingCharged,
      Utilidad_Estimada: s.estimatedProfit,
      Metodo_Pago: s.paymentMethod,
      Estado: s.status
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Ventas_OLIVA");
    XLSX.writeFile(wb, "Reporte_Ventas_OLIVA.xlsx");
  };

  // Exportar Gastos Excel
  const exportExpensesExcel = () => {
    const data = expenses.map(e => ({
      Fecha: e.date,
      Categoria: e.category,
      Descripcion: e.description,
      Monto: e.amount,
      Observaciones: e.observations || ''
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Gastos_OLIVA");
    XLSX.writeFile(wb, "Reporte_Gastos_OLIVA.xlsx");
  };

  const totalRevenue = sales.filter(s => s.status !== 'cancelada').reduce((sum, s) => sum + (s.subtotal - s.discountTotal + s.shippingCharged), 0);
  const totalGrossProfit = sales.filter(s => s.status !== 'cancelada').reduce((sum, s) => sum + s.estimatedProfit, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalNetProfit = totalGrossProfit - totalExpenses;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#173F35]">Reportes y Analítica Financiera</h3>
          <p className="text-xs text-gray-500">Exporte informes consolidados en formato Excel para auditoría o contabilidad.</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#DCE5D8]/50 text-[#173F35] flex items-center justify-center">
          <BarChart3 className="w-6 h-6 text-[#173F35]" />
        </div>
      </div>

      {/* Financial Summary Box */}
      <div className="bg-[#173F35] text-white p-6 rounded-2xl shadow-lg space-y-4">
        <h4 className="text-base font-bold tracking-wider">Resumen Financiero Consolidado OLIVA</h4>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
          <div className="bg-[#23584a] p-4 rounded-xl">
            <p className="text-xs text-[#DCE5D8]">Ingresos Totales</p>
            <p className="text-2xl font-bold mt-1">${totalRevenue.toFixed(2)}</p>
          </div>
          <div className="bg-[#23584a] p-4 rounded-xl">
            <p className="text-xs text-[#DCE5D8]">Utilidad Bruta</p>
            <p className="text-2xl font-bold mt-1">${totalGrossProfit.toFixed(2)}</p>
          </div>
          <div className="bg-[#23584a] p-4 rounded-xl">
            <p className="text-xs text-[#DCE5D8]">Egresos / Gastos</p>
            <p className="text-2xl font-bold text-red-300 mt-1">${totalExpenses.toFixed(2)}</p>
          </div>
          <div className="bg-[#23584a] p-4 rounded-xl">
            <p className="text-xs text-[#DCE5D8]">Utilidad Neta</p>
            <p className="text-2xl font-bold text-emerald-300 mt-1">${totalNetProfit.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Export Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Inventory Report Card */}
        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] flex flex-col justify-between shadow-xs">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#DCE5D8]/50 text-[#173F35] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-[#173F35]" />
            </div>
            <h4 className="text-base font-bold text-[#173F35]">Reporte de Inventario</h4>
            <p className="text-xs text-gray-500">Incluye SKU, nombres, variantes, costos unitarios, precios de venta y valoración total a costo.</p>
          </div>
          <button
            onClick={exportInventoryExcel}
            className="mt-6 w-full bg-[#173F35] hover:bg-[#112d26] text-white py-2.5 px-4 rounded-xl text-xs font-semibold transition shadow-md flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Inventario Excel</span>
          </button>
        </div>

        {/* Sales Report Card */}
        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] flex flex-col justify-between shadow-xs">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#DCE5D8]/50 text-[#737A45] flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5 text-[#737A45]" />
            </div>
            <h4 className="text-base font-bold text-[#173F35]">Historial de Ventas</h4>
            <p className="text-xs text-gray-500">Detalle completo de pedidos, códigos NV, montos cobrados, métodos de pago y rentabilidad estimada.</p>
          </div>
          <button
            onClick={exportSalesExcel}
            className="mt-6 w-full bg-[#737A45] hover:bg-[#626839] text-white py-2.5 px-4 rounded-xl text-xs font-semibold transition shadow-md flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Ventas Excel</span>
          </button>
        </div>

        {/* Expenses Report Card */}
        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] flex flex-col justify-between shadow-xs">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-[#173F35]">Reporte de Gastos</h4>
            <p className="text-xs text-gray-500">Relación de egresos operativos ordenados por categoría y fecha para análisis de costos.</p>
          </div>
          <button
            onClick={exportExpensesExcel}
            className="mt-6 w-full bg-gray-800 hover:bg-gray-900 text-white py-2.5 px-4 rounded-xl text-xs font-semibold transition shadow-md flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Gastos Excel</span>
          </button>
        </div>
      </div>
    </div>
  );
};
