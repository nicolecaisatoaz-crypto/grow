import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sale, SaleStatus } from '../../types';
import { 
  ShoppingCart, 
  Receipt, 
  Search,
  Trash2,
  AlertTriangle,
  X
} from 'lucide-react';

export const SalesModule: React.FC = () => {
  const { sales, updateSaleStatus, deleteSale, setIsNewSaleModalOpen, setSelectedSaleForNote } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [saleToDelete, setSaleToDelete] = useState<Sale | null>(null);

  const filteredSales = sales.filter(s => {
    const matchesSearch = s.saleCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.customerPhone.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleConfirmDelete = async () => {
    if (!saleToDelete) return;
    await deleteSale(saleToDelete.id);
    setSaleToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por código NV, cliente o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
          >
            <option value="all">Todos los estados de venta</option>
            <option value="pendiente">Pendiente</option>
            <option value="confirmada">Confirmada</option>
            <option value="enviada">Enviada</option>
            <option value="entregada">Entregada</option>
            <option value="cancelada">Cancelada</option>
            <option value="devuelta">Devuelta</option>
          </select>
        </div>

        <button
          onClick={() => setIsNewSaleModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-[#173F35] hover:bg-[#112d26] text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition shadow-md"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Registrar Venta</span>
        </button>
      </div>

      {/* Sales Table */}
      <div className="bg-white rounded-2xl border border-[#DCE5D8] overflow-hidden shadow-xs">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h4 className="text-base font-bold text-[#173F35]">Historial de Pedidos y Ventas</h4>
          <span className="text-xs text-gray-500">{filteredSales.length} registros</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F3EB] text-[#173F35] border-b border-[#DCE5D8]">
                <th className="p-3.5 font-semibold">Código NV</th>
                <th className="p-3.5 font-semibold">Fecha</th>
                <th className="p-3.5 font-semibold">Cliente / Teléfono</th>
                <th className="p-3.5 font-semibold">Destino</th>
                <th className="p-3.5 font-semibold">Productos</th>
                <th className="p-3.5 font-semibold">Total Total</th>
                <th className="p-3.5 font-semibold">Utilidad</th>
                <th className="p-3.5 font-semibold">Estado</th>
                <th className="p-3.5 font-semibold text-right">Nota / Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSales.map(sale => {
                const totalRev = sale.subtotal - sale.discountTotal + sale.shippingCharged;
                return (
                  <tr key={sale.id} className="hover:bg-[#F5F3EB]/30 transition">
                    <td className="p-3.5 font-mono font-bold text-[#173F35]">{sale.saleCode}</td>
                    <td className="p-3.5 text-gray-600">{sale.date}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-gray-800">{sale.customerName}</div>
                      <div className="text-[10px] text-gray-500">{sale.customerPhone}</div>
                    </td>
                    <td className="p-3.5 text-gray-600">{sale.city}, {sale.stateOrProvince}</td>
                    <td className="p-3.5 text-gray-600">
                      {sale.items.map(i => `${i.quantity}x ${i.sku}`).join(', ')}
                    </td>
                    <td className="p-3.5 font-bold text-[#173F35]">${totalRev.toFixed(2)}</td>
                    <td className="p-3.5 font-semibold text-[#737A45]">+${sale.estimatedProfit.toFixed(2)}</td>
                    <td className="p-3.5">
                      <select
                        value={sale.status}
                        onChange={(e) => updateSaleStatus(sale.id, e.target.value as SaleStatus)}
                        className="bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-[11px] font-semibold text-gray-700 focus:outline-none"
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="confirmada">Confirmada</option>
                        <option value="enviada">Enviada</option>
                        <option value="entregada">Entregada</option>
                        <option value="cancelada">Cancelada</option>
                        <option value="devuelta">Devuelta</option>
                      </select>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedSaleForNote(sale)}
                          className="flex items-center gap-1 bg-[#173F35] text-white px-3 py-1.5 rounded-lg text-[11px] font-semibold hover:bg-[#112d26] transition shadow-xs"
                          title="Ver Nota de Venta"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Ver Nota</span>
                        </button>
                        <button
                          onClick={() => setSaleToDelete(sale)}
                          className="p-1.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition border border-red-100"
                          title="Eliminar pedido"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {saleToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#173F35]">Confirmar Eliminación</h3>
              </div>
              <button onClick={() => setSaleToDelete(null)} className="p-2 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              ¿Está segura de que desea eliminar el pedido <span className="font-bold text-[#173F35]">{saleToDelete.saleCode}</span> de <span className="font-semibold">{saleToDelete.customerName}</span>?
            </p>

            <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-[11px] text-amber-800">
              ⚠️ El stock de los productos asociados será restaurado automáticamente al inventario central.
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setSaleToDelete(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold transition shadow-md"
              >
                Sí, Eliminar Pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
