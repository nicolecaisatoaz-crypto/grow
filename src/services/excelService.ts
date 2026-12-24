import * as XLSX from 'xlsx';
import { Product, InventoryMovement, Sale, ExcelImportPreview } from '../types';

export const generateExcelTemplate = () => {
  const wb = XLSX.utils.book_new();

  // 1. LEEME
  const leemeData = [
    ["PROYECTO OLIVA - PLANTILLA DE IMPORTACIÓN COMERCIAL"],
    [""],
    ["Instrucciones generales:"],
    ["1. No modifique los nombres de las hojas (LEEME, PRODUCTOS, MOVIMIENTOS, VENTAS)."],
    ["2. El SKU es el identificador único e inmutable de cada producto."],
    ["3. Para productos nuevos, el stock inicial se cargará únicamente en la primera importación o si se autoriza explícitamente."],
    ["4. Asegúrese de guardar el archivo en formato .xlsx antes de importarlo en la plataforma OLIVA."],
  ];
  const wsLeeme = XLSX.utils.aoa_to_sheet(leemeData);
  XLSX.utils.book_append_sheet(wb, wsLeeme, "LEEME");

  // 2. PRODUCTOS
  const productosData = [
    [
      "SKU",
      "Nombre_producto",
      "Variante",
      "Categoria",
      "Descripcion",
      "Costo_unitario",
      "Precio_venta",
      "Stock_inicial",
      "Stock_minimo",
      "Estado"
    ],
    [
      "BIO001",
      "BIO-TÓNIC FACIAL",
      "Normal 100ml",
      "Cosmética",
      "Tónico facial hidratante a base de extractos naturales.",
      8.50,
      18.00,
      50,
      10,
      "active"
    ],
    [
      "BIO002",
      "BIO-TÓNIC FACIAL",
      "Pro 250ml",
      "Cosmética",
      "Tónico facial presentación profesional.",
      14.00,
      32.00,
      25,
      5,
      "active"
    ],
    [
      "ACE001",
      "ACEITE DE OLIVA EXTRA",
      "500ml",
      "Alimentos",
      "Aceite de oliva virgen extra prensado en frío.",
      6.20,
      14.50,
      80,
      15,
      "active"
    ]
  ];
  const wsProductos = XLSX.utils.aoa_to_sheet(productosData);
  XLSX.utils.book_append_sheet(wb, wsProductos, "PRODUCTOS");

  // 3. MOVIMIENTOS
  const movimientosData = [
    [
      "ID_movimiento",
      "Fecha",
      "SKU",
      "Tipo_movimiento",
      "Cantidad",
      "Motivo",
      "Observacion"
    ],
    [
      "MOV-1001",
      "2026-12-01",
      "BIO001",
      "entrada",
      50,
      "Compra inicial a proveedor",
      "Lote de diciembre"
    ]
  ];
  const wsMovimientos = XLSX.utils.aoa_to_sheet(movimientosData);
  XLSX.utils.book_append_sheet(wb, wsMovimientos, "MOVIMIENTOS");

  // 4. VENTAS
  const ventasData = [
    [
      "ID_venta",
      "Fecha",
      "SKU",
      "Cantidad",
      "Precio_unitario",
      "Costo_unitario_historico",
      "Descuento",
      "Envio_cobrado",
      "Costo_real_envio",
      "Metodo_pago",
      "Estado_venta"
    ],
    [
      "VEN-5001",
      "2026-12-02",
      "BIO001",
      2,
      18.00,
      8.50,
      0.00,
      5.00,
      3.50,
      "transferencia",
      "entregada"
    ]
  ];
  const wsVentas = XLSX.utils.aoa_to_sheet(ventasData);
  XLSX.utils.book_append_sheet(wb, wsVentas, "VENTAS");

  // Descargar archivo
  XLSX.writeFile(wb, "Plantilla_Importacion_OLIVA.xlsx");
};

