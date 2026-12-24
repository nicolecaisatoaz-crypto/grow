import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ShippingZone } from '../../types';
import { Truck, Plus, Trash2, MapPin, DollarSign, CheckCircle2 } from 'lucide-react';

export const ShippingModule: React.FC = () => {
  const { shippingZones, saveShippingZones } = useApp();

  const [zones, setZones] = useState<ShippingZone[]>(shippingZones);
  const [newZoneName, setNewZoneName] = useState('');
  const [newRegion, setNewRegion] = useState('');
  const [newCost, setNewCost] = useState(3.50);
  const [newChargedPrice, setNewChargedPrice] = useState(5.00);
  const [successMsg, setSuccessMsg] = useState('');

  const handleAddZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZoneName.trim()) return;

    const newZone: ShippingZone = {
      id: 'zone_' + Math.random().toString(36).substring(2, 9),
      name: newZoneName,
      region: newRegion || 'Nacional',
      cost: Number(newCost),
      chargedPrice: Number(newChargedPrice)
    };

    const updated = [...zones, newZone];
    setZones(updated);
    saveShippingZones(updated);

    setNewZoneName('');
    setNewRegion('');
    setSuccessMsg('Zona de envío agregada correctamente.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleDeleteZone = (id: string) => {
    const updated = zones.filter(z => z.id !== id);
    setZones(updated);
    saveShippingZones(updated);
  };

  return (
    <div className="space-y-6">
      {/* Top Description */}
      <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#173F35]">Gestión de Envíos y Tarifas</h3>
          <p className="text-xs text-gray-500">Configure tarifas por zona y controle la diferencia entre el envío cobrado y el costo real del transportista.</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#DCE5D8]/50 text-[#173F35] flex items-center justify-center">
          <Truck className="w-6 h-6 text-[#173F35]" />
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Grid: Add Zone Form + Zones List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] space-y-4">
          <h4 className="text-base font-bold text-[#173F35]">Nueva Zona de Envío</h4>
          <form onSubmit={handleAddZone} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre de la Zona *</label>
              <input
                type="text"
                required
                placeholder="Ej. Valles de Cumbayá"
                value={newZoneName}
                onChange={(e) => setNewZoneName(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Región / Provincia</label>
              <input
                type="text"
                placeholder="Ej. Pichincha"
                value={newRegion}
                onChange={(e) => setNewRegion(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Costo Real del Transportista ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={newCost}
                onChange={(e) => setNewCost(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Precio Cobrado al Cliente ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={newChargedPrice}
                onChange={(e) => setNewChargedPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#173F35] hover:bg-[#112d26] text-white py-2.5 px-4 rounded-xl text-xs font-semibold transition shadow-md flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Guardar Zona de Envío</span>
            </button>
          </form>
        </div>

        {/* Zones Table List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#DCE5D8] overflow-hidden shadow-xs">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h4 className="text-base font-bold text-[#173F35]">Tarifas Predefinidas Configuradas</h4>
            <span className="text-xs text-gray-500">{zones.length} zonas</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F5F3EB] text-[#173F35] border-b border-[#DCE5D8]">
                  <th className="p-3.5 font-semibold">Zona / Destino</th>
                  <th className="p-3.5 font-semibold">Región</th>
                  <th className="p-3.5 font-semibold">Costo Real Transportista</th>
                  <th className="p-3.5 font-semibold">Precio Cobrado Cliente</th>
                  <th className="p-3.5 font-semibold">Margen Envío</th>
                  <th className="p-3.5 font-semibold text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {zones.map(zone => {
                  const margin = zone.chargedPrice - zone.cost;
                  return (
                    <tr key={zone.id} className="hover:bg-[#F5F3EB]/30 transition">
                      <td className="p-3.5 font-bold text-[#173F35]">{zone.name}</td>
                      <td className="p-3.5 text-gray-600">{zone.region}</td>
                      <td className="p-3.5">${zone.cost.toFixed(2)}</td>
                      <td className="p-3.5 font-bold text-[#173F35]">${zone.chargedPrice.toFixed(2)}</td>
                      <td className={`p-3.5 font-bold ${margin >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                        ${margin.toFixed(2)}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleDeleteZone(zone.id)}
                          className="p-1.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition"
                          title="Eliminar zona"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
