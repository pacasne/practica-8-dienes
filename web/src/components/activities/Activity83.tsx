import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, RotateCcw, AlertCircle, X } from 'lucide-react';
import {
  ALL_BLOCKS,
  describeBlock,
  getBlock,
  SUBSET_83_16_IDS,
} from '../../types/dienes';
import { usePersistedState } from '../../hooks/usePersistedState';
import { DianaValidationResult, DianaZone, validateDiana } from '../../logic/validators';
import { DienesBlockSvg } from '../DienesBlockSvg';
import { BlockTray } from '../BlockTray';
import { downloadSvgAsPng, svgBlockSnippet } from '../../utils/exportPng';

type Mode83 = '16' | '48';

interface DianaState {
  initialId: string | null;
  zones: Record<DianaZone, string[]>;
}

const EMPTY_DIANA = (): DianaState => ({
  initialId: null,
  zones: { A: [], B: [], C: [], D: [] },
});

const ZONE_META: Record<DianaZone, { label: string; desc: string; bg: string; border: string }> = {
  A: {
    label: 'Zona A',
    desc: '1 diferencia con el bloque inicial',
    bg: 'bg-sky-50/60',
    border: 'border-sky-300',
  },
  B: {
    label: 'Zona B',
    desc: '2 diferencias con el bloque inicial',
    bg: 'bg-indigo-50/60',
    border: 'border-indigo-300',
  },
  C: {
    label: 'Zona C',
    desc: '3 diferencias con el bloque inicial',
    bg: 'bg-violet-50/60',
    border: 'border-violet-300',
  },
  D: {
    label: 'Zona D',
    desc: '4 diferencias con el bloque inicial',
    bg: 'bg-amber-50/60',
    border: 'border-amber-300',
  },
};

