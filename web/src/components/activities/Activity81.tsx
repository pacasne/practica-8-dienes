import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, RotateCcw, AlertCircle, Sparkles } from 'lucide-react';
import { describeBlock, getBlock, makeBlockId } from '../../types/dienes';
import { usePersistedState } from '../../hooks/usePersistedState';
import { validateSnake, SnakeValidationResult } from '../../logic/validators';
import { DienesBlockSvg } from '../DienesBlockSvg';
import { BlockTray } from '../BlockTray';
import { downloadSvgAsPng, svgBlockSnippet } from '../../utils/exportPng';

type Mode81 = '8.1.1' | '8.1.2' | '8.1.3';

const EMPTY_48 = (): (string | null)[] => Array(48).fill(null);

const TAB_INFO: Record<
  Mode81,
  { label: string; title: string; desc: string; diff: 1 | 2; closed: boolean }
> = {
  '8.1.1': {
    label: '8.1.1 · Serpiente 1 dif.',
    title: 'Apartado 1: Serpiente de una diferencia (48 piezas)',
    desc: 'Coloca los bloques de forma consecutiva (recorrido 1 al 48) de modo que entre cada dos bloques consecutivos difieran en exactamente 1 descriptor (cambie el atributo de un único descriptor y permanezcan iguales los de los otros tres).',
    diff: 1,
    closed: false,
  },
  '8.1.2': {
    label: '8.1.2 · Cerrada (opcional)',
    title: 'Apartado 2 (Opcional): Serpiente cerrada («que se muerde la cola»)',
    desc: 'Construye una serpiente completa de 48 piezas con 1 diferencia entre consecutivos (difieren en 1 descriptor) donde además la pieza 48 difiera exactamente en 1 descriptor respecto a la pieza 1.',
    diff: 1,
    closed: true,
  },
  '8.1.3': {
    label: '8.1.3 · Serpiente 2 dif.',
    title: 'Apartado 3: Serpiente de dos diferencias',
    desc: 'Construye una serpiente donde entre cada pareja de bloques consecutivos difieran en exactamente 2 descriptores (cambien los atributos de dos descriptores y permanezcan iguales los de los otros dos).',
    diff: 2,
    closed: false,
  },
};

