import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SaleItem, PaymentMethod } from '../../types';
import { 
  ShoppingCart, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  X, 
  AlertTriangle 
} from 'lucide-react';

export const NewSaleModal: React.FC = () => {
  const { products, shippingZones, createSale, isNewSaleModalOpen, setIsNewSaleModalOpen, setSelectedSaleForNote, setActiveTab } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('Quito');
  const [stateOrProvince, setStateOrProvince] = useState('Pichincha');
  const [deliveryReference, setDeliveryReference] = useState('');
  const [items, setItems] = useState<SaleItem[]>([]);
  const [discountTotal, setDiscountTotal] = useState(0);
  const [shippingModality, setShippingModality] = useState<'manual' | 'zona'>('zona');
  const [selectedZoneId, setSelectedZoneId] = useState(shippingZones[0]?.id || '');
  const [shippingCharged, setShippingCharged] = useState(shippingZones[0]?.chargedPrice || 5.00);
  const [shippingRealCost, setShippingRealCost] = useState(shippingZones[0]?.cost || 3.50);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('transferencia');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [itemQty, setItemQty] = useState(1);

  if (!isNewSaleModalOpen) return null;

  const handleAddItem = () => {
    const prod = products.find(p => p.id === selectedProductId);
    if (!prod) return;

    if (prod.stock < itemQty) {
      alert(`Stock insuficiente. Solo hay ${prod.stock} unidades disponibles.`);
      return;
    }

    const existingIndex = items.findIndex(i => i.productId === prod.id);
    if (existingIndex > -1) {
      const updated = [...items];
      updated[existingIndex].quantity += itemQty;
      setItems(updated);
    } else {
      setItems([
        ...items,
        {
          productId: prod.id,
          sku: prod.sku,
          productName: prod.name,
          variant: prod.variant,
          quantity: itemQty,
          unitPrice: prod.salePrice,
          unitCost: prod.unitCost,
          discount: 0
        }
      ]);
    }
    setItemQty(1);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleZoneChange = (zoneId: string) => {
    setSelectedZoneId(zoneId);
    const zone = shippingZones.find(z => z.id === zoneId);
    if (zone) {
      setShippingCharged(zone.chargedPrice);
      setShippingRealCost(zone.cost);
    }
  };

  const subtotal = items.reduce((sum, i) => sum + (i.unitPrice * i.quantity) - (i.discount || 0), 0);
  const totalToPay = Math.max(0, subtotal - discountTotal + shippingCharged);

  const handleSubmitSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      setFormError('Complete los datos del cliente y dirección de envío obligatorios.');
      return;
    }

    if (items.length === 0) {
      setFormError('Agregue al menos un producto a la venta.');
      return;
    }

    try {
      const newSale = await createSale({
        date: new Date().toISOString().split('T')[0],
        customerName,
        customerPhone,
        customerEmail,
        shippingAddress,
        city,
        stateOrProvince,
        deliveryReference,
        items,
        subtotal,
        discountTotal,
        shippingCharged,
        shippingRealCost,
        shippingModality,
        paymentMethod,
        status: 'entregada',
        notes
      });

      setIsNewSaleModalOpen(false);
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setShippingAddress('');
      setDeliveryReference('');
      setItems([]);
      setDiscountTotal(0);
      setNotes('');

      // Open Sales Note Popup Modal instantly
      setSelectedSaleForNote(newSale);
    } catch (err: any) {
      setFormError(err.message || 'Error al registrar la venta.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-6 space-y-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-200 my-8">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h3 className="text-lg font-bold text-[#173F35]">Registrar Nuevo Pedido / Venta</h3>
          <button onClick={() => setIsNewSaleModalOpen(false)} className="p-2 text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {formError && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmitSale} className="space-y-6">
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#737A45] uppercase tracking-wider">1. Datos del Cliente</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Nombre Completo *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. María Fernanda Gómez"
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Teléfono / WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+593 99 876 5432"
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="cliente@example.com"
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#737A45] uppercase tracking-wider">2. Dirección y Envío</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Dirección Completa *</label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Calle Principal y Secundaria, Edificio / Casa"
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Ciudad</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Provincia / Estado</label>
                <input
                  type="text"
                  value={stateOrProvince}
                  onChange={(e) => setStateOrProvince(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Referencia de entrega</label>
                <input
                  type="text"
                  value={deliveryReference}
                  onChange={(e) => setDeliveryReference(e.target.value)}
                  placeholder="Ej. Casa de rejas negras frente al parque"
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 mb-1">Modalidad de Envío</label>
                <select
                  value={shippingModality}
                  onChange={(e) => {
                    const val = e.target.value as 'manual' | 'zona';
                    setShippingModality(val);
                    if (val === 'zona' && shippingZones.length > 0) {
                      handleZoneChange(shippingZones[0].id);
                    }
                  }}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
                >
                  <option value="zona">Tarifas predefinidas por Zona</option>
                  <option value="manual">Costo de envío manual</option>
                </select>
              </div>

              {shippingModality === 'zona' ? (
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 mb-1">Seleccionar Zona</label>
                  <select
                    value={selectedZoneId}
                    onChange={(e) => handleZoneChange(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
                  >
                    {shippingZones.map(z => (
                      <option key={z.id} value={z.id}>{z.name} (Cobro: ${z.chargedPrice} | Costo real: ${z.cost})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-700 mb-1">Envío Cobrado ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={shippingCharged}
                      onChange={(e) => setShippingCharged(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-700 mb-1">Costo Real Envío ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={shippingRealCost}
                      onChange={(e) => setShippingRealCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#737A45] uppercase tracking-wider">3. Selección de Productos</h4>
            <div className="flex items-center gap-2">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="flex-1 px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
              >
                {products.filter(p => p.status === 'active' && p.stock > 0).map(p => (
                  <option key={p.id} value={p.id}>
                    {p.sku} - {p.name} ({p.variant}) | Stock: {p.stock} | Precio: ${p.salePrice}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="1"
                value={itemQty}
                onChange={(e) => setItemQty(parseInt(e.target.value) || 1)}
                className="w-20 px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs text-center"
              />

              <button
                type="button"
                onClick={handleAddItem}
                className="bg-[#173F35] hover:bg-[#112d26] text-white px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar</span>
              </button>
            </div>

            {items.length > 0 && (
              <div className="border border-[#DCE5D8] rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F3EB] text-[#173F35]">
                    <tr>
                      <th className="p-2.5">SKU</th>
                      <th className="p-2.5">Producto</th>
                      <th className="p-2.5">Cant.</th>
                      <th className="p-2.5">Precio Unit.</th>
                      <th className="p-2.5">Subtotal</th>
                      <th className="p-2.5 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 font-mono font-bold text-[#173F35]">{item.sku}</td>
                        <td className="p-2.5 font-medium">{item.productName} ({item.variant})</td>
                        <td className="p-2.5 font-bold">{item.quantity}</td>
                        <td className="p-2.5">${item.unitPrice.toFixed(2)}</td>
                        <td className="p-2.5 font-bold">${(item.unitPrice * item.quantity).toFixed(2)}</td>
                        <td className="p-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Método de Pago</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
              >
                <option value="transferencia">Transferencia Bancaria</option>
                <option value="efectivo">Efectivo</option>
                <option value="tarjeta_credito">Tarjeta de Crédito / Débito</option>
                <option value="yape_plin">Yape / Plin / Billetera Móvil</option>
                <option value="otro">Otro</option>
              </select>

              <label className="block text-xs font-semibold text-gray-700 mt-3 mb-1">Observaciones / Notas de Entrega</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Instrucciones especiales"
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs"
              />
            </div>

            <div className="bg-[#F5F3EB] p-4 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal Productos:</span>
                <span className="font-semibold">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Descuento Global:</span>
                <input
                  type="number"
                  step="0.01"
                  value={discountTotal}
                  onChange={(e) => setDiscountTotal(parseFloat(e.target.value) || 0)}
                  className="w-20 px-2 py-1 bg-white border border-[#DCE5D8] rounded-lg text-right font-semibold"
                />
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Envío Cobrado:</span>
                <span className="font-semibold">${shippingCharged.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DCE5D8] text-sm font-bold text-[#173F35]">
                <span>TOTAL A PAGAR:</span>
                <span>${totalToPay.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setIsNewSaleModalOpen(false)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#173F35] hover:bg-[#112d26] text-white rounded-xl text-xs font-semibold transition shadow-md flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirmar y Generar Nota de Venta</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
