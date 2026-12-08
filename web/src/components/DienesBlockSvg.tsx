import React from 'react';
import { DienesBlock } from '../types/dienes';

const FILL_MAP: Record<DienesBlock['color'], string> = {
  rojo: '#EF2323',
  azul: '#4F63FF',
  amarillo: '#FFE838',
};

interface Props {
  block: DienesBlock;
  sizePx?: number;
  className?: string;
}

export const DienesBlockSvg: React.FC<Props> = ({
  block,
  sizePx = 40,
  className = '',
}) => {
  const unit = 32;
  const cx = 24;
  const cy = 24;
  const scale = block.size === 'grande' ? 1.0 : 0.52;
  const s = unit * scale;
  const sw = block.thickness === 'grueso' ? 3.8 : 1.1;
  const fill = FILL_MAP[block.color];
  const stroke = '#111827';

  let shapeEl: React.ReactNode;
  if (block.shape === 'cuadrado') {
    const w = s * 0.86;
    shapeEl = (
      <rect
        x={cx - w / 2}
        y={cy - w / 2}
        width={w}
        height={w}
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="miter"
      />
    );
  } else if (block.shape === 'rectangulo') {
    const w = s * 1.18;
    const h = s * 0.68;
    shapeEl = (
      <rect
        x={cx - w / 2}
        y={cy - h / 2}
        width={w}
        height={h}
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="miter"
      />
    );
  } else if (block.shape === 'circulo') {
    const r = s * 0.45;
    shapeEl = (
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
      />
    );
  } else {
    const side = s * 1.02;
    const h = side * (Math.sqrt(3) / 2);
    const topY = cy - h * 0.56;
    const botY = cy + h * 0.44;
    const points = `${cx},${topY} ${cx - side / 2},${botY} ${cx + side / 2},${botY}`;
    shapeEl = (
      <polygon
        points={points}
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      width={sizePx}
      height={sizePx}
      className={className}
      aria-hidden="true"
    >
      {shapeEl}
    </svg>
  );
};
