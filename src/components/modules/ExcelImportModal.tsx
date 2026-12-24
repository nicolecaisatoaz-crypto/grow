import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { generateExcelTemplate, parseExcelFile } from '../../services/excelService';
import { ExcelImportPreview } from '../../types';
import { 
  FileSpreadsheet, 
  Download, 
  Upload, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  RefreshCw,
  PlusCircle,
  HelpCircle
} from 'lucide-react';

export const ExcelImportModal: React.FC = () => {
  const { isImportModalOpen, setIsImportModalOpen, products, importBulkData } = useApp();

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewData, setPreviewData] = useState<{ preview: ExcelImportPreview; rawData: { productos: any[]; movimientos: any[]; ventas: any[] } } | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isImportModalOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;
    setFile(uploadedFile);
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const result = await parseExcelFile(uploadedFile, products);
      setPreviewData(result);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al analizar el archivo Excel.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = async () => {
    if (!previewData) return;
    setLoading(true);
    setErrorMsg('');

    try {
      await importBulkData(
        previewData.rawData.productos,
        previewData.rawData.movimientos,
        previewData.rawData.ventas
      );
      setSuccessMsg('¡Importación completada con éxito! Todos los registros se han sincronizado correctamente.');
      setTimeout(() => {
        setIsImportModalOpen(false);
        setFile(null);
        setPreviewData(null);
        setSuccessMsg('');
      }, 2000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al ejecutar la importación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full p-6 space-y-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-200 my-8">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#173F35] text-white flex items-center justify-center">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#173F35]">Importación Inteligente de Excel</h3>
              <p className="text-xs text-gray-500">Cargue su archivo .xlsx estructurado con pestañas OLIVA</p>
            </div>
          </div>
          <button
            onClick={() => setIsImportModalOpen(false)}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Template Download Banner */}
        <div className="bg-[#F5F3EB] p-4 rounded-xl border border-[#DCE5D8] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-5 h-5 text-[#737A45] shrink-0" />
            <div>
              <h4 className="text-xs font-bold text-[#173F35]">¿Necesita la plantilla oficial de OLIVA?</h4>
              <p className="text-[11px] text-gray-600">Descargue el formato estándar con las hojas LEEME, PRODUCTOS, MOVIMIENTOS y VENTAS.</p>
            </div>
          </div>
          <button
            onClick={generateExcelTemplate}
            className="flex items-center gap-1.5 bg-[#737A45] hover:bg-[#626839] text-white px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Descargar Plantilla .xlsx</span>
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-xl text-xs text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl text-xs text-emerald-700 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* File Upload Input */}
        {!previewData && (
          <div className="border-2 border-dashed border-[#DCE5D8] rounded-2xl p-8 text-center space-y-4 bg-white hover:border-[#173F35] transition">
            <Upload className="w-12 h-12 text-[#737A45] mx-auto opacity-75" />
            <div>
              <h4 className="text-sm font-bold text-[#173F35]">Seleccione o arrastre su archivo .xlsx</h4>
              <p className="text-xs text-gray-500 mt-1">El sistema validará automáticamente los SKUs, precios, costos y stock.</p>
            </div>
            <label className="inline-block bg-[#173F35] hover:bg-[#112d26] text-white px-6 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition shadow-md">
              <span>Examinar Archivo</span>
              <input type="file" accept=".xlsx, .xls" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="py-12 text-center space-y-3">
            <RefreshCw className="w-8 h-8 text-[#173F35] animate-spin mx-auto" />
            <p className="text-xs font-medium text-gray-600">Procesando y validando estructura comercial...</p>
          </div>
        )}

        {/* Preview Summary */}
        {previewData && !loading && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#173F35]">Previsualización de Importación</h4>
              <button
                onClick={() => { setPreviewData(null); setFile(null); }}
                className="text-xs text-[#737A45] underline font-semibold"
              >
                Cambiar de archivo
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                <p className="text-[11px] font-semibold text-emerald-800">Nuevos Productos</p>
                <p className="text-xl font-bold text-emerald-700 mt-1">{previewData.preview.newProducts.length}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl border border-blue-200">
                <p className="text-[11px] font-semibold text-blue-800">Actualizados</p>
                <p className="text-xl font-bold text-blue-700 mt-1">{previewData.preview.updatedProducts.length}</p>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
                <p className="text-[11px] font-semibold text-amber-800">Cambios de Precio</p>
                <p className="text-xl font-bold text-amber-700 mt-1">{previewData.preview.priceChanges.length}</p>
              </div>
              <div className="bg-red-50 p-3 rounded-xl border border-red-200">
                <p className="text-[11px] font-semibold text-red-800">Errores / Bloqueados</p>
                <p className="text-xl font-bold text-red-700 mt-1">{previewData.preview.errors.length}</p>
              </div>
            </div>

            {/* Error logs */}
            {previewData.preview.errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 p-4 rounded-xl space-y-2 max-h-40 overflow-y-auto">
                <p className="text-xs font-bold text-red-800">Filas con errores detectados (serán omitidas):</p>
                {previewData.preview.errors.map((err, i) => (
                  <p key={i} className="text-[11px] text-red-700">
                    • Fila {err.row}: {err.message}
                  </p>
                ))}
              </div>
            )}

            {/* Price changes notice */}
            {previewData.preview.priceChanges.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl space-y-1 max-h-32 overflow-y-auto">
                <p className="text-xs font-bold text-amber-900">Actualizaciones de Precios y Costos:</p>
                {previewData.preview.priceChanges.map((item, i) => (
                  <p key={i} className="text-[11px] text-amber-800">
                    • SKU {item.sku}: Precio ${item.oldPrice} ➔ ${item.newPrice} | Costo ${item.oldCost} ➔ ${item.newCost}
                  </p>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="px-6 py-2.5 bg-[#173F35] hover:bg-[#112d26] text-white rounded-xl text-xs font-semibold transition shadow-md flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar e Importar Datos</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
