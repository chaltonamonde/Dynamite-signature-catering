import { formatKES, getBalanceDueDate } from '../config/config';

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

/**
 * Generates and downloads a branded cream-and-gold Dynamite Signature PNG receipt card
 * so clients can save or attach their visual receipt directly in WhatsApp.
 */
export function downloadVisualReceiptPng({
  refNumber = '',
  clientName = '',
  phone = '',
  subtitle = '',
  dateLabel = '',
  method = '',
  status = '',
  transactionRef = '',
  lineItems = [],
  totalAmount = 0,
  amountPaid = 0,
  remainingBalance = 0,
  dueDate = '',
}) {
  if (typeof document === 'undefined') return false;

  const width = 960;
  const baseHeight = 980;
  const extraRows = Math.max(0, lineItems.length - 3) * 58;
  const height = Math.min(1680, baseHeight + extraRows);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  // Cream background
  ctx.fillStyle = '#FAF5EC';
  ctx.fillRect(0, 0, width, height);

  // Double gold borders
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, width - 48, height - 48);
  ctx.strokeStyle = '#E6D9BC';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Header Crest Circle
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(106, 108, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#2A2118';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('D', 106, 120);

  // Brand Title
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8A6A1F';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('DYNAMITE SIGNATURE CATERING & CULINARY EXPERIENCES', 166, 92);

  ctx.fillStyle = '#2A2118';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('Official Payment Receipt', 166, 130);

  // Verification Pill top-right
  ctx.fillStyle = '#2A2118';
  ctx.beginPath();
  ctx.roundRect(width - 252, 76, 192, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#FAF5EC';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(status || 'RECORDED').toUpperCase(), width - 156, 104);

  // Divider
  ctx.strokeStyle = '#E6D9BC';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 174);
  ctx.lineTo(width - 64, 174);
  ctx.stroke();

  // Reference & Client Box
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(64, 200, width - 128, 175, 16);
  ctx.fill();
  ctx.strokeStyle = '#E6D9BC';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#8A6A1F';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('REFERENCE NUMBER', 92, 236);
  ctx.fillStyle = '#2A2118';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(refNumber || 'DSC-TICKET', 92, 270);

  ctx.fillStyle = '#4A3D2C';
  ctx.font = '18px sans-serif';
  ctx.fillText(`Client: ${clientName || 'Valued Guest'}${phone ? ` (${phone})` : ''}`, 92, 312);
  if (subtitle) {
    wrapCanvasText(ctx, subtitle, 92, 344, width - 420, 24);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#8A6A1F';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('ISSUED DATE', width - 92, 236);
  ctx.fillStyle = '#2A2118';
  ctx.font = '18px sans-serif';
  ctx.fillText(dateLabel || new Date().toLocaleDateString('en-KE'), width - 92, 266);

  // Line items header
  let y = 420;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8A6A1F';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('ITEMIZED BREAKDOWN', 64, y);
  y += 20;

  ctx.strokeStyle = '#E6D9BC';
  ctx.beginPath();
  ctx.moveTo(64, y);
  ctx.lineTo(width - 64, y);
  ctx.stroke();
  y += 34;

  for (const item of lineItems.slice(0, 10)) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2A2118';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(String(item.label || '').slice(0, 48), 64, y);

    if (item.meta) {
      ctx.fillStyle = '#4A3D2C';
      ctx.font = '15px sans-serif';
      ctx.fillText(String(item.meta).slice(0, 56), 64, y + 22);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = '#2A2118';
    ctx.font = 'bold 19px monospace';
    ctx.fillText(formatKES(item.amount || 0), width - 64, y + 6);
    y += item.meta ? 58 : 44;
  }

  // Settlement Summary Box
  y += 16;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(64, y, width - 128, 195, 16);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#4A3D2C';
  ctx.font = '18px sans-serif';
  ctx.fillText(`Channel: ${method || 'M-Pesa / Verified Channel'}`, 92, y + 42);
  if (transactionRef) {
    ctx.fillStyle = '#8A6A1F';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(`Transaction Code: ${transactionRef}`, 92, y + 72);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#4A3D2C';
  ctx.font = '17px sans-serif';
  ctx.fillText(`Total Value: ${formatKES(totalAmount)}`, width - 92, y + 42);

  ctx.fillStyle = '#2A2118';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(`Paid / Recorded: ${formatKES(amountPaid)}`, width - 92, y + 122);

  if (remainingBalance > 0) {
    ctx.fillStyle = '#8A6A1F';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(
      `Balance Due: ${formatKES(remainingBalance)}${dueDate ? ` (by ${getBalanceDueDate(dueDate)})` : ''}`,
      width - 92,
      y + 160
    );
  } else {
    ctx.fillStyle = '#127D3B';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('SETTLED IN FULL — KES 0 BALANCE', width - 92, y + 160);
  }

  // Footer note
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8A6A1F';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(
    'Exceptional Food. Explosive Experiences.  ·  Nairobi, Kenya  ·  +254 763 645 179',
    width / 2,
    height - 56
  );

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `Dynamite-Receipt-${refNumber || 'Official'}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  return true;
}

