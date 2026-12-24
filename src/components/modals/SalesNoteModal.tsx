import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  exportSalesNotePDF, 
  exportSalesNotePNG, 
  printSalesNoteElement, 
  shareOnWhatsApp 
} from '../../services/pdfService';
import { 
  Download, 
  Printer, 
  Share2, 
  X, 
  Leaf 
} from 'lucide-react';

export const SalesNoteModal: React.FC = () => {
  const { selectedSaleForNote, setSelectedSaleForNote, settings } = useApp();

  if (!selectedSaleForNote) return null;

  const sale = selectedSaleForNote;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Modal Top Actions & Close */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#173F35] text-white flex items-center justify-center">
              <Leaf className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#173F35]">Comprobante Comercial OLIVA</h3>
          </div>
          <button
            onClick={() => setSelectedSaleForNote(null)}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-xl bg-gray-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Buttons Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 bg-[#F5F3EB] p-3 rounded-2xl border border-[#DCE5D8]">
          <button
            onClick={() => exportSalesNotePDF('printable-sales-note-modal', sale.saleCode)}
            className="flex items-center gap-1.5 bg-[#173F35] hover:bg-[#112d26] text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>

          <button
            onClick={() => exportSalesNotePNG('printable-sales-note-modal', sale.saleCode)}
            className="flex items-center gap-1.5 bg-[#737A45] hover:bg-[#626839] text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>

          <button
            onClick={() => printSalesNoteElement('printable-sales-note-modal')}
            className="flex items-center gap-1.5 bg-white hover:bg-gray-50 text-[#173F35] border border-[#DCE5D8] px-3.5 py-2 rounded-xl text-xs font-semibold transition"
          >
            <Printer className="w-3.5 h-3.5 text-[#737A45]" />
            <span>Imprimir</span>
          </button>

          <button
            onClick={() => shareOnWhatsApp(sale, settings)}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition shadow-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>
        </div>

        {/* Printable Sales Note Container */}
        <div className="max-h-[60vh] overflow-y-auto px-2">
          <div 
            id="printable-sales-note-modal"
            className="bg-white p-6 rounded-2xl border-2 border-[#173F35] space-y-5 text-[#173F35]"
            style={{ fontFamily: 'system-ui, sans-serif' }}
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b-2 border-[#173F35] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#173F35] text-white flex items-center justify-center shadow-md overflow-hidden shrink-0">
                  {settings.logoUrl ? (
                    <img src={settings.logoUrl} alt={settings.businessName} className="w-full h-full object-cover" />
                  ) : (
                    <Leaf className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-wider text-[#173F35]">{settings.businessName}</h2>
                  <p className="text-[11px] text-[#737A45] font-semibold">{settings.taxId}</p>
                  <p className="text-[10px] text-gray-500">{settings.address}</p>
                  <p className="text-[10px] text-gray-500">{settings.phone}</p>
                </div>
              </div>

              <div className="text-right">
                <span className="inline-block bg-[#173F35] text-white text-xs font-mono font-bold px-3 py-1 rounded-xl shadow-xs">
                  {sale.saleCode}
                </span>
                <p className="text-xs font-semibold text-gray-700 mt-1.5">Fecha: {sale.date}</p>
                <p className="text-[10px] text-[#737A45] font-semibold capitalize">Pago: {sale.paymentMethod.replace('_', ' ')}</p>
              </div>
            </div>

            {/* Customer & Shipping Info */}
            <div className="grid grid-cols-2 gap-3 bg-[#F5F3EB] p-3 rounded-xl border border-[#DCE5D8] text-xs">
              <div>
                <p className="text-[#737A45] font-bold uppercase text-[10px]">Cliente:</p>
                <p className="font-bold text-[#173F35] text-xs mt-0.5">{sale.customerName}</p>
                <p className="text-gray-600 mt-0.5">Tel: {sale.customerPhone}</p>
              </div>
              <div>
                <p className="text-[#737A45] font-bold uppercase text-[10px]">Dirección de Envío:</p>
                <p className="font-medium text-gray-800 mt-0.5">{sale.shippingAddress}</p>
                <p className="text-gray-600 mt-0.5">{sale.city}, {sale.stateOrProvince}</p>
                {sale.deliveryReference && (
                  <p className="text-[10px] text-gray-500 italic mt-0.5">Ref: {sale.deliveryReference}</p>
                )}
              </div>
            </div>

            {/* Items Table */}
            <div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#173F35] text-[#173F35]">
                    <th className="py-2 font-bold">Producto</th>
                    <th className="py-2 font-bold text-center">Cant.</th>
                    <th className="py-2 font-bold text-right">Precio Unit.</th>
                    <th className="py-2 font-bold text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {sale.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5">
                        <div className="font-bold text-[#173F35]">{item.productName}</div>
                        <div className="text-[10px] text-gray-500 font-mono">SKU: {item.sku} • {item.variant}</div>
                      </td>
                      <td className="py-2.5 text-center font-bold">{item.quantity}</td>
                      <td className="py-2.5 text-right">${item.unitPrice.toFixed(2)}</td>
                      <td className="py-2.5 text-right font-bold">${(item.unitPrice * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Summary */}
            <div className="flex justify-end pt-3 border-t-2 border-[#173F35]">
              <div className="w-56 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-semibold">${sale.subtotal.toFixed(2)}</span>
                </div>
                {sale.discountTotal > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Descuento:</span>
                    <span>-${sale.discountTotal.toFixed(2)}</span>
                  </div>
                )}
                {sale.shippingCharged > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Envío:</span>
                    <span className="font-semibold">${sale.shippingCharged.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-[#173F35] text-sm font-bold text-[#173F35]">
                  <span>TOTAL:</span>
                  <span>${(sale.subtotal - sale.discountTotal + sale.shippingCharged).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center pt-4 border-t border-[#DCE5D8] space-y-1">
              <p className="text-[11px] font-semibold text-[#737A45]">{settings.receiptHeaderMessage}</p>
              <p className="text-[10px] text-gray-500 leading-relaxed max-w-sm mx-auto">
                {settings.receiptFooterMessage}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-gray-100">
          <button
            onClick={() => setSelectedSaleForNote(null)}
            className="px-5 py-2.5 bg-[#173F35] text-white rounded-xl text-xs font-semibold shadow-md hover:bg-[#112d26] transition"
          >
            Cerrar Comprobante
          </button>
        </div>
      </div>
    </div>
  );
};
