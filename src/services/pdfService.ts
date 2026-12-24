import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Sale, BusinessSettings } from '../types';

export const generateSalesNoteCode = (): string => {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `NV-${randomNum}`;
};

export const printSalesNoteElement = (elementId: string) => {
  const printContents = document.getElementById(elementId)?.innerHTML;
  if (!printContents) return;
  const originalContents = document.body.innerHTML;
  document.body.innerHTML = printContents;
  window.print();
  document.body.innerHTML = originalContents;
  window.location.reload();
};

const sanitizeHtml2CanvasOptions = () => ({
  scale: 2,
  useCORS: true,
  onclone: (clonedDoc: Document) => {
    // Sanitizar cualquier color oklch para evitar errores en html2canvas
    const allElements = clonedDoc.querySelectorAll('*');
    allElements.forEach((el: any) => {
      try {
        const style = window.getComputedStyle(el);
        ['color', 'backgroundColor', 'borderColor'].forEach((prop) => {
          const val = style[prop as any];
          if (val && typeof val === 'string' && val.includes('oklch')) {
            if (prop === 'color') el.style.color = '#173F35';
            else if (prop === 'backgroundColor') el.style.backgroundColor = '#FFFFFF';
            else if (prop === 'borderColor') el.style.borderColor = '#DCE5D8';
          }
        });
      } catch (e) {
        // Ignorar nodos restringidos
      }
    });
  }
});

export const exportSalesNotePDF = async (elementId: string, saleCode: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const canvas = await html2canvas(element, sanitizeHtml2CanvasOptions());
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
    pdf.save(`NotaDeVenta_${saleCode}.pdf`);
  } catch (err) {
    console.error('Error generating PDF:', err);
    alert('No se pudo generar el PDF. Intente imprimir o exportar como imagen.');
  }
};

export const exportSalesNotePNG = async (elementId: string, saleCode: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    const canvas = await html2canvas(element, sanitizeHtml2CanvasOptions());
    const link = document.createElement('a');
    link.download = `NotaDeVenta_${saleCode}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err) {
    console.error('Error generating PNG:', err);
    alert('No se pudo generar la imagen PNG.');
  }
};

export const shareOnWhatsApp = (sale: Sale, settings: BusinessSettings) => {
  const itemsList = sale.items.map(item => `• ${item.quantity}x ${item.productName} (${item.variant}) - $${(item.unitPrice * item.quantity).toFixed(2)}`).join('\n');
  
  const text = `*${settings.businessName}* 🌿\n` +
    `¡Hola *${sale.customerName}*! Gracias por tu compra.\n\n` +
    `*Nota de Venta:* ${sale.saleCode}\n` +
    `*Fecha:* ${sale.date}\n\n` +
    `*Detalle de Productos:*\n${itemsList}\n\n` +
    (sale.shippingCharged > 0 ? `*Envío:* $${sale.shippingCharged.toFixed(2)}\n` : '') +
    (sale.discountTotal > 0 ? `*Descuento:* -$${sale.discountTotal.toFixed(2)}\n` : '') +
    `*TOTAL A PAGAR:* *$${(sale.subtotal - sale.discountTotal + sale.shippingCharged).toFixed(2)}*\n\n` +
    `*Dirección de entrega:* ${sale.shippingAddress}, ${sale.city} (${sale.stateOrProvince})\n` +
    (sale.deliveryReference ? `*Referencia:* ${sale.deliveryReference}\n\n` : '\n') +
    `${settings.receiptFooterMessage || '¡Gracias por confiar en nosotros!'}`;

  const encoded = encodeURIComponent(text);
  const phoneClean = sale.customerPhone.replace(/\D/g, '');
  const url = `https://wa.me/${phoneClean}?text=${encoded}`;
  window.open(url, '_blank');
};