export const Activity81: React.FC = () => {
  const [mode, setMode] = usePersistedState<Mode81>('81_mode', '8.1.1');
  const [boards, setBoards] = usePersistedState<Record<Mode81, (string | null)[]>>('81_boards', {
    '8.1.1': EMPTY_48(),
    '8.1.2': EMPTY_48(),
    '8.1.3': EMPTY_48(),
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<SnakeValidationResult | null>(null);

  const slots = boards[mode];
  const info = TAB_INFO[mode];

  const usedIds = useMemo(() => {
    const s = new Set<string>();
    slots.forEach((id) => {
      if (id) s.add(id);
    });
    return s;
  }, [slots]);

  const setSlot = (idx: number, blockId: string | null) => {
    setCheckResult(null);
    setBoards((prev) => {
      const next = [...prev[mode]];
      if (blockId) {
        // Si ya estaba en otra casilla, moverlo para evitar duplicados accidentales
        const existingIdx = next.indexOf(blockId);
        if (existingIdx !== -1 && existingIdx !== idx) next[existingIdx] = null;
      }
      next[idx] = blockId;
      return { ...prev, [mode]: next };
    });
    if (blockId && selectedId === blockId) setSelectedId(null);
  };

  const handleLoadFig81Start = () => {
    setCheckResult(null);
    const figStart = [
      makeBlockId('cuadrado', 'azul', 'grande', 'grueso'),
      makeBlockId('cuadrado', 'amarillo', 'grande', 'grueso'),
      makeBlockId('cuadrado', 'rojo', 'grande', 'grueso'),
      makeBlockId('cuadrado', 'rojo', 'pequeno', 'grueso'),
      makeBlockId('cuadrado', 'rojo', 'pequeno', 'fino'),
    ];
    setBoards((prev) => {
      const next = EMPTY_48();
      figStart.forEach((id, i) => {
        next[i] = id;
      });
      return { ...prev, [mode]: next };
    });
  };

  const handleReset = () => {
    setCheckResult(null);
    setSelectedId(null);
    setBoards((prev) => ({ ...prev, [mode]: EMPTY_48() }));
  };

  const handleCheck = () => {
    setCheckResult(validateSnake(slots, info.diff, info.closed));
  };

  // Índices en recorrido zigzag (boustrophedon) 8 columnas x 6 filas
  const rows = 6;
  const cols = 8;

  const edgeStatusMap = useMemo(() => {
    const m = new Map<string, { ok: boolean; actualDiff: number }>();
    if (!checkResult) return m;
    checkResult.edgeResults.forEach((e) => {
      m.set(`${e.fromIndex}-${e.toIndex}`, { ok: e.ok, actualDiff: e.actualDiff });
    });
    return m;
  }, [checkResult]);

  const handleExportPng = async () => {
    const cellW = 78;
    const cellH = 66;
    const padX = 48;
    const padTop = 58;
    const w = padX * 2 + (cols - 1) * cellW;
    const h = padTop + (rows - 1) * cellH + 44;

    const coords = Array.from({ length: 48 }, (_, i) => {
      const r = Math.floor(i / cols);
      const cRaw = i % cols;
      const c = r % 2 === 0 ? cRaw : cols - 1 - cRaw;
      return { x: padX + c * cellW, y: padTop + r * cellH };
    });

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#FFFFFF"/>
      <text x="${w / 2}" y="24" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Práctica 8 · ${info.title}</text>`;

    for (let i = 0; i < 47; i++) {
      const a = coords[i];
      const b = coords[i + 1];
      if (info.diff === 1) {
        svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#94A3B8" stroke-width="2"/>`;
      } else {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * 2.4;
        const ny = (dx / len) * 2.4;
        svg += `<line x1="${a.x + nx}" y1="${a.y + ny}" x2="${b.x + nx}" y2="${b.y + ny}" stroke="#0F766E" stroke-width="1.6"/>`;
        svg += `<line x1="${a.x - nx}" y1="${a.y - ny}" x2="${b.x - nx}" y2="${b.y - ny}" stroke="#0F766E" stroke-width="1.6"/>`;
      }
    }
    if (info.closed) {
      const first = coords[0];
      const last = coords[47];
      svg += `<path d="M ${last.x} ${last.y} L 14 ${last.y} L 14 ${first.y} L ${first.x - 24} ${first.y}" fill="none" stroke="#B91C1C" stroke-width="2" stroke-dasharray="5,4"/>`;
    }
    slots.forEach((id, i) => {
      const { x, y } = coords[i];
      svg += `<circle cx="${x}" cy="${y}" r="22" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.4"/>`;
      svg += `<text x="${x - 20}" y="${y - 19}" font-family="Segoe UI, Arial, sans-serif" font-size="9.5" font-weight="700" fill="#64748B">${i + 1}</text>`;
      const b = getBlock(id);
      if (b) svg += svgBlockSnippet(b, x, y, 25);
    });
    svg += `</svg>`;
    await downloadSvgAsPng(svg, `practica8_${mode.replace(/\./g, '_')}.png`);
  };

  return (
    <div className="space-y-4">
      {/* Subpestañas */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {(['8.1.1', '8.1.2', '8.1.3'] as Mode81[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setCheckResult(null);
                setSelectedId(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                mode === m
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {TAB_INFO[m].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {info.diff === 1 && (
            <button
              type="button"
              onClick={handleLoadFig81Start}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
              title="Coloca los 5 primeros bloques mostrados en la Figura 8.1 del enunciado"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Inicio Fig. 8.1
            </button>
          )}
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

      {/* Enunciado breve */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl px-4 py-2.5 text-xs text-blue-950 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold">{info.title}:</span> {info.desc}
        </div>
        <span className="font-semibold bg-white px-2.5 py-1 rounded-full border border-blue-200 text-blue-800">
          Piezas: {usedIds.size} / 48
        </span>
      </div>

      {/* Resultado de comprobación */}
      {checkResult && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
            checkResult.allEdgesOk && checkResult.placedCount >= 2
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          {checkResult.allEdgesOk && checkResult.placedCount >= 2 ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-semibold">{checkResult.summary}</p>
            {info.closed && checkResult.closureResult && !checkResult.closureResult.ok && (
              <p className="mt-0.5 text-[11px]">
                Enlace de cierre 48 → 1: {checkResult.closureResult.actualDiff} diferencia(s) (se pide 1).
              </p>
            )}
          </div>
        </div>
      )}

      {/* Tablero serpiente 8x6 en zigzag */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm overflow-x-auto">
        <div className="min-w-[660px] space-y-3">
          {Array.from({ length: rows }, (_, r) => {
            const isReversed = r % 2 === 1;
            const rowIndices = Array.from({ length: cols }, (_, c) => {
              const colPos = isReversed ? cols - 1 - c : c;
              return r * cols + colPos;
            });

            return (
              <div key={r} className="relative">
                <div className="grid grid-cols-8 gap-2">
                  {rowIndices.map((idx, visualCol) => {
                    const b = getBlock(slots[idx]);
                    // Determinar estado del enlace entrante (desde idx-1) y saliente (hacia idx+1)
                    const prevEdge = idx > 0 ? edgeStatusMap.get(`${idx - 1}-${idx}`) : undefined;
                    const nextEdge = idx < 47 ? edgeStatusMap.get(`${idx}-${idx + 1}`) : undefined;
                    const hasEdgeErr =
                      (prevEdge && !prevEdge.ok) || (nextEdge && !nextEdge.ok);
                    const hasEdgeOk =
                      !hasEdgeErr && ((prevEdge && prevEdge.ok) || (nextEdge && nextEdge.ok));

                    // Conector horizontal a la derecha hacia el vecino visual
                    const rightNeighborIdx =
                      visualCol < cols - 1 ? rowIndices[visualCol + 1] : null;
                    const horizKey =
                      rightNeighborIdx !== null
                        ? idx < rightNeighborIdx
                          ? `${idx}-${rightNeighborIdx}`
                          : `${rightNeighborIdx}-${idx}`
                        : null;
                    const horizStatus = horizKey ? edgeStatusMap.get(horizKey) : undefined;

                    return (
                      <div key={idx} className="relative flex flex-col items-center">
                        <button
                          type="button"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const dropped = e.dataTransfer.getData('text/plain');
                            if (dropped) setSlot(idx, dropped);
                          }}
                          onClick={() => {
                            if (selectedId) {
                              setSlot(idx, selectedId);
                            } else if (b) {
                              setSlot(idx, null);
                            }
                          }}
                          title={
                            b
                              ? `#${idx + 1}: ${describeBlock(b)} (clic para quitar)`
                              : `Casilla #${idx + 1} (clic con pieza seleccionada o arrastra aquí)`
                          }
                          className={`relative w-16 h-16 rounded-xl border-2 flex items-center justify-center transition ${
                            hasEdgeErr
                              ? 'border-rose-500 bg-rose-50'
                              : hasEdgeOk
                              ? 'border-emerald-500 bg-emerald-50/40'
                              : selectedId
                              ? 'border-dashed border-blue-400 bg-blue-50/30 hover:bg-blue-100/50'
                              : b
                              ? 'border-slate-300 bg-white hover:border-rose-300'
                              : 'border-dashed border-slate-300 bg-slate-50/60 hover:border-slate-400'
                          }`}
                        >
                          <span className="absolute top-0.5 left-1 text-[10px] font-bold text-slate-400">
                            {idx + 1}
                          </span>
                          {b ? (
                            <DienesBlockSvg block={b} sizePx={40} />
                          ) : (
                            <span className="text-[10px] text-slate-300 font-medium">Vacío</span>
                          )}
                        </button>

                        {/* Marca de enlace horizontal */}
                        {rightNeighborIdx !== null && (
                          <div
                            className={`hidden sm:flex absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 w-3 h-3 rounded-full items-center justify-center text-[8px] font-bold ${
                              horizStatus
                                ? horizStatus.ok
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-rose-600 text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                            title={
                              horizStatus
                                ? `${horizStatus.actualDiff} dif.`
                                : `${info.diff} dif.`
                            }
                          >
                            {horizStatus ? horizStatus.actualDiff : info.diff}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Conector vertical de giro al final de la fila */}
                {r < rows - 1 && (
                  <div
                    className={`flex ${isReversed ? 'justify-start pl-7' : 'justify-end pr-7'} mt-1`}
                  >
                    {(() => {
                      const fromIdx = (r + 1) * cols - 1;
                      const toIdx = (r + 1) * cols;
                      const vStatus = edgeStatusMap.get(`${fromIdx}-${toIdx}`);
                      return (
                        <div
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            vStatus
                              ? vStatus.ok
                                ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                                : 'bg-rose-100 border-rose-400 text-rose-800'
                              : 'bg-slate-100 border-slate-200 text-slate-500'
                          }`}
                        >
                          ↓ {fromIdx + 1}→{toIdx + 1}{' '}
                          {vStatus ? `(${vStatus.actualDiff} dif.)` : ''}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            );
          })}

          {info.closed && (
            <div className="pt-1 text-center text-xs text-slate-500">
              Recuerda el cierre circular: la casilla <strong>48</strong> debe tener exactamente{' '}
              <strong>1 diferencia</strong> con la casilla <strong>1</strong>.
            </div>
          )}
        </div>
      </div>

      {/* Bandeja */}
      <BlockTray
        usedIds={usedIds}
        selectedId={selectedId}
        onSelect={setSelectedId}
        title="Bandeja completa (48 bloques lógicos)"
      />
    </div>
  );
};