export const parseExcelFile = async (file: File, existingProducts: Product[]): Promise<{ preview: ExcelImportPreview; rawData: { productos: any[]; movimientos: any[]; ventas: any[] } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        const productSheetName = workbook.SheetNames.find(n => n.toUpperCase().includes('PRODUCTOS')) || workbook.SheetNames[1];
        const movementSheetName = workbook.SheetNames.find(n => n.toUpperCase().includes('MOVIMIENTOS')) || workbook.SheetNames[2];
        const salesSheetName = workbook.SheetNames.find(n => n.toUpperCase().includes('VENTAS')) || workbook.SheetNames[3];

        const productosRaw = productSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[productSheetName]) : [];
        const movimientosRaw = movementSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[movementSheetName]) : [];
        const ventasRaw = salesSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[salesSheetName]) : [];

        const newProducts: Partial<Product>[] = [];
        const updatedProducts: Partial<Product>[] = [];
        const unchangedProducts: Partial<Product>[] = [];
        const errors: { row: number; message: string; data?: any }[] = [];
        const duplicateSkus: string[] = [];
        const priceChanges: { sku: string; oldPrice: number; newPrice: number; oldCost: number; newCost: number }[] = [];

        const seenSkusInFile = new Set<string>();
        const existingSkuMap = new Map<string, Product>();
        existingProducts.forEach(p => existingSkuMap.set(p.sku.trim().toUpperCase(), p));

        productosRaw.forEach((row: any, index: number) => {
          const rowNum = index + 2;
          const sku = String(row.SKU || row.sku || '').trim().toUpperCase();
          const name = String(row.Nombre_producto || row.nombre_producto || row.Nombre || '').trim();
          const variant = String(row.Variante || row.variante || 'Normal').trim();
          const category = String(row.Categoria || row.categoria || 'General').trim();
          const description = String(row.Descripcion || row.descripcion || '').trim();
          const unitCost = Number(row.Costo_unitario || row.costo_unitario || 0);
          const salePrice = Number(row.Precio_venta || row.precio_venta || 0);
          const stock = Number(row.Stock_inicial || row.stock_inicial || row.Stock || 0);
          const minStock = Number(row.Stock_minimo || row.stock_minimo || 5);
          const status = (String(row.Estado || row.estado || 'active').toLowerCase() === 'inactive') ? 'inactive' : 'active';

          if (!sku) {
            errors.push({ row: rowNum, message: 'Fila rechazada: Falta el código SKU obligatorio.', data: row });
            return;
          }

          if (seenSkusInFile.has(sku)) {
            duplicateSkus.push(sku);
            errors.push({ row: rowNum, message: `SKU duplicado en el mismo archivo: ${sku}`, data: row });
            return;
          }
          seenSkusInFile.add(sku);

          if (unitCost < 0 || salePrice < 0 || isNaN(unitCost) || isNaN(salePrice)) {
            errors.push({ row: rowNum, message: `SKU ${sku}: Costo unitario o precio de venta inválido.`, data: row });
            return;
          }

          const existingProd = existingSkuMap.get(sku);

          const productPayload: Partial<Product> = {
            sku,
            name: name || (existingProd ? existingProd.name : 'Sin Nombre'),
            variant,
            category,
            description: description || (existingProd ? existingProd.description : ''),
            unitCost,
            salePrice,
            stock,
            minStock,
            status,
            photoUrl: existingProd ? existingProd.photoUrl : ''
          };

          if (!existingProd) {
            newProducts.push(productPayload);
          } else {
            // Verificar si hay cambios de precio/costo
            if (existingProd.salePrice !== salePrice || existingProd.unitCost !== unitCost) {
              priceChanges.push({
                sku,
                oldPrice: existingProd.salePrice,
                newPrice: salePrice,
                oldCost: existingProd.unitCost,
                newCost: unitCost
              });
            }

            const hasChanged = 
              existingProd.name !== name ||
              existingProd.variant !== variant ||
              existingProd.category !== category ||
              existingProd.description !== description ||
              existingProd.unitCost !== unitCost ||
              existingProd.salePrice !== salePrice ||
              existingProd.minStock !== minStock ||
              existingProd.status !== status;

            if (hasChanged) {
              updatedProducts.push(productPayload);
            } else {
              unchangedProducts.push(productPayload);
            }
          }
        });

        resolve({
          preview: {
            newProducts,
            updatedProducts,
            unchangedProducts,
            errors,
            duplicateSkus: Array.from(new Set(duplicateSkus)),
            priceChanges
          },
          rawData: {
            productos: productosRaw,
            movimientos: movimientosRaw,
            ventas: ventasRaw
          }
        });
      } catch (err: any) {
        reject(new Error('Error al procesar el archivo Excel: ' + err.message));
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};
