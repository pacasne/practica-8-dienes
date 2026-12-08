import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, RotateCcw, AlertCircle } from 'lucide-react';
import { ALL_BLOCKS, describeBlock, getBlock } from '../../types/dienes';
import { usePersistedState } from '../../hooks/usePersistedState';
import {
  computeMatrix85FromIds,
  Grid85ValidationResult,
  validateGrid85,
} from '../../logic/validators';
import { DienesBlockSvg } from '../DienesBlockSvg';
import { BlockTray } from '../BlockTray';
import { downloadSvgAsPng, svgBlockSnippet } from '../../utils/exportPng';

type Mode85 = 'manual' | 'explore';

const EMPTY_5 = (): (string | null)[] => Array(5).fill(null);
const EMPTY_MATRIX = (): (number | null)[][] =>
  Array.from({ length: 5 }, () => Array(5).fill(null));

const TOP_LETTERS = ['A', 'B', 'C', 'D', 'E'];
const LEFT_LETTERS = ['a', 'b', 'c', 'd', 'e'];

export const Activity85: React.FC = () => {
  const [mode, setMode] = usePersistedState<Mode85>('85_mode', 'manual');
  const [topIds, setTopIds] = usePersistedState<(string | null)[]>('85_top', EMPTY_5());
  const [leftIds, setLeftIds] = usePersistedState<(string | null)[]>('85_left', EMPTY_5());
  const [userNums, setUserNums] = usePersistedState<(number | null)[][]>(
    '85_nums',
    EMPTY_MATRIX()
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<Grid85ValidationResult | null>(null);

  const usedIds = useMemo(() => {
    const s = new Set<string>();
    topIds.forEach((id) => {
      if (id) s.add(id);
    });
    leftIds.forEach((id) => {
      if (id) s.add(id);
    });
    return s;
  }, [topIds, leftIds]);

  const setTopSlot = (idx: number, blockId: string | null) => {
    setCheckResult(null);
    if (blockId) {
      const b = getBlock(blockId);
      if (b && b.size !== 'grande') {
        // Solo aceptamos bloques grandes arriba (A-E)
        return;
      }
    }
    setTopIds((prev) => {
      const next = [...prev];
      if (blockId) {
        const old = next.indexOf(blockId);
        if (old !== -1 && old !== idx) next[old] = null;
      }
      next[idx] = blockId;
      return next;
    });
    if (blockId && selectedId === blockId) setSelectedId(null);
  };

  const setLeftSlot = (idx: number, blockId: string | null) => {
    setCheckResult(null);
    if (blockId) {
      const b = getBlock(blockId);
      if (b && b.size !== 'pequeno') {
        // Solo aceptamos bloques pequeños a la izquierda (a-e)
        return;
      }
    }
    setLeftIds((prev) => {
      const next = [...prev];
      if (blockId) {
        const old = next.indexOf(blockId);
        if (old !== -1 && old !== idx) next[old] = null;
      }
      next[idx] = blockId;
      return next;
    });
    if (blockId && selectedId === blockId) setSelectedId(null);
  };

  const setCellNumber = (r: number, c: number, raw: string) => {
    setCheckResult(null);
    const trimmed = raw.trim();
    const val = trimmed === '' ? null : Number(trimmed);
    if (val !== null && (!Number.isInteger(val) || val < 0 || val > 4)) return;
    setUserNums((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? val : v)) : row))
    );
  };

  const liveExplore = useMemo(
    () => computeMatrix85FromIds(topIds, leftIds),
    [topIds, leftIds]
  );

  const handleReset = () => {
    setCheckResult(null);
    setSelectedId(null);
    setTopIds(EMPTY_5());
    setLeftIds(EMPTY_5());
    setUserNums(EMPTY_MATRIX());
  };

  const handleCheck = () => {
    setCheckResult(validateGrid85(topIds, leftIds, userNums, mode));
  };

  // Filtrar la bandeja visualmente si hay slot o dejar libre seleccionando grandes/pequeños
  const allowedIds = useMemo(() => ALL_BLOCKS.map((b) => b.id), []);

  const handleExportPng = async () => {
    const startX = 128;
    const startY = 114;
    const stepX = 96;
    const stepY = 58;
    const w = startX + stepX * 4 + 72;
    const h = startY + stepY * 4 + 62;
    const matToDraw = mode === 'explore' ? liveExplore.matrix : userNums;
    const sumToDraw =
      mode === 'explore'
        ? liveExplore.total
        : userNums.flat().every((x) => x !== null)
        ? userNums.flat().reduce<number>((a, b) => a + (b ?? 0), 0)
        : null;

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#FFFBEB"/>
      <text x="${w / 2}" y="22" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Práctica 8 · Actividad 8.5 (Tapete 5×5 · Figura 8.6a)</text>`;

    for (let r = 0; r < 5; r++) {
      const y = startY + r * stepY;
      svg += `<line x1="76" y1="${y}" x2="${startX + 4 * stepX}" y2="${y}" stroke="#64748B" stroke-width="1.6"/>`;
    }
    for (let c = 0; c < 5; c++) {
      const x = startX + c * stepX;
      svg += `<line x1="${x}" y1="64" x2="${x}" y2="${startY + 4 * stepY}" stroke="#64748B" stroke-width="1.6"/>`;
    }
    topIds.forEach((id, c) => {
      const x = startX + c * stepX;
      svg += `<text x="${x}" y="42" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#1E293B">${TOP_LETTERS[c]}</text>`;
      const b = getBlock(id);
      if (b) svg += svgBlockSnippet(b, x, 64, 28);
    });
    leftIds.forEach((id, r) => {
      const y = startY + r * stepY;
      svg += `<text x="24" y="${y + 5}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700" fill="#1E293B">${LEFT_LETTERS[r]}</text>`;
      const b = getBlock(id);
      if (b) svg += svgBlockSnippet(b, 62, y, 28);
    });
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const x = startX + c * stepX;
        const y = startY + r * stepY;
        const v = matToDraw[r][c];
        svg += `<circle cx="${x}" cy="${y}" r="16" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>`;
        if (v !== null) {
          svg += `<text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#0F172A">${v}</text>`;
        }
      }
    }
    if (sumToDraw !== null) {
      svg += `<text x="${w / 2}" y="${h - 14}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Suma total de los 25 círculos: ${sumToDraw}</text>`;
    }
    svg += `</svg>`;
    await downloadSvgAsPng(svg, `practica8_actividad_8_5_${mode}.png`);
  };

  const selectedBlock = getBlock(selectedId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('manual');
              setCheckResult(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === 'manual'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Apartado d · Modo Manual (escribe los 25 números)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('explore');
              setCheckResult(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === 'explore'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Apartado e.iii · Exploración (cálculo en vivo)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCheck}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Comprobar
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-white hover:bg-slate-900"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar PNG
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reiniciar
          </button>
        </div>
      </div>

      <div className="bg-blue-50/70 border border-blue-200 rounded-xl px-4 py-2.5 text-xs text-blue-950 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold">Actividad 8.5 (Figura 8.6a / 7.6a):</span> Coloca 5 bloques{' '}
          <strong>grandes</strong> en A–E y 5 bloques <strong>pequeños</strong> en a–e.{' '}
          {mode === 'manual'
            ? 'Introduce el número de diferencias (1 a 4) en cada uno de los 25 círculos y pulsa «Comprobar».'
            : 'Experimenta cambiando los 10 bloques para maximizar la suma total (cálculo en tiempo real).'}
        </div>
        {mode === 'explore' && (
          <div className="flex items-center gap-2">
            <span className="font-semibold bg-white px-2.5 py-1 rounded-full border border-blue-200 text-blue-800">
              Máximo: {liveExplore.maxVal ?? '—'}
            </span>
            <span className="font-bold bg-amber-100 px-3 py-1 rounded-full border border-amber-300 text-amber-950">
              Suma total: {liveExplore.total ?? '—'}
            </span>
          </div>
        )}
      </div>

      {selectedBlock && (
        <div className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
          Pieza seleccionada: <strong>{describeBlock(selectedBlock)}</strong> —{' '}
          {selectedBlock.size === 'grande'
            ? 'solo puedes colocarla arriba (posiciones A–E).'
            : 'solo puedes colocarla a la izquierda (posiciones a–e).'}
        </div>
      )}

      {checkResult && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
            checkResult.isValid
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          {checkResult.isValid ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <p className="font-semibold">{checkResult.summary}</p>
        </div>
      )}

      {/* Tapete 5x5 */}
      <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 shadow-sm overflow-x-auto">
        <div className="min-w-[540px] max-w-[660px] mx-auto">
          {/* Cabecera A-E */}
          <div className="grid grid-cols-6 gap-2 items-center mb-3">
            <div className="text-[11px] font-bold text-slate-500 text-center">
              Pequeños ↓ \ Grandes →
            </div>
            {topIds.map((id, c) => {
              const b = getBlock(id);
              const canDropHere = !selectedBlock || selectedBlock.size === 'grande';
              return (
                <button
                  key={c}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dropped = e.dataTransfer.getData('text/plain');
                    if (dropped) setTopSlot(c, dropped);
                  }}
                  onClick={() => {
                    if (selectedId) setTopSlot(c, selectedId);
                    else if (b) setTopSlot(c, null);
                  }}
                  title={
                    b
                      ? `${TOP_LETTERS[c]}: ${describeBlock(b)} (clic para quitar)`
                      : `Posición ${TOP_LETTERS[c]} (bloque GRANDE)`
                  }
                  className={`h-16 rounded-xl border-2 flex flex-col items-center justify-center transition ${
                    selectedId && canDropHere
                      ? 'border-dashed border-blue-500 bg-blue-50'
                      : b
                      ? 'border-slate-300 bg-white hover:border-rose-400'
                      : 'border-dashed border-slate-300 bg-white/80 hover:border-slate-400'
                  }`}
                >
                  <span className="text-[10px] font-bold text-slate-400">{TOP_LETTERS[c]}</span>
                  {b ? (
                    <DienesBlockSvg block={b} sizePx={36} />
                  ) : (
                    <span className="text-[10px] text-slate-400">Grande</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 5 Filas a-e */}
          <div className="space-y-2.5">
            {leftIds.map((id, r) => {
              const b = getBlock(id);
              const canDropLeft = !selectedBlock || selectedBlock.size === 'pequeno';
              return (
                <div key={r} className="grid grid-cols-6 gap-2 items-center">
                  <button
                    type="button"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const dropped = e.dataTransfer.getData('text/plain');
                      if (dropped) setLeftSlot(r, dropped);
                    }}
                    onClick={() => {
                      if (selectedId) setLeftSlot(r, selectedId);
                      else if (b) setLeftSlot(r, null);
                    }}
                    title={
                      b
                        ? `${LEFT_LETTERS[r]}: ${describeBlock(b)} (clic para quitar)`
                        : `Posición ${LEFT_LETTERS[r]} (bloque PEQUEÑO)`
                    }
                    className={`h-14 rounded-xl border-2 flex items-center justify-center gap-1.5 px-1 transition ${
                      selectedId && canDropLeft
                        ? 'border-dashed border-blue-500 bg-blue-50'
                        : b
                        ? 'border-slate-300 bg-white hover:border-rose-400'
                        : 'border-dashed border-slate-300 bg-white/80 hover:border-slate-400'
                    }`}
                  >
                    <span className="text-[11px] font-bold text-slate-500">
                      {LEFT_LETTERS[r]}
                    </span>
                    {b ? (
                      <DienesBlockSvg block={b} sizePx={32} />
                    ) : (
                      <span className="text-[10px] text-slate-400">Peq.</span>
                    )}
                  </button>

                  {Array.from({ length: 5 }, (_, c) => {
                    const cellStatus = checkResult?.cells[r]?.[c];
                    const exploreVal = liveExplore.matrix[r][c];
                    const val = mode === 'explore' ? exploreVal : userNums[r][c];

                    return (
                      <div key={c} className="flex items-center justify-center">
                        {mode === 'explore' ? (
                          <div
                            className={`w-11 h-11 rounded-full border-2 flex items-center justify-center text-sm font-bold shadow-xs ${
                              val === 4
                                ? 'bg-emerald-100 border-emerald-600 text-emerald-900'
                                : val === 3
                                ? 'bg-amber-100 border-amber-500 text-amber-900'
                                : val !== null
                                ? 'bg-white border-slate-700 text-slate-900'
                                : 'bg-white/70 border-slate-300 text-slate-300'
                            }`}
                          >
                            {val ?? '·'}
                          </div>
                        ) : (
                          <input
                            type="number"
                            min={1}
                            max={4}
                            aria-label={`Diferencias ${LEFT_LETTERS[r]}-${TOP_LETTERS[c]}`}
                            value={val === null ? '' : val}
                            onChange={(e) => setCellNumber(r, c, e.target.value)}
                            placeholder="?"
                            className={`w-11 h-11 rounded-full border-2 text-center text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                              cellStatus?.ok === true
                                ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                                : cellStatus?.ok === false
                                ? 'bg-rose-50 border-rose-600 text-rose-900'
                                : 'bg-white border-slate-700 text-slate-900'
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <BlockTray
        allowedIds={allowedIds}
        usedIds={usedIds}
        selectedId={selectedId}
        onSelect={setSelectedId}
        title="Bandeja de 48 bloques (usa los filtros Grande / Pequeño para colocar bordes)"
      />
    </div>
  );
};
