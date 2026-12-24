import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Settings, Shield, Building, CheckCircle2, Upload } from 'lucide-react';

export const SettingsModule: React.FC = () => {
  const { settings, updateSettings, user, logout } = useApp();

  const [businessName, setBusinessName] = useState(settings.businessName);
  const [taxId, setTaxId] = useState(settings.taxId);
  const [phone, setPhone] = useState(settings.phone);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl);
  const [receiptHeader, setReceiptHeader] = useState(settings.receiptHeaderMessage);
  const [receiptFooter, setReceiptFooter] = useState(settings.receiptFooterMessage);
  const [successMsg, setSuccessMsg] = useState('');

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result as string;
      if (result) {
        setLogoUrl(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      businessName,
      taxId,
      phone,
      email,
      address,
      logoUrl,
      receiptHeaderMessage: receiptHeader,
      receiptFooterMessage: receiptFooter
    });
    setSuccessMsg('Configuración guardada correctamente.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-[#173F35]">Configuración del Negocio</h3>
          <p className="text-xs text-gray-500">Personalice el nombre, logo PNG y datos de sus comprobantes de venta.</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#DCE5D8]/50 text-[#173F35] flex items-center justify-center">
          <Settings className="w-6 h-6 text-[#173F35]" />
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Form */}
      <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] shadow-xs">
        <form onSubmit={handleSave} className="space-y-5">
          <h4 className="text-base font-bold text-[#173F35] border-b border-gray-100 pb-3">Información del Comercio y Logo</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre del Comercio *</label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Identificación Fiscal / RUC</label>
              <input
                type="text"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Teléfono de Contacto</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1">Dirección Comercial Principal</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <label className="block text-xs font-semibold text-gray-700 mb-2">Logotipo del Comercio (PNG / JPG)</label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-gray-100 border border-[#DCE5D8] overflow-hidden flex items-center justify-center shrink-0 shadow-inner">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <Building className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <label className="inline-flex items-center gap-2 bg-[#173F35] hover:bg-[#112d26] text-white px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition shadow-sm">
                    <Upload className="w-4 h-4" />
                    <span>Subir Logo PNG</span>
                    <input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleLogoUpload} className="hidden" />
                  </label>
                  <p className="text-[10px] text-gray-500 mt-1">El logo se actualizará automáticamente en la plataforma y en las notas de venta.</p>
                </div>
              </div>
            </div>
          </div>

          <h4 className="text-base font-bold text-[#173F35] border-b border-gray-100 pt-4 pb-3">Personalización de Notas de Venta</h4>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Mensaje de Encabezado</label>
              <input
                type="text"
                value={receiptHeader}
                onChange={(e) => setReceiptHeader(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Mensaje de Pie de Comprobante</label>
              <textarea
                rows={2}
                value={receiptFooter}
                onChange={(e) => setReceiptFooter(e.target.value)}
                className="w-full px-3 py-2 bg-[#F5F3EB] border border-[#DCE5D8] rounded-xl text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="bg-[#173F35] hover:bg-[#112d26] text-white px-6 py-2.5 rounded-xl text-xs font-semibold transition shadow-md"
            >
              Guardar Configuración
            </button>
          </div>
        </form>
      </div>

      {/* Security & Session Box */}
      <div className="bg-white p-6 rounded-2xl border border-[#DCE5D8] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#737A45] text-white flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-[#173F35]">Seguridad y Autenticación</h4>
              <p className="text-xs text-gray-500">Sesión activa como: <span className="font-semibold text-[#173F35]">{user?.email || 'Administradora'}</span></p>
            </div>
          </div>

          <button
            onClick={logout}
            className="bg-red-50 hover:bg-red-600 hover:text-white text-red-600 px-4 py-2 rounded-xl text-xs font-semibold transition border border-red-200"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  );
};
