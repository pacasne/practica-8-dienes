import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, RotateCcw, AlertCircle } from 'lucide-react';
import { describeBlock, getBlock, SUBSET_84_12_IDS } from '../../types/dienes';
import { usePersistedState } from '../../hooks/usePersistedState';
import { Grid84ValidationResult, validateGrid84 } from '../../logic/validators';
import { DienesBlockSvg } from '../DienesBlockSvg';
import { BlockTray } from '../BlockTray';
import { downloadSvgAsPng, svgBlockSnippet } from '../../utils/exportPng';

type Mode84 = 'a' | 'b';

const EMPTY_12 = (): (string | null)[] => Array(12).fill(null);

export const Activity84: React.FC = () => {
  const [mode, setMode] = usePersistedState<Mode84>('84_mode', 'a');
  const [cells, setCells] = usePersistedState<(string | null)[]>('84_cells', EMPTY_12());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<Grid84ValidationResult | null>(null);

  const usedIds = useMemo(() => {
    const s = new Set<string>();
    cells.forEach((id) => {
      if (id) s.add(id);
    });
    return s;
  }, [cells]);

  const setCell = (idx: number, blockId: string | null) => {
    setCheckResult(null);
    setCells((prev) => {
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

  const handleReset = () => {
    setCheckResult(null);
    setSelectedId(null);
    setCells(EMPTY_12());
  };

  const handleCheck = () => {
    setCheckResult(validateGrid84(cells, mode === 'b'));
  };

  const arrowById = useMemo(() => {
    const m = new Map<string, boolean | null>();
    if (!checkResult) return m;
    checkResult.arrows.forEach((a) => m.set(a.id, a.ok));
    return m;
  }, [checkResult]);

  const cellW = 132;
  const cellH = 104;
  const boardW = cellW * 4;
  const boardH = cellH * 3;

  const handleExportPng = async () => {
    const bx = 18;
    const by = 40;
    const w = bx * 2 + boardW;
    const h = by + boardH + 22;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#FFFFFF"/>
      <text x="${w / 2}" y="24" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Práctica 8 · Actividad 8.4 (7.4 en el enunciado) — Apartado ${mode})</text>
      <rect x="${bx}" y="${by}" width="${boardW}" height="${boardH}" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>`;

    for (let c = 1; c < 4; c++) {
      svg += `<line x1="${bx + c * cellW}" y1="${by}" x2="${bx + c * cellW}" y2="${by + boardH}" stroke="#94A3B8" stroke-width="1.2"/>`;
    }
    for (let r = 1; r < 3; r++) {
      svg += `<line x1="${bx}" y1="${by + r * cellH}" x2="${bx + boardW}" y2="${by + r * cellH}" stroke="#94A3B8" stroke-width="1.2"/>`;
    }
    cells.forEach((id, idx) => {
      const b = getBlock(id);
      if (!b) return;
      const r = Math.floor(idx / 4);
      const c = idx % 4;
      svg += svgBlockSnippet(b, bx + c * cellW + cellW / 2, by + r * cellH + cellH / 2, 46);
    });
    // Flechas gruesas
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const x = bx + (c + 1) * cellW;
        const y = by + r * cellH + cellH / 2;
        svg += `<line x1="${x - 12}" y1="${y}" x2="${x + 12}" y2="${y}" stroke="#0F172A" stroke-width="4.5"/>`;
        svg += `<polygon points="${x - 16},${y} ${x - 9},${y - 5} ${x - 9},${y + 5}" fill="#0F172A"/>`;
        svg += `<polygon points="${x + 16},${y} ${x + 9},${y - 5} ${x + 9},${y + 5}" fill="#0F172A"/>`;
      }
    }
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const x = bx + c * cellW + cellW / 2;
        const y = by + (r + 1) * cellH;
        svg += `<line x1="${x}" y1="${y - 11}" x2="${x}" y2="${y + 11}" stroke="#0F172A" stroke-width="4.5"/>`;
        svg += `<polygon points="${x},${y - 15} ${x - 5},${y - 8} ${x + 5},${y - 8}" fill="#0F172A"/>`;
        svg += `<polygon points="${x},${y + 15} ${x - 5},${y + 8} ${x + 5},${y + 8}" fill="#0F172A"/>`;
      }
    }
    if (mode === 'b') {
      for (let r = 1; r <= 2; r++) {
        for (let c = 0; c < 3; c++) {
          const x = bx + (c + 1) * cellW;
          const y = by + r * cellH;
          svg += `<line x1="${x - 13}" y1="${y + 13}" x2="${x + 13}" y2="${y - 13}" stroke="#0F766E" stroke-width="1.7"/>`;
          svg += `<polygon points="${x - 16},${y + 16} ${x - 13},${y + 8} ${x - 8},${y + 13}" fill="#0F766E"/>`;
          svg += `<polygon points="${x + 16},${y - 16} ${x + 8},${y - 13} ${x + 13},${y - 8}" fill="#0F766E"/>`;
        }
      }
    }
    svg += `</svg>`;
    await downloadSvgAsPng(svg, `practica8_actividad_8_4_${mode}.png`);
  };

  const colorForArrow = (ok: boolean | null | undefined, defaultColor: string) =>
    ok === true ? '#16A34A' : ok === false ? '#DC2626' : defaultColor;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('a');
              setCheckResult(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === 'a'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Apartado a · Flechas gruesas (2 dif.)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('b');
              setCheckResult(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === 'b'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Apartado b · + Diagonales finas (1 dif.)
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
          <span className="font-bold">Actividad 8.4 (7.4 en el enunciado):</span> Coloca los 12
          bloques pequeños y gruesos de modo que las <strong>flechas gruesas</strong> conecten
          bloques de distinto color y distinta forma (2 dif.)
          {mode === 'b' && (
            <>
              {' '}
              y las <strong>flechas finas diagonales (/)</strong> conecten parejas con exactamente{' '}
              <strong>1 diferencia</strong>.
            </>
          )}
        </div>
        <span className="font-semibold bg-white px-2.5 py-1 rounded-full border border-blue-200 text-blue-800">
          Casillas: {usedIds.size} / 12
        </span>
      </div>

      {checkResult && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
            checkResult.isValid
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : checkResult.arrows.some((a) => a.ok === false)
              ? 'bg-rose-50 border-rose-300 text-rose-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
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

      {/* Cuadrícula 4x3 con flechas superpuestas */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col items-center overflow-x-auto">
        <div className="relative select-none" style={{ width: boardW, height: boardH }}>
          {/* Celdas */}
          <div className="grid grid-cols-4 border-2 border-slate-900 bg-white">
            {cells.map((id, idx) => {
              const b = getBlock(id);
              const r = Math.floor(idx / 4);
              const c = idx % 4;
              return (
                <button
                  key={idx}
                  type="button"
                  style={{ width: cellW, height: cellH }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const dropped = e.dataTransfer.getData('text/plain');
                    if (dropped) setCell(idx, dropped);
                  }}
                  onClick={() => {
                    if (selectedId) setCell(idx, selectedId);
                    else if (b) setCell(idx, null);
                  }}
                  title={
                    b
                      ? `F${r + 1},C${c + 1}: ${describeBlock(b)} (clic para quitar)`
                      : `Casilla F${r + 1},C${c + 1}`
                  }
                  className={`relative border border-slate-300 flex items-center justify-center transition ${
                    selectedId
                      ? 'bg-blue-50/40 hover:bg-blue-100/60'
                      : b
                      ? 'bg-white hover:bg-rose-50/40'
                      : 'bg-slate-50/50 hover:bg-slate-100/70'
                  }`}
                >
                  <span className="absolute top-1 left-1.5 text-[10px] font-semibold text-slate-300">
                    {r + 1},{c + 1}
                  </span>
                  {b ? (
                    <DienesBlockSvg block={b} sizePx={54} />
                  ) : (
                    <span className="text-[11px] text-slate-300">Vacío</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Overlay SVG para flechas gruesas y finas (pointer-events-none) */}
          <svg
            width={boardW}
            height={boardH}
            viewBox={`0 0 ${boardW} ${boardH}`}
            className="absolute inset-0 pointer-events-none"
          >
            {Array.from({ length: 3 }, (_, r) =>
              Array.from({ length: 3 }, (_, c) => {
                const x = (c + 1) * cellW;
                const y = r * cellH + cellH / 2;
                const col = colorForArrow(arrowById.get(`H_${r}_${c}`), '#0F172A');
                return (
                  <g key={`h_${r}_${c}`}>
                    <line x1={x - 13} y1={y} x2={x + 13} y2={y} stroke={col} strokeWidth="4.6" />
                    <polygon points={`${x - 17},${y} ${x - 9},${y - 5} ${x - 9},${y + 5}`} fill={col} />
                    <polygon points={`${x + 17},${y} ${x + 9},${y - 5} ${x + 9},${y + 5}`} fill={col} />
                  </g>
                );
              })
            )}

            {Array.from({ length: 2 }, (_, r) =>
              Array.from({ length: 4 }, (_, c) => {
                const x = c * cellW + cellW / 2;
                const y = (r + 1) * cellH;
                const col = colorForArrow(arrowById.get(`V_${r}_${c}`), '#0F172A');
                return (
                  <g key={`v_${r}_${c}`}>
                    <line x1={x} y1={y - 12} x2={x} y2={y + 12} stroke={col} strokeWidth="4.6" />
                    <polygon points={`${x},${y - 16} ${x - 5},${y - 8} ${x + 5},${y - 8}`} fill={col} />
                    <polygon points={`${x},${y + 16} ${x - 5},${y + 8} ${x + 5},${y + 8}`} fill={col} />
                  </g>
                );
              })
            )}

            {Array.from({ length: 2 }, (_, idx) => {
              const r = idx + 1;
              return Array.from({ length: 3 }, (_, c) => {
                const x = (c + 1) * cellW;
                const y = r * cellH;
                const col = colorForArrow(
                  arrowById.get(`D_${r}_${c}`),
                  mode === 'b' ? '#0F766E' : '#94A3B8'
                );
                return (
                  <g key={`d_${r}_${c}`} opacity={mode === 'b' ? 1 : 0.45}>
                    <line x1={x - 14} y1={y + 14} x2={x + 14} y2={y - 14} stroke={col} strokeWidth="1.9" />
                    <polygon points={`${x - 17},${y + 17} ${x - 13},${y + 8} ${x - 8},${y + 13}`} fill={col} />
                    <polygon points={`${x + 17},${y - 17} ${x + 8},${y - 13} ${x + 13},${y - 8}`} fill={col} />
                  </g>
                );
              });
            })}
          </svg>
        </div>
      </div>

      <BlockTray
        allowedIds={SUBSET_84_12_IDS}
        usedIds={usedIds}
        selectedId={selectedId}
        onSelect={setSelectedId}
        title="Bandeja (los 12 bloques pequeños y gruesos)"
        compact
      />
    </div>
  );
};
