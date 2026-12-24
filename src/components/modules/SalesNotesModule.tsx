import React from 'react';
import { useApp } from '../../context/AppContext';
import { Receipt } from 'lucide-react';

export const SalesNotesModule: React.FC = () => {
  const { sales, setSelectedSaleForNote } = useApp();

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#173F35]">Comprobantes y Notas de Venta</h3>
          <p className="text-xs text-gray-500">Historial de notas de venta con identidad OLIVA y opciones de impresión, PDF, PNG y WhatsApp.</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#DCE5D8]/50 text-[#173F35] flex items-center justify-center">
          <Receipt className="w-6 h-6 text-[#173F35]" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#DCE5D8] overflow-hidden shadow-xs">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h4 className="text-base font-bold text-[#173F35]">Listado de Notas de Venta</h4>
          <span className="text-xs text-gray-500">{sales.length} notas registradas</span>
        </div>

        <div className="divide-y divide-gray-100">
          {sales.map(sale => {
            const totalRev = sale.subtotal - sale.discountTotal + sale.shippingCharged;
            return (
              <div key={sale.id} className="p-4 flex items-center justify-between hover:bg-[#F5F3EB]/40 transition">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#173F35] text-white flex items-center justify-center font-mono font-bold text-xs">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#173F35]">{sale.saleCode}</span>
                      <span className="text-xs text-gray-400">• {sale.date}</span>
                    </div>
                    <p className="text-xs font-semibold text-gray-800">{sale.customerName} ({sale.customerPhone})</p>
                    <p className="text-[11px] text-gray-500">{sale.city} • {sale.items.length} productos</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#173F35]">
                    ${totalRev.toFixed(2)}
                  </span>
                  <button
                    onClick={() => setSelectedSaleForNote(sale)}
                    className="bg-[#173F35] hover:bg-[#112d26] text-white px-4 py-2 rounded-xl text-xs font-semibold transition shadow-sm"
                  >
                    Ver Nota de Venta
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
