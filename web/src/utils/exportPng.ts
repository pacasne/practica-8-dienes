import { DienesBlock } from '../types/dienes';

const FILL_MAP: Record<DienesBlock['color'], string> = {
  rojo: '#EF2323',
  azul: '#4F63FF',
  amarillo: '#FFE838',
};

export function svgBlockSnippet(
  b: DienesBlock,
  cx: number,
  cy: number,
  unit = 30
): string {
  const fill = FILL_MAP[b.color];
  const scale = b.size === 'grande' ? 1.0 : 0.52;
  const sw = b.thickness === 'grueso' ? Math.max(2.6, unit * 0.115) : Math.max(0.95, unit * 0.032);
  const stroke = '#111827';
  const s = unit * scale;

  if (b.shape === 'cuadrado') {
    const w = s * 0.86;
    return `<rect x="${(cx - w / 2).toFixed(2)}" y="${(cy - w / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${w.toFixed(2)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}"/>`;
  }
  if (b.shape === 'rectangulo') {
    const w = s * 1.18;
    const h = s * 0.68;
    return `<rect x="${(cx - w / 2).toFixed(2)}" y="${(cy - h / 2).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}"/>`;
  }
  if (b.shape === 'circulo') {
    const r = s * 0.45;
    return `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${r.toFixed(2)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}"/>`;
  }
  const side = s * 1.02;
  const h = side * (Math.sqrt(3) / 2);
  const topY = cy - h * 0.56;
  const botY = cy + h * 0.44;
  return `<polygon points="${cx.toFixed(2)},${topY.toFixed(2)} ${(cx - side / 2).toFixed(2)},${botY.toFixed(2)} ${(cx + side / 2).toFixed(2)},${botY.toFixed(2)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}" stroke-linejoin="round"/>`;
}

export async function downloadSvgAsPng(
  svgString: string,
  filename: string,
  scale = 2
): Promise<void> {
  const wM = svgString.match(/\bwidth="(\d+(?:\.\d+)?)"/);
  const hM = svgString.match(/\bheight="(\d+(?:\.\d+)?)"/);
  const width = wM ? Number(wM[1]) : 800;
  const height = hM ? Number(hM[1]) : 500;

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
