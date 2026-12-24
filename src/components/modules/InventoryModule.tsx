import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { MovementType } from '../../types';
import { 
  Boxes, 
  PlusCircle, 
  MinusCircle, 
  AlertTriangle, 
  RefreshCw, 
  History, 
  Package, 
  X,
  Search,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

export const InventoryModule: React.FC = () => {
  const { products, movements, addMovement, clearMovements } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);

  // Form state for stock adjustment / movement
  const [selectedSku, setSelectedSku] = useState(products[0]?.sku || '');
  const [movementType, setMovementType] = useState<MovementType>('entrada');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [observation, setObservation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Estadísticas de inventario
  const totalItemsCount = products.reduce((sum, p) => sum + p.stock, 0);
  const totalCostValue = products.reduce((sum, p) => sum + (p.stock * p.unitCost), 0);
  const totalPotentialValue = products.reduce((sum, p) => sum + (p.stock * p.salePrice), 0);
  const outOfStockProducts = products.filter(p => p.status === 'active' && p.stock === 0);
  const lowStockProducts = products.filter(p => p.status === 'active' && p.stock > 0 && p.stock <= p.minStock);

  const filteredProducts = products.filter(p => 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleMovementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedSku || quantity <= 0 || !reason.trim()) {
      setErrorMsg('Seleccione un SKU, ingrese una cantidad mayor a 0 y especifique un motivo.');
      return;
    }

    try {
      await addMovement({
        date: new Date().toISOString().split('T')[0],
        sku: selectedSku,
        type: movementType,
        quantity: Number(quantity),
        reason,
        observation
      });
      setIsAdjustModalOpen(false);
      setQuantity(1);
      setReason('');
      setObservation('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al registrar el movimiento.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Inventory Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">Valor a Costo</p>
            <h4 className="text-2xl font-bold text-[#173F35] mt-1">${totalCostValue.toFixed(2)}</h4>
            <span className="text-[11px] text-[#737A45]">{totalItemsCount} unidades totales</span>
          </div>
          <Boxes className="w-10 h-10 text-[#737A45]" />
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">Valor Potencial Venta</p>
            <h4 className="text-2xl font-bold text-[#173F35] mt-1">${totalPotentialValue.toFixed(2)}</h4>
            <span className="text-[11px] text-[#737A45]">Proyección comercial</span>
          </div>
          <Package className="w-10 h-10 text-[#173F35]" />
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">Stock Bajo</p>
            <h4 className="text-2xl font-bold text-amber-600 mt-1">{lowStockProducts.length} SKUs</h4>
            <span className="text-[11px] text-amber-700">Requieren reabastecimiento</span>
          </div>
          <AlertTriangle className="w-10 h-10 text-amber-500" />
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase">Agotados</p>
            <h4 className="text-2xl font-bold text-red-600 mt-1">{outOfStockProducts.length} SKUs</h4>
            <span className="text-[11px] text-red-700">Sin existencias</span>
          </div>
          <MinusCircle className="w-10 h-10 text-red-500" />
        </div>
      </div>

      {/* Actions and Search Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[#DCE5D8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por SKU o nombre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
          />
        </div>

        <button
          onClick={() => setIsAdjustModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-[#173F35] hover:bg-[#112d26] text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition shadow-md"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Registrar Movimiento / Ajuste</span>
        </button>
      </div>

      {/* Inventory Status Table */}
      <div className="bg-white rounded-2xl border border-[#DCE5D8] overflow-hidden shadow-xs">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h4 className="text-base font-bold text-[#173F35]">Estado de Existencias por SKU</h4>
          <span className="text-xs text-gray-500">Control centralizado</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F3EB] text-[#173F35] border-b border-[#DCE5D8]">
                <th className="p-3.5 font-semibold">SKU</th>
                <th className="p-3.5 font-semibold">Producto / Variante</th>
                <th className="p-3.5 font-semibold">Costo Unit.</th>
                <th className="p-3.5 font-semibold">Precio Venta</th>
                <th className="p-3.5 font-semibold">Stock Actual</th>
                <th className="p-3.5 font-semibold">Stock Mínimo</th>
                <th className="p-3.5 font-semibold">Valor Total Costo</th>
                <th className="p-3.5 font-semibold">Estado Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.map(product => {
                const isOutOfStock = product.stock === 0;
                const isLowStock = product.stock > 0 && product.stock <= product.minStock;
                const totalCost = product.stock * product.unitCost;

                return (
                  <tr key={product.id} className="hover:bg-[#F5F3EB]/30 transition">
                    <td className="p-3.5 font-mono font-bold text-[#173F35]">{product.sku}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-gray-800">{product.name}</div>
                      <div className="text-[10px] text-gray-500">{product.variant}</div>
                    </td>
                    <td className="p-3.5">${product.unitCost.toFixed(2)}</td>
                    <td className="p-3.5 font-bold text-[#173F35]">${product.salePrice.toFixed(2)}</td>
                    <td className="p-3.5 font-bold text-gray-800">{product.stock} un.</td>
                    <td className="p-3.5 text-gray-500">{product.minStock} un.</td>
                    <td className="p-3.5 font-semibold">${totalCost.toFixed(2)}</td>
                    <td className="p-3.5">
                      {isOutOfStock ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-700">Agotado</span>
                      ) : isLowStock ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Bajo Stock ⚠️</span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#737A45]/20 text-[#737A45]">Óptimo</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movements History Log */}
      <div className="bg-white rounded-2xl border border-[#DCE5D8] overflow-hidden shadow-xs">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#737A45]" />
            <h4 className="text-base font-bold text-[#173F35]">Historial de Movimientos de Inventario</h4>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">{movements.length} registros</span>
            {movements.length > 0 && (
              <button
                onClick={() => {
                  if (confirm('¿Desea limpiar todo el historial de movimientos de inventario?')) {
                    clearMovements();
                  }
                }}
                className="bg-red-50 hover:bg-red-600 hover:text-white text-red-600 px-3 py-1.5 rounded-xl text-[11px] font-semibold transition border border-red-100"
              >
                Limpiar Historial
              </button>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F3EB] text-[#173F35] border-b border-[#DCE5D8]">
                <th className="p-3.5 font-semibold">Fecha</th>
                <th className="p-3.5 font-semibold">SKU</th>
                <th className="p-3.5 font-semibold">Producto</th>
                <th className="p-3.5 font-semibold">Tipo</th>
                <th className="p-3.5 font-semibold">Cantidad</th>
                <th className="p-3.5 font-semibold">Motivo</th>
                <th className="p-3.5 font-semibold">Responsable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {movements.slice(0, 30).map(mov => {
                const isPositive = mov.type === 'entrada' || mov.type === 'devolucion' || mov.type === 'ajuste_positivo';
                return (
                  <tr key={mov.id} className="hover:bg-[#F5F3EB]/30 transition">
                    <td className="p-3.5 font-mono text-gray-600">{mov.date}</td>
                    <td className="p-3.5 font-mono font-bold text-[#173F35]">{mov.sku}</td>
                    <td className="p-3.5 font-medium text-gray-800">{mov.productName} ({mov.variant})</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        mov.type === 'entrada' ? 'bg-blue-100 text-blue-700' :
                        mov.type === 'venta' ? 'bg-purple-100 text-purple-700' :
                        mov.type === 'devolucion' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {mov.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className={`p-3.5 font-bold ${isPositive ? 'text-emerald-700' : 'text-red-600'}`}>
                      {isPositive ? `+${mov.quantity}` : `-${mov.quantity}`} un.
                    </td>
                    <td className="p-3.5 text-gray-600">{mov.reason} {mov.observation ? `(${mov.observation})` : ''}</td>
                    <td className="p-3.5 text-gray-500">{mov.user}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Movement / Adjustment Modal */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-bold text-[#173F35]">Registrar Movimiento de Inventario</h3>
              <button onClick={() => setIsAdjustModalOpen(false)} className="p-2 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-xs text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleMovementSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Seleccionar Producto (SKU)</label>
                <select
                  value={selectedSku}
                  onChange={(e) => setSelectedSku(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
                >
                  {products.filter(p => p.status === 'active').map(p => (
                    <option key={p.id} value={p.sku}>
                      {p.sku} - {p.name} ({p.variant}) [Stock: {p.stock}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Tipo de Movimiento</label>
                <select
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value as MovementType)}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs font-medium text-[#173F35] focus:outline-none"
                >
                  <option value="entrada">Entrada (Compra / Ingreso)</option>
                  <option value="devolucion">Devolución de Cliente</option>
                  <option value="ajuste_positivo">Ajuste Positivo (+)</option>
                  <option value="ajuste_negativo">Ajuste Negativo (-)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Cantidad</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Motivo del Movimiento *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Reabastecimiento de proveedor, Conteo físico, etc."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Observación adicional</label>
                <input
                  type="text"
                  placeholder="Notas opcionales"
                  value={observation}
                  onChange={(e) => setObservation(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#173F35]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#173F35] hover:bg-[#112d26] text-white rounded-xl text-xs font-semibold transition shadow-md"
                >
                  Registrar Movimiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
