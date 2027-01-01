import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';

const fmt = (n) => `Rs. ${Number(n).toLocaleString('en-IN')}`;

const PLUM = [91, 42, 58];
const PLUM_DEEP = [57, 20, 32];
const GOLD = [233, 201, 138];
const INK = [43, 28, 32];
const MUTED = [138, 120, 114];
const CREAM = [251, 244, 238];
const LINE = [232, 218, 211];

// Same palette as .status-badge .s-* in style.css, so the PDF badge matches the site.
const STATUS_COLORS = {
  Placed: { bg: [233, 226, 216], fg: [110, 90, 58] },
  Confirmed: { bg: [220, 228, 240], fg: [51, 73, 122] },
  Shipped: { bg: [240, 220, 234], fg: [122, 59, 100] },
  'Out for Delivery': { bg: [232, 213, 168], fg: [110, 78, 23] },
  Delivered: { bg: [220, 234, 223], fg: [63, 94, 73] },
  Cancelled: { bg: [243, 215, 215], fg: [138, 48, 48] },
};

const SELLER = {
  name: 'ONE ABOVE ALL',
  line1: 'Rajiv Nagar Extension, Begumpur',
  line2: 'New Delhi, Delhi - 110086, India',
  phone: '+91 88828 78046',
  email: 'hello@oneaboveall.com',
};

