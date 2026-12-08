import React, { useMemo, useState } from 'react';
import {
  ALL_BLOCKS,
  Color,
  describeBlock,
  DienesBlock,
  Shape,
  Size,
  Thickness,
} from '../types/dienes';
import { DienesBlockSvg } from './DienesBlockSvg';

interface BlockTrayProps {
  allowedIds?: string[];
  usedIds: Set<string>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  title?: string;
  compact?: boolean;
}

export const BlockTray: React.FC<BlockTrayProps> = ({
  allowedIds,
  usedIds,
  selectedId,
  onSelect,
  title = 'Bandeja de bloques lógicos',
  compact = false,
}) => {
  const [shapeFilter, setShapeFilter] = useState<Shape | 'all'>('all');
  const [colorFilter, setColorFilter] = useState<Color | 'all'>('all');
  const [sizeFilter, setSizeFilter] = useState<Size | 'all'>('all');
  const [thickFilter, setThickFilter] = useState<Thickness | 'all'>('all');
  const [hideUsed, setHideUsed] = useState(false);

  const pool = useMemo(() => {
    const allowedSet = allowedIds ? new Set(allowedIds) : null;
    return ALL_BLOCKS.filter((b) => {
      if (allowedSet && !allowedSet.has(b.id)) return false;
      if (shapeFilter !== 'all' && b.shape !== shapeFilter) return false;
      if (colorFilter !== 'all' && b.color !== colorFilter) return false;
      if (sizeFilter !== 'all' && b.size !== sizeFilter) return false;
      if (thickFilter !== 'all' && b.thickness !== thickFilter) return false;
      if (hideUsed && usedIds.has(b.id)) return false;
      return true;
    });
  }, [allowedIds, shapeFilter, colorFilter, sizeFilter, thickFilter, hideUsed, usedIds]);

  const totalPoolSize = allowedIds ? allowedIds.length : 48;
  const remainingCount = totalPoolSize - usedIds.size;

  const toggleOrSelect = (b: DienesBlock, isUsed: boolean) => {
    if (isUsed) return;
    onSelect(selectedId === b.id ? null : b.id);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div>
          <h3 className="font-bold text-slate-800 text-sm">{title}</h3>
          <p className="text-xs text-slate-500">
            Disponibles: <strong>{Math.max(0, remainingCount)}</strong> de {totalPoolSize} · Filtra por los 4 descriptores y haz clic o arrastra una pieza al tablero
          </p>
        </div>
        <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={hideUsed}
            onChange={(e) => setHideUsed(e.target.checked)}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          Ocultar colocadas
        </label>
      </div>

      {/* Filtros rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-3 text-xs">
        <select
          aria-label="Filtrar por forma"
          value={shapeFilter}
          onChange={(e) => setShapeFilter(e.target.value as Shape | 'all')}
          className="border border-slate-200 rounded-lg px-2 py-1 bg-slate-50 text-slate-700"
        >
          <option value="all">Forma: todas</option>
          <option value="cuadrado">Cuadrado</option>
          <option value="rectangulo">Rectángulo</option>
          <option value="triangulo">Triángulo</option>
          <option value="circulo">Círculo</option>
        </select>
        <select
          aria-label="Filtrar por color"
          value={colorFilter}
          onChange={(e) => setColorFilter(e.target.value as Color | 'all')}
          className="border border-slate-200 rounded-lg px-2 py-1 bg-slate-50 text-slate-700"
        >
          <option value="all">Color: todos</option>
          <option value="rojo">Rojo</option>
          <option value="azul">Azul</option>
          <option value="amarillo">Amarillo</option>
        </select>
        <select
          aria-label="Filtrar por tamaño"
          value={sizeFilter}
          onChange={(e) => setSizeFilter(e.target.value as Size | 'all')}
          className="border border-slate-200 rounded-lg px-2 py-1 bg-slate-50 text-slate-700"
        >
          <option value="all">Tamaño: todos</option>
          <option value="grande">Grande</option>
          <option value="pequeno">Pequeño</option>
        </select>
        <select
          aria-label="Filtrar por grosor"
          value={thickFilter}
          onChange={(e) => setThickFilter(e.target.value as Thickness | 'all')}
          className="border border-slate-200 rounded-lg px-2 py-1 bg-slate-50 text-slate-700"
        >
          <option value="all">Grosor: todos</option>
          <option value="grueso">Grueso</option>
          <option value="fino">Delgado</option>
        </select>
      </div>

      {/* Rejilla de bloques */}
      <div
        className={`grid gap-1.5 ${
          compact
            ? 'grid-cols-6 sm:grid-cols-8 md:grid-cols-12'
            : 'grid-cols-6 sm:grid-cols-8 md:grid-cols-12'
        } max-h-60 overflow-y-auto p-1`}
      >
        {pool.map((b) => {
          const isUsed = usedIds.has(b.id);
          const isSel = selectedId === b.id;
          return (
            <button
              key={b.id}
              type="button"
              disabled={isUsed}
              draggable={!isUsed}
              onDragStart={(e) => {
                if (isUsed) return;
                e.dataTransfer.setData('text/plain', b.id);
                onSelect(b.id);
              }}
              onClick={() => toggleOrSelect(b, isUsed)}
              title={describeBlock(b) + (isUsed ? ' (ya colocada)' : '')}
              className={`group relative flex items-center justify-center rounded-lg border p-1 transition ${
                isUsed
                  ? 'bg-slate-100 border-slate-200 opacity-30 cursor-not-allowed'
                  : isSel
                  ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-500 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 cursor-grab active:cursor-grabbing'
              }`}
            >
              <DienesBlockSvg block={b} sizePx={36} />
            </button>
          );
        })}
        {pool.length === 0 && (
          <div className="col-span-full py-4 text-center text-xs text-slate-400">
            No hay bloques con esa combinación de filtros.
          </div>
        )}
      </div>
    </div>
  );
};