export const Activity83: React.FC = () => {
  const [mode, setMode] = usePersistedState<Mode83>('83_mode', '16');
  const [boards, setBoards] = usePersistedState<Record<Mode83, DianaState>>('83_boards', {
    '16': EMPTY_DIANA(),
    '48': EMPTY_DIANA(),
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<DianaValidationResult | null>(null);

  const allowedIds = useMemo(
    () => (mode === '16' ? SUBSET_83_16_IDS : ALL_BLOCKS.map((b) => b.id)),
    [mode]
  );

  const cur = boards[mode];

  const usedIds = useMemo(() => {
    const s = new Set<string>();
    if (cur.initialId) s.add(cur.initialId);
    (['A', 'B', 'C', 'D'] as DianaZone[]).forEach((z) => {
      cur.zones[z].forEach((id) => s.add(id));
    });
    return s;
  }, [cur]);

  const placeInInitial = (blockId: string | null) => {
    setCheckResult(null);
    setBoards((prev) => {
      const st = prev[mode];
      const nextZones: Record<DianaZone, string[]> = {
        A: st.zones.A.filter((x) => x !== blockId),
        B: st.zones.B.filter((x) => x !== blockId),
        C: st.zones.C.filter((x) => x !== blockId),
        D: st.zones.D.filter((x) => x !== blockId),
      };
      return { ...prev, [mode]: { initialId: blockId, zones: nextZones } };
    });
    if (blockId && selectedId === blockId) setSelectedId(null);
  };

  const addToZone = (zone: DianaZone, blockId: string) => {
    setCheckResult(null);
    setBoards((prev) => {
      const st = prev[mode];
      const nextInit = st.initialId === blockId ? null : st.initialId;
      const nextZones: Record<DianaZone, string[]> = {
        A: st.zones.A.filter((x) => x !== blockId),
        B: st.zones.B.filter((x) => x !== blockId),
        C: st.zones.C.filter((x) => x !== blockId),
        D: st.zones.D.filter((x) => x !== blockId),
      };
      nextZones[zone] = [...nextZones[zone], blockId];
      return { ...prev, [mode]: { initialId: nextInit, zones: nextZones } };
    });
    if (selectedId === blockId) setSelectedId(null);
  };

  const removeFromZone = (zone: DianaZone, blockId: string) => {
    setCheckResult(null);
    setBoards((prev) => {
      const st = prev[mode];
      return {
        ...prev,
        [mode]: {
          ...st,
          zones: { ...st.zones, [zone]: st.zones[zone].filter((x) => x !== blockId) },
        },
      };
    });
  };

  const handleReset = () => {
    setCheckResult(null);
    setSelectedId(null);
    setBoards((prev) => ({ ...prev, [mode]: EMPTY_DIANA() }));
  };

  const handleCheck = () => {
    setCheckResult(validateDiana(cur.initialId, cur.zones, allowedIds));
  };

  const misplacedIds = useMemo(() => {
    const s = new Set<string>();
    checkResult?.misplaced.forEach((m) => s.add(m.blockId));
    return s;
  }, [checkResult]);

  const handleExportPng = async () => {
    const is48 = mode === '48';
    const w = 680;
    const h = is48 ? 500 : 410;
    const bx = 14;
    const by = 36;
    const bw = w - 28;
    const bh = h - 66;
    const pts = (t: number) => {
      const p: [number, number][] = [];
      if (t <= 1) p.push([bx + t * bw, by]);
      else p.push([bx + bw, by + (t - 1) * bh]);
      if (t <= 1) p.push([bx, by + t * bh]);
      else p.push([bx + (t - 1) * bw, by + bh]);
      return p;
    };
    const cuts = is48 ? [0.25, 0.52, 0.86, 1.46] : [0.30, 0.58, 0.88, 1.44];
    const [l0, l1, l2, l3] = cuts.map(pts);
    const shaded = `${bx},${by} ${l0[0][0]},${l0[0][1]} ${l0[1][0]},${l0[1][1]}`;

    const placeBand = (ids: string[], tL: number, tH: number, unit: number, maxRow: number) => {
      let out = '';
      if (ids.length === 0) return '';
      const tMid = (tL + tH) / 2;
      const [pTR, pBL] = pts(tMid);
      const sx = pTR[0] + (pBL[0] - pTR[0]) * 0.13;
      const sy = pTR[1] + (pBL[1] - pTR[1]) * 0.13;
      const ex = pTR[0] + (pBL[0] - pTR[0]) * 0.87;
      const ey = pTR[1] + (pBL[1] - pTR[1]) * 0.87;
      const dx = ex - sx;
      const dy = ey - sy;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const rows = ids.length > maxRow ? 2 : 1;
      const perRow = Math.ceil(ids.length / rows);
      ids.forEach((id, idx) => {
        const b = getBlock(id);
        if (!b) return;
        const r = Math.floor(idx / perRow);
        const c = idx % perRow;
        const inRow = r === rows - 1 ? ids.length - r * perRow : perRow;
        const frac = inRow === 1 ? 0.5 : c / (inRow - 1);
        const rowOff = rows === 1 ? 0 : (r - 0.5) * (unit * 1.15);
        out += svgBlockSnippet(b, sx + dx * frac + nx * rowOff, sy + dy * frac + ny * rowOff, unit);
      });
      return out;
    };

    const unit = is48 ? 21 : 27;
    const initBlock = getBlock(cur.initialId);
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#FFFFFF"/>
      <text x="${w / 2}" y="22" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Práctica 8 · Actividad 8.3 (${is48 ? '48 bloques' : '16 bloques'})</text>
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.2"/>
      <polygon points="${shaded}" fill="#CBD5E1"/>
      <line x1="${l0[0][0]}" y1="${l0[0][1]}" x2="${l0[1][0]}" y2="${l0[1][1]}" stroke="#0F172A" stroke-width="2.2"/>
      <line x1="${l1[0][0]}" y1="${l1[0][1]}" x2="${l1[1][0]}" y2="${l1[1][1]}" stroke="#0F172A" stroke-width="2.2"/>
      <line x1="${l2[0][0]}" y1="${l2[0][1]}" x2="${l2[1][0]}" y2="${l2[1][1]}" stroke="#0F172A" stroke-width="2.2"/>
      <line x1="${l3[0][0]}" y1="${l3[0][1]}" x2="${l3[1][0]}" y2="${l3[1][1]}" stroke="#0F172A" stroke-width="2.2"/>
      ${initBlock ? svgBlockSnippet(initBlock, bx + bw * 0.08, by + bh * 0.1, is48 ? 27 : 31) : ''}
      ${placeBand(cur.zones.A, cuts[0], cuts[1], unit, 8)}
      ${placeBand(cur.zones.B, cuts[1], cuts[2], unit, 9)}
      ${placeBand(cur.zones.C, cuts[2], cuts[3], unit, 9)}
      ${placeBand(cur.zones.D, cuts[3], 2.0, unit, 6)}
      <text x="${l1[0][0] - 28}" y="${by + 25}" font-family="Georgia, serif" font-size="21" font-weight="700" fill="#0F172A">A</text>
      <text x="${l2[0][0] - 32}" y="${by + 25}" font-family="Georgia, serif" font-size="21" font-weight="700" fill="#0F172A">B</text>
      <text x="${bx + bw - 26}" y="${by + 25}" font-family="Georgia, serif" font-size="21" font-weight="700" fill="#0F172A">C</text>
      <text x="${bx + bw - 26}" y="${l3[0][1] + 34}" font-family="Georgia, serif" font-size="21" font-weight="700" fill="#0F172A">D</text>
      <text x="${w / 2}" y="${h - 10}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="600" fill="#334155">Recuento → A: ${cur.zones.A.length} | B: ${cur.zones.B.length} | C: ${cur.zones.C.length} | D: ${cur.zones.D.length}</text>
    </svg>`;
    await downloadSvgAsPng(svg, `practica8_actividad_8_3_${mode}.png`);
  };

  const initialBlock = getBlock(cur.initialId);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('16');
              setCheckResult(null);
              setSelectedId(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === '16'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Apartados a–c · 16 bloques (rojo/amarillo, círculo/triángulo)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('48');
              setCheckResult(null);
              setSelectedId(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === '48'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Apartado d · 48 bloques completos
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
          <span className="font-bold">Actividad 8.3 (Diana de diferencias):</span> Elige una pieza
          de referencia en la zona sombreada y clasifica el resto en las zonas A (1 dif.), B (2
          dif.), C (3 dif.) y D (4 dif.).
        </div>
        <span className="font-semibold bg-white px-2.5 py-1 rounded-full border border-blue-200 text-blue-800">
          Colocadas: {usedIds.size} / {allowedIds.length}
        </span>
      </div>

      {checkResult && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
            checkResult.isValid
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : checkResult.misplaced.length > 0 || !checkResult.hasInitial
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

      {/* Diana interactiva: esquina sombreada + franjas A, B, C, D */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
        {/* Zona sombreada */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const dropped = e.dataTransfer.getData('text/plain');
            if (dropped) placeInInitial(dropped);
          }}
          onClick={() => {
            if (selectedId) placeInInitial(selectedId);
          }}
          className={`rounded-xl border-2 p-3 flex flex-col justify-between transition ${
            selectedId
              ? 'bg-slate-200 border-blue-500 border-dashed cursor-pointer'
              : 'bg-slate-200/80 border-slate-400'
          }`}
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-800">Zona sombreada</span>
              <span className="text-[11px] font-semibold bg-white/80 px-2 py-0.5 rounded-full text-slate-700">
                Referencia
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5">Bloque inicial elegido</p>
          </div>

          <div className="my-4 flex flex-col items-center justify-center min-h-[76px]">
            {initialBlock ? (
              <div className="flex flex-col items-center gap-1.5">
                <div className="bg-white rounded-xl p-2 border border-slate-300 shadow-xs">
                  <DienesBlockSvg block={initialBlock} sizePx={48} />
                </div>
                <span className="text-[11px] font-medium text-center text-slate-700">
                  {describeBlock(initialBlock)}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    placeInInitial(null);
                  }}
                  className="text-[11px] text-rose-700 hover:underline font-semibold"
                >
                  Quitar referencia
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-500 text-center">
                Coloca aquí el bloque inicial
              </span>
            )}
          </div>

          <div className="text-[11px] text-slate-600 border-t border-slate-300 pt-2">
            Recuentos actuales: <strong>A:{cur.zones.A.length}</strong> ·{' '}
            <strong>B:{cur.zones.B.length}</strong> · <strong>C:{cur.zones.C.length}</strong> ·{' '}
            <strong>D:{cur.zones.D.length}</strong>
          </div>
        </div>

        {/* Zonas A, B, C, D */}
        {(['A', 'B', 'C', 'D'] as DianaZone[]).map((z) => {
          const meta = ZONE_META[z];
          const items = cur.zones[z];
          return (
            <div
              key={z}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.getData('text/plain');
                if (dropped) addToZone(z, dropped);
              }}
              onClick={() => {
                if (selectedId) addToZone(z, selectedId);
              }}
              className={`rounded-xl border-2 p-3 flex flex-col transition min-h-[210px] ${
                selectedId
                  ? `${meta.bg} border-blue-500 border-dashed cursor-pointer`
                  : `${meta.bg} ${meta.border}`
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-slate-900">{meta.label}</span>
                <span className="text-xs font-bold bg-white px-2 py-0.5 rounded-full border border-slate-200 text-slate-800">
                  {items.length}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mb-2.5">{meta.desc}</p>

              <div className="flex flex-wrap gap-1.5 content-start flex-1">
                {items.map((id) => {
                  const b = getBlock(id);
                  if (!b) return null;
                  const isBad = misplacedIds.has(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', id)}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromZone(z, id);
                      }}
                      title={`${describeBlock(b)} (clic para quitar)`}
                      className={`group relative rounded-lg p-1 border transition ${
                        isBad
                          ? 'bg-rose-100 border-rose-600 ring-2 ring-rose-400'
                          : 'bg-white border-slate-200 hover:border-rose-400'
                      }`}
                    >
                      <DienesBlockSvg block={b} sizePx={32} />
                      <span className="hidden group-hover:flex absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-600 text-white items-center justify-center">
                        <X className="w-2.5 h-2.5" />
                      </span>
                    </button>
                  );
                })}
                {items.length === 0 && (
                  <div className="w-full h-24 flex items-center justify-center text-[11px] text-slate-400 border border-dashed border-slate-300 rounded-lg">
                    Suelta bloques aquí
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <BlockTray
        allowedIds={allowedIds}
        usedIds={usedIds}
        selectedId={selectedId}
        onSelect={setSelectedId}
        title={
          mode === '16'
            ? 'Bandeja (16 bloques: rojos/amarillos, circulares/triangulares)'
            : 'Bandeja completa (48 bloques lógicos)'
        }
      />
    </div>
  );
};