/** Fetches a same-origin image and returns it as a data URL — avoids the canvas-taint issues addImage(url) directly can hit. */
async function loadImageDataUrl(url) {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Builds and downloads a real PDF invoice for an order — used by both the
 * customer "My Orders" detail page and the admin order detail page, so the
 * layout only needs to live in one place. Styled like a standard Indian
 * e-commerce tax invoice (Sold By / Billing & Shipping boxes, HSN + GST
 * breakup, QR code) rather than a plain receipt.
 */
export async function downloadInvoicePdf(order) {
  const [logoDataUrl, qrDataUrl] = await Promise.all([
    loadImageDataUrl('/images/logo/logoo.png').catch(() => null),
    QRCode.toDataURL(
      `ONE ABOVE ALL\nOrder: ${order.order_code}\nTotal: Rs.${order.total_amount}\nStatus: ${order.status}`,
      { margin: 0, width: 240, color: { dark: '#39141f', light: '#ffffff00' } }
    ).catch(() => null),
  ]);

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const marginX = 48;
  const rightX = pageW - 48;

  // Letterhead band
  doc.setFillColor(...PLUM_DEEP);
  doc.rect(0, 0, pageW, 100, 'F');
  doc.setFillColor(...GOLD);
  doc.rect(0, 100, pageW, 3, 'F');

  // logoo.png is a wide 1593x645 wordmark, not a square — forcing it into a
  // 52x52 box crushed/distorted it, so draw it at its real aspect ratio instead.
  const LOGO_H = 44;
  const LOGO_W = LOGO_H * (1593 / 645);
  if (logoDataUrl) {
    try { doc.addImage(logoDataUrl, 'PNG', marginX, 28, LOGO_W, LOGO_H); } catch { /* corrupt/unsupported image — fall through to text-only header */ }
  }
  const titleX = logoDataUrl ? marginX + LOGO_W + 14 : marginX;
  doc.setFont('times', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(...GOLD);
  doc.text('ONE ABOVE ALL', titleX, 46);
  doc.setFont('times', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(233, 220, 214);
  doc.text('Handmade Pouches · Delhi, India', titleX, 62);
  if (order.seller_gstin) {
    doc.text(`GSTIN: ${order.seller_gstin}`, titleX, 76);
  }

  doc.setFont('times', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(255, 255, 255);
  doc.text('TAX INVOICE', rightX, 38, { align: 'right' });
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(216, 196, 188);
  doc.text(order.order_code, rightX, 54, { align: 'right' });

  const statusColor = STATUS_COLORS[order.status] || STATUS_COLORS.Placed;
  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  const statusW = doc.getTextWidth(order.status) + 20;
  doc.setFillColor(...statusColor.bg);
  doc.roundedRect(rightX - statusW, 64, statusW, 20, 10, 10, 'F');
  doc.setTextColor(...statusColor.fg);
  doc.text(order.status, rightX - statusW / 2, 78, { align: 'center' });

  // Order meta strip
  const metaY = 128;
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  const metaCols = [
    ['Order Date', new Date(order.placed_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })],
    ['Invoice No.', `INV-${order.order_code}`],
    ['Payment Mode', order.payment_method || '—'],
  ];
  const metaColW = (pageW - 2 * marginX) / metaCols.length;
  metaCols.forEach(([label, value], i) => {
    const x = marginX + i * metaColW;
    doc.setFont('times', 'bold');
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), x, metaY);
    doc.setFont('times', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...INK);
    doc.text(String(value), x, metaY + 16);
    doc.setFontSize(8.5);
  });

  // Sold By / Billing & Shipping boxes
  const boxY = metaY + 32;
  const boxH = 108;
  const boxW = (pageW - 2 * marginX - 20) / 2;
  doc.setFillColor(...CREAM);
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.75);
  doc.roundedRect(marginX, boxY, boxW, boxH, 8, 8, 'FD');
  doc.roundedRect(marginX + boxW + 20, boxY, boxW, boxH, 8, 8, 'FD');

  function boxHeading(x, y, text) {
    doc.setFont('times', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...PLUM);
    doc.text(text.toUpperCase(), x, y);
  }
  function boxLine(x, y, text) {
    doc.setFont('times', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...INK);
    doc.text(String(text), x, y, { maxWidth: boxW - 32 });
  }

  // Sold By (seller)
  boxHeading(marginX + 16, boxY + 20, 'Sold By');
  boxLine(marginX + 16, boxY + 38, SELLER.name);
  boxLine(marginX + 16, boxY + 54, SELLER.line1);
  boxLine(marginX + 16, boxY + 68, SELLER.line2);
  boxLine(marginX + 16, boxY + 86, order.seller_gstin ? `GSTIN: ${order.seller_gstin}` : SELLER.phone);

  // Billing & Shipping (customer)
  const custX = marginX + boxW + 20 + 16;
  boxHeading(custX, boxY + 20, 'Billing & Shipping Address');
  boxLine(custX, boxY + 38, order.address_name || order.user_name || '');
  boxLine(custX, boxY + 54, order.address_line || '');
  boxLine(custX, boxY + 70, `${order.address_city || ''}${order.address_state ? ', ' + order.address_state : ''} - ${order.address_pin || ''}`);
  boxLine(custX, boxY + 86, order.address_phone || '');

  // Items table — shows HSN + per-line GST split when GST was charged on this order (real tax invoice);
  // falls back to a plain Item/Qty/Price/Amount table for older orders placed before GST was configured.
  const hasGst = Number(order.gst_amount) > 0;
  const isIntraState = Number(order.cgst_total) > 0;
  const tableStartY = boxY + boxH + 24;
  autoTable(doc, {
    startY: tableStartY,
    margin: { left: marginX, right: 48 },
    head: hasGst
      ? (isIntraState
        ? [['Item', 'HSN', 'Qty', 'Rate', 'Taxable Value', 'CGST', 'SGST', 'Amount']]
        : [['Item', 'HSN', 'Qty', 'Rate', 'Taxable Value', 'IGST', 'Amount']])
      : [['Item', 'Qty', 'Price', 'Amount']],
    body: order.items.map((it) => {
      if (!hasGst) return [it.product_name, String(it.qty), fmt(it.unit_price), fmt(it.line_total)];
      const cgst = Number(it.cgst_amount) || 0;
      const sgst = Number(it.sgst_amount) || 0;
      const igst = Number(it.igst_amount) || 0;
      const amount = Number(it.taxable_value) + cgst + sgst + igst;
      return isIntraState
        ? [it.product_name, it.hsn_code || '—', String(it.qty), fmt(it.unit_price), fmt(it.taxable_value), fmt(cgst), fmt(sgst), fmt(amount)]
        : [it.product_name, it.hsn_code || '—', String(it.qty), fmt(it.unit_price), fmt(it.taxable_value), fmt(igst), fmt(amount)];
    }),
    theme: 'striped',
    styles: { font: 'times', fontSize: 9.5, textColor: INK, cellPadding: 8, lineColor: LINE, lineWidth: 0.5 },
    headStyles: { fillColor: PLUM, textColor: GOLD, fontStyle: 'bold', fontSize: 8.5, halign: 'left' },
    alternateRowStyles: { fillColor: CREAM },
    columnStyles: hasGst
      ? (isIntraState
        ? { 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' } }
        : { 2: { halign: 'center' }, 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' } })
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
  const totalBoxY = summaryY + 8;
  const totalText = `Total: ${fmt(order.total_amount)}`;
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  const totalW = doc.getTextWidth(totalText) + 32;
  doc.setFillColor(...CREAM);
  doc.setDrawColor(216, 196, 169);
  doc.setLineWidth(0.75);
  doc.roundedRect(rightX - totalW, totalBoxY, totalW, 32, 8, 8, 'FD');
  doc.setTextColor(...PLUM_DEEP);
  doc.text(totalText, rightX - 16, totalBoxY + 21, { align: 'right' });

  // QR code + signature row
  const qrRowY = totalBoxY + 56;
  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', marginX, qrRowY, 60, 60);
    doc.setFont('times', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text('Scan to verify order', marginX, qrRowY + 72);
  }
  doc.setFont('times', 'italic');
  doc.setFontSize(9.5);
  doc.setTextColor(...INK);
  doc.text('For ONE ABOVE ALL', rightX, qrRowY + 42, { align: 'right' });
  doc.setFont('times', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text('Authorised Signatory (computer-generated, no signature required)', rightX, qrRowY + 56, { align: 'right' });

  // Footer — sits right under the content, not pinned to the bottom of the page.
  const footerY = qrRowY + 90;
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.75);
  doc.line(marginX, footerY, rightX, footerY);
  doc.setFont('times', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text('Thank you for shopping with ONE ABOVE ALL — every pouch is handmade with care.', pageW / 2, footerY + 20, { align: 'center' });
  doc.setFont('times', 'normal');
  doc.setFontSize(8.5);
  doc.text(`oneaboveall.in  ·  ${SELLER.phone}  ·  ${SELLER.email}`, pageW / 2, footerY + 36, { align: 'center' });

  doc.save(`Invoice-${order.order_code}.pdf`);
}
