import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const fmt = (n) => `Rs. ${Number(n).toLocaleString('en-IN')}`;

const PLUM = [91, 42, 58];
const PLUM_DEEP = [57, 20, 32];
const GOLD = [233, 201, 138];
const INK = [43, 28, 32];
const MUTED = [138, 120, 114];
const CREAM = [251, 244, 238];

// Same palette as .status-badge .s-* in style.css, so the PDF badge matches the site.
const STATUS_COLORS = {
  Placed: { bg: [233, 226, 216], fg: [110, 90, 58] },
  Confirmed: { bg: [220, 228, 240], fg: [51, 73, 122] },
  Shipped: { bg: [240, 220, 234], fg: [122, 59, 100] },
  'Out for Delivery': { bg: [232, 213, 168], fg: [110, 78, 23] },
  Delivered: { bg: [220, 234, 223], fg: [63, 94, 73] },
  Cancelled: { bg: [243, 215, 215], fg: [138, 48, 48] },
};

/**
 * Builds and downloads a real PDF invoice for an order — used by both the
 * customer "My Orders" detail page and the admin order detail page, so the
 * layout only needs to live in one place.
 */
export function downloadInvoicePdf(order) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const marginX = 48;
  const rightX = pageW - 48;

  // Letterhead band
  doc.setFillColor(...PLUM_DEEP);
  doc.rect(0, 0, pageW, 108, 'F');
  doc.setFillColor(...GOLD);
  doc.rect(0, 108, pageW, 3, 'F');

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...GOLD);
  doc.text('ONE ABOVE ALL', marginX, 50);
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(233, 220, 214);
  doc.text('Handmade Pouches · Delhi, India', marginX, 68);
  if (order.seller_gstin) {
    doc.setFontSize(9);
    doc.text(`GSTIN: ${order.seller_gstin}`, marginX, 84);
  }

  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text('INVOICE', rightX, 44, { align: 'right' });
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(216, 196, 188);
  doc.text(order.order_code, rightX, 60, { align: 'right' });

  const statusColor = STATUS_COLORS[order.status] || STATUS_COLORS.Placed;
  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  const statusW = doc.getTextWidth(order.status) + 20;
  doc.setFillColor(...statusColor.bg);
  doc.roundedRect(rightX - statusW, 70, statusW, 20, 10, 10, 'F');
  doc.setTextColor(...statusColor.fg);
  doc.text(order.status, rightX - statusW / 2, 84, { align: 'center' });

  // Billed To / Order Info
  const colY = 150;
  doc.setFont('times', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text('BILLED TO', marginX, colY);
  doc.text('ORDER INFO', 320, colY);

  function fieldLine(x, y, label, value) {
    doc.setFont('times', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(`${label}:`, x, y);
    const labelW = doc.getTextWidth(`${label}: `);
    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...INK);
    doc.text(String(value), x + labelW, y);
  }

  const billedFields = [
    ['Name', order.address_name || order.user_name || ''],
    order.user_email ? ['Email', order.user_email] : null,
    ['Address', order.address_line],
    ['City', `${order.address_city} - ${order.address_pin}`],
    ['Phone', order.address_phone],
  ].filter(Boolean);
  billedFields.forEach(([label, value], i) => fieldLine(marginX, colY + 18 + i * 16, label, value));

  const orderInfoFields = [
    ['Date', new Date(order.placed_at).toLocaleString('en-IN')],
    ['Payment', order.payment_method || '—'],
  ];
  orderInfoFields.forEach(([label, value], i) => fieldLine(320, colY + 18 + i * 16, label, value));

  // Items table — shows HSN + per-line GST split when GST was charged on this order (real tax invoice);
  // falls back to a plain Item/Qty/Price/Amount table for older orders placed before GST was configured.
  const hasGst = Number(order.gst_amount) > 0;
  const tableStartY = colY + 18 + billedFields.length * 16 + 26;
  autoTable(doc, {
    startY: tableStartY,
    margin: { left: marginX, right: 48 },
    head: hasGst
      ? [['Item', 'HSN', 'Qty', 'Rate', 'Taxable Value', 'GST', 'Amount']]
      : [['Item', 'Qty', 'Price', 'Amount']],
    body: order.items.map((it) => (hasGst
      ? [
        it.product_name,
        it.hsn_code || '—',
        String(it.qty),
        fmt(it.unit_price),
        fmt(it.taxable_value),
        fmt((Number(it.cgst_amount) || 0) + (Number(it.sgst_amount) || 0) + (Number(it.igst_amount) || 0)),
        fmt(Number(it.taxable_value) + (Number(it.cgst_amount) || 0) + (Number(it.sgst_amount) || 0) + (Number(it.igst_amount) || 0)),
      ]
      : [it.product_name, String(it.qty), fmt(it.unit_price), fmt(it.line_total)]
    )),
    theme: 'striped',
    styles: { font: 'times', fontSize: 9.5, textColor: INK, cellPadding: 8, lineColor: [232, 218, 211], lineWidth: 0.5 },
    headStyles: { fillColor: PLUM, textColor: GOLD, fontStyle: 'bold', fontSize: 8.5, halign: 'left' },
    alternateRowStyles: { fillColor: CREAM },
    columnStyles: hasGst
      ? { 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' } }
      : { 1: { halign: 'center', cellWidth: 60 }, 2: { halign: 'right', cellWidth: 90 }, 3: { halign: 'right', cellWidth: 90 } },
  });

  // Tax summary — subtotal, discount, taxable value, CGST+SGST or IGST, delivery.
  let summaryY = doc.lastAutoTable.finalY + 18;
  const summaryRows = [
    ['Subtotal', fmt(order.items_subtotal ?? order.total_amount)],
    Number(order.discount_amount) > 0 ? ['First 100 Discount', `-${fmt(order.discount_amount)}`] : null,
    hasGst ? ['Taxable Value', fmt(order.taxable_value)] : null,
    hasGst && Number(order.cgst_total) > 0 ? ['CGST', fmt(order.cgst_total)] : null,
    hasGst && Number(order.sgst_total) > 0 ? ['SGST', fmt(order.sgst_total)] : null,
    hasGst && Number(order.igst_total) > 0 ? ['IGST', fmt(order.igst_total)] : null,
    ['Delivery', Number(order.delivery_fee) > 0 ? fmt(order.delivery_fee) : 'FREE'],
  ].filter(Boolean);

  doc.setFont('times', 'normal');
  doc.setFontSize(9.5);
  summaryRows.forEach(([label, value]) => {
    doc.setTextColor(...MUTED);
    doc.text(label, 340, summaryY);
    doc.setTextColor(...INK);
    doc.text(value, rightX, summaryY, { align: 'right' });
    summaryY += 15;
  });

  // Total, in a soft highlighted box
  const afterTableY = summaryY + 8;
  const totalText = `Total: ${fmt(order.total_amount)}`;
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  const totalW = doc.getTextWidth(totalText) + 32;
  doc.setFillColor(...CREAM);
  doc.setDrawColor(216, 196, 169);
  doc.setLineWidth(0.75);
  doc.roundedRect(rightX - totalW, afterTableY, totalW, 32, 8, 8, 'FD');
  doc.setTextColor(...PLUM_DEEP);
  doc.text(totalText, rightX - 16, afterTableY + 21, { align: 'right' });

  // Footer — sits right under the content, not pinned to the bottom of the page.
  const footerY = afterTableY + 70;
  doc.setDrawColor(232, 218, 211);
  doc.setLineWidth(0.75);
  doc.line(marginX, footerY, rightX, footerY);
  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text('Thank you for shopping with ONE ABOVE ALL — every pouch is handmade with care.', pageW / 2, footerY + 20, { align: 'center' });
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.text('oneaboveall.in  ·  +91 88828 78046  ·  hello@oneaboveall.com', pageW / 2, footerY + 36, { align: 'center' });

  doc.save(`Invoice-${order.order_code}.pdf`);
}
