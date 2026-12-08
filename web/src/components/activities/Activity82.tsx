import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, RotateCcw, AlertCircle } from 'lucide-react';
import { ALL_BLOCKS, Color, describeBlock, getBlock } from '../../types/dienes';
import { usePersistedState } from '../../hooks/usePersistedState';
import { GraphEdgeDef, GraphValidationResult, validateGraph } from '../../logic/validators';
import { DienesBlockSvg } from '../DienesBlockSvg';
import { BlockTray } from '../BlockTray';
import { downloadSvgAsPng, svgBlockSnippet } from '../../utils/exportPng';

type BoardKey = '8.2a' | '8.2a_extra1' | '8.2a_extra2' | '8.2b';

interface NodePos {
  id: string;
  x: number;
  y: number;
}

interface BoardSpec {
  key: BoardKey;
  label: string;
  title: string;
  desc: string;
  width: number;
  height: number;
  nodeRadius: number;
  singleColor: boolean;
  nodes: NodePos[];
  edges: GraphEdgeDef[];
}

const BOARD_SPECS: Record<BoardKey, BoardSpec> = {
  '8.2a': {
    key: '8.2a',
    label: '8.2a · Figura 8.2a (Arnold)',
    title: 'Apartado a) Diagrama de Arnold (Figura 8.2a)',
    desc: 'Coloca una pieza en cada círculo: 1 línea = 1 diferencia, doble línea central = 2 diferencias.',
    width: 440,
    height: 410,
    nodeRadius: 34,
    singleColor: false,
    nodes: [
      { id: 'T', x: 220, y: 56 },
      { id: 'M1', x: 220, y: 152 },
      { id: 'M2', x: 220, y: 256 },
      { id: 'B', x: 220, y: 354 },
      { id: 'L', x: 96, y: 204 },
      { id: 'R', x: 344, y: 204 },
    ],
    edges: [
      { id: 'T-M1', u: 'T', v: 'M1', requiredDiff: 1 },
      { id: 'M1-M2', u: 'M1', v: 'M2', requiredDiff: 2 },
      { id: 'M2-B', u: 'M2', v: 'B', requiredDiff: 1 },
      { id: 'L-M1', u: 'L', v: 'M1', requiredDiff: 1 },
      { id: 'L-M2', u: 'L', v: 'M2', requiredDiff: 1 },
      { id: 'R-M1', u: 'R', v: 'M1', requiredDiff: 1 },
      { id: 'R-M2', u: 'R', v: 'M2', requiredDiff: 1 },
    ],
  },
  '8.2a_extra1': {
    key: '8.2a_extra1',
    label: '8.2a · Extra 1 (Hexágono)',
    title: 'Práctica extra estilo Arnold (Anillo de 6 nodos)',
    desc: 'Círculo de 6 piezas: las aristas simples piden 1 diferencia y las dobles piden 2 diferencias.',
    width: 460,
    height: 360,
    nodeRadius: 32,
    singleColor: false,
    nodes: [
      { id: 'N1', x: 230, y: 58 },
      { id: 'N2', x: 360, y: 120 },
      { id: 'N3', x: 360, y: 240 },
      { id: 'N4', x: 230, y: 302 },
      { id: 'N5', x: 100, y: 240 },
      { id: 'N6', x: 100, y: 120 },
    ],
    edges: [
      { id: 'N1-N2', u: 'N1', v: 'N2', requiredDiff: 1 },
      { id: 'N2-N3', u: 'N2', v: 'N3', requiredDiff: 2 },
      { id: 'N3-N4', u: 'N3', v: 'N4', requiredDiff: 1 },
      { id: 'N4-N5', u: 'N4', v: 'N5', requiredDiff: 1 },
      { id: 'N5-N6', u: 'N5', v: 'N6', requiredDiff: 2 },
      { id: 'N6-N1', u: 'N6', v: 'N1', requiredDiff: 1 },
    ],
  },
  '8.2a_extra2': {
    key: '8.2a_extra2',
    label: '8.2a · Extra 2 (Rombo cruzado)',
    title: 'Práctica extra estilo Arnold (5 nodos con diagonal doble)',
    desc: 'Completa el rombo respetando 1 diferencia en el perímetro y 2 diferencias en ambas diagonales internas.',
    width: 440,
    height: 360,
    nodeRadius: 34,
    singleColor: false,
    nodes: [
      { id: 'A', x: 220, y: 58 },
      { id: 'B', x: 355, y: 180 },
      { id: 'C', x: 220, y: 302 },
      { id: 'D', x: 85, y: 180 },
      { id: 'O', x: 220, y: 180 },
    ],
    edges: [
      { id: 'A-B', u: 'A', v: 'B', requiredDiff: 1 },
      { id: 'B-C', u: 'B', v: 'C', requiredDiff: 1 },
      { id: 'C-D', u: 'C', v: 'D', requiredDiff: 1 },
      { id: 'D-A', u: 'D', v: 'A', requiredDiff: 1 },
      { id: 'A-O', u: 'A', v: 'O', requiredDiff: 2 },
      { id: 'C-O', u: 'C', v: 'O', requiredDiff: 2 },
    ],
  },
  '8.2b': {
    key: '8.2b',
    label: '8.2b · Figura 8.2b (Kothe, 16 nodos)',
    title: 'Apartado b) Diagrama de Kothe (Figura 8.2b) — Un único color',
    desc: 'Elige un único color y coloca los 16 bloques de ese color de forma que todas las 21 líneas tengan exactamente 1 diferencia.',
    width: 660,
    height: 410,
    nodeRadius: 25,
    singleColor: true,
    nodes: [
      { id: 'top', x: 330, y: 48 },
      { id: 'u1', x: 155, y: 124 },
      { id: 'u2', x: 270, y: 124 },
      { id: 'u3', x: 390, y: 124 },
      { id: 'u4', x: 505, y: 124 },
      { id: 'm0', x: 54, y: 204 },
      { id: 'm1', x: 155, y: 204 },
      { id: 'm2', x: 270, y: 204 },
      { id: 'm3', x: 390, y: 204 },
      { id: 'm4', x: 505, y: 204 },
      { id: 'm5', x: 606, y: 204 },
      { id: 'd1', x: 155, y: 284 },
      { id: 'd2', x: 270, y: 284 },
      { id: 'd3', x: 390, y: 284 },
      { id: 'd4', x: 505, y: 284 },
      { id: 'bot', x: 330, y: 360 },
    ],
    edges: [
      { id: 'e01', u: 'top', v: 'u1', requiredDiff: 1 },
      { id: 'e02', u: 'top', v: 'u2', requiredDiff: 1 },
      { id: 'e03', u: 'top', v: 'u3', requiredDiff: 1 },
      { id: 'e04', u: 'top', v: 'u4', requiredDiff: 1 },
      { id: 'e15', u: 'u1', v: 'm0', requiredDiff: 1 },
      { id: 'e16', u: 'u1', v: 'm1', requiredDiff: 1 },
      { id: 'e26', u: 'u2', v: 'm1', requiredDiff: 1 },
      { id: 'e27', u: 'u2', v: 'm2', requiredDiff: 1 },
      { id: 'e37', u: 'u3', v: 'm2', requiredDiff: 1 },
      { id: 'e38', u: 'u3', v: 'm3', requiredDiff: 1 },
      { id: 'e48', u: 'u4', v: 'm3', requiredDiff: 1 },
      { id: 'e49', u: 'u4', v: 'm4', requiredDiff: 1 },
      { id: 'e4a', u: 'u4', v: 'm5', requiredDiff: 1 },
      { id: 'e6b', u: 'm1', v: 'd1', requiredDiff: 1 },
      { id: 'e7c', u: 'm2', v: 'd2', requiredDiff: 1 },
      { id: 'e8d', u: 'm3', v: 'd3', requiredDiff: 1 },
      { id: 'e9e', u: 'm4', v: 'd4', requiredDiff: 1 },
      { id: 'ebz', u: 'd1', v: 'bot', requiredDiff: 1 },
      { id: 'ecz', u: 'd2', v: 'bot', requiredDiff: 1 },
      { id: 'edz', u: 'd3', v: 'bot', requiredDiff: 1 },
      { id: 'eez', u: 'd4', v: 'bot', requiredDiff: 1 },
    ],
  },
};

export const Activity82: React.FC = () => {
  const [boardKey, setBoardKey] = usePersistedState<BoardKey>('82_board', '8.2a');
  const [color82b, setColor82b] = usePersistedState<Color>('82_color', 'azul');
  const [placements, setPlacements] = usePersistedState<
    Record<BoardKey, Record<string, string | null>>
  >('82_placements', {
    '8.2a': {},
    '8.2a_extra1': {},
    '8.2a_extra2': {},
    '8.2b': {},
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkResult, setCheckResult] = useState<GraphValidationResult | null>(null);

  const spec = BOARD_SPECS[boardKey];
  const nodeMap = placements[boardKey] ?? {};

  const allowedIds = useMemo(() => {
    if (!spec.singleColor) return undefined;
    return ALL_BLOCKS.filter((b) => b.color === color82b).map((b) => b.id);
  }, [spec.singleColor, color82b]);

  const usedIds = useMemo(() => {
    const s = new Set<string>();
    Object.values(nodeMap).forEach((id) => {
      if (id) s.add(id);
    });
    return s;
  }, [nodeMap]);

  const setNode = (nodeId: string, blockId: string | null) => {
    setCheckResult(null);
    setPlacements((prev) => {
      const nextMap = { ...(prev[boardKey] ?? {}) };
      if (blockId) {
        for (const k of Object.keys(nextMap)) {
          if (nextMap[k] === blockId && k !== nodeId) nextMap[k] = null;
        }
      }
      nextMap[nodeId] = blockId;
      return { ...prev, [boardKey]: nextMap };
    });
    if (blockId && selectedId === blockId) setSelectedId(null);
  };

  const handleReset = () => {
    setCheckResult(null);
    setSelectedId(null);
    setPlacements((prev) => ({ ...prev, [boardKey]: {} }));
  };

  const handleCheck = () => {
    setCheckResult(
      validateGraph(
        spec.nodes.map((n) => n.id),
        spec.edges,
        nodeMap,
        spec.singleColor ? color82b : null
      )
    );
  };

  const posById = useMemo(
    () => Object.fromEntries(spec.nodes.map((n) => [n.id, n])),
    [spec.nodes]
  );

  const edgeStatusById = useMemo(() => {
    const m = new Map<string, { ok: boolean | null; actualDiff: number | null }>();
    if (!checkResult) return m;
    checkResult.edgeStatuses.forEach((s) => m.set(s.id, { ok: s.ok, actualDiff: s.actualDiff }));
    return m;
  }, [checkResult]);

  const handleExportPng = async () => {
    const { width: w, height: h, nodeRadius: r } = spec;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h + 34}" viewBox="0 0 ${w} ${h + 34}">
      <rect width="${w}" height="${h + 34}" fill="#FFFFFF"/>
      <text x="${w / 2}" y="22" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#0F172A">Práctica 8 · ${spec.title}</text>
      <g transform="translate(0, 28)">`;

    for (const edge of spec.edges) {
      const a = posById[edge.u];
      const b = posById[edge.v];
      if (edge.requiredDiff === 1) {
        svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#1E293B" stroke-width="2.2"/>`;
      } else {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * 3.8;
        const ny = (dx / len) * 3.8;
        svg += `<line x1="${a.x + nx}" y1="${a.y + ny}" x2="${b.x + nx}" y2="${b.y + ny}" stroke="#1E293B" stroke-width="2.1"/>`;
        svg += `<line x1="${a.x - nx}" y1="${a.y - ny}" x2="${b.x - nx}" y2="${b.y - ny}" stroke="#1E293B" stroke-width="2.1"/>`;
      }
    }
    for (const n of spec.nodes) {
      svg += `<circle cx="${n.x}" cy="${n.y}" r="${r}" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.2"/>`;
      const b = getBlock(nodeMap[n.id]);
      if (b) svg += svgBlockSnippet(b, n.x, n.y, r > 30 ? 31 : 25);
    }
    svg += `</g></svg>`;
    await downloadSvgAsPng(svg, `practica8_${boardKey.replace(/\./g, '_')}.png`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(BOARD_SPECS) as BoardKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setBoardKey(k);
                setCheckResult(null);
                setSelectedId(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                boardKey === k
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {BOARD_SPECS[k].label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {spec.singleColor && (
            <select
              aria-label="Color único para 8.2b"
              value={color82b}
              onChange={(e) => {
                setColor82b(e.target.value as Color);
                setCheckResult(null);
                setPlacements((prev) => ({ ...prev, '8.2b': {} }));
              }}
              className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-slate-50 text-slate-700"
            >
              <option value="azul">Color único: Azul</option>
              <option value="rojo">Color único: Rojo</option>
              <option value="amarillo">Color único: Amarillo</option>
            </select>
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

      <div className="bg-blue-50/70 border border-blue-200 rounded-xl px-4 py-2.5 text-xs text-blue-950 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold">{spec.title}:</span> {spec.desc}
        </div>
        <span className="font-semibold bg-white px-2.5 py-1 rounded-full border border-blue-200 text-blue-800">
          Círculos: {usedIds.size} / {spec.nodes.length}
        </span>
      </div>

      {checkResult && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
            checkResult.isValid
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : checkResult.edgeStatuses.some((e) => e.ok === false) ||
                checkResult.duplicates.length > 0 ||
                checkResult.wrongColorNodes.length > 0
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

      {/* Diagrama interactivo SVG + botones circulares superpuestos */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col items-center overflow-x-auto">
        <div
          className="relative select-none"
          style={{ width: spec.width, height: spec.height }}
        >
          <svg
            width={spec.width}
            height={spec.height}
            viewBox={`0 0 ${spec.width} ${spec.height}`}
            className="block"
          >
            {/* Leyenda si no es 8.2b */}
            {!spec.singleColor && (
              <g fontFamily="Segoe UI, Arial, sans-serif" fontSize="11" fill="#475569">
                <line x1="16" y1="26" x2="46" y2="26" stroke="#1E293B" strokeWidth="2.4" />
                <text x="52" y="30">1 diferencia</text>
                <line x1="16" y1="45" x2="46" y2="45" stroke="#1E293B" strokeWidth="2.1" />
                <line x1="16" y1="51" x2="46" y2="51" stroke="#1E293B" strokeWidth="2.1" />
                <text x="52" y="51">2 diferencias</text>
              </g>
            )}

            {spec.edges.map((edge) => {
              const a = posById[edge.u];
              const b = posById[edge.v];
              const st = edgeStatusById.get(edge.id);
              const stroke =
                st?.ok === true
                  ? '#16A34A'
                  : st?.ok === false
                  ? '#DC2626'
                  : '#334155';

              if (edge.requiredDiff === 1) {
                return (
                  <line
                    key={edge.id}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={stroke}
                    strokeWidth={st?.ok === false ? 3.4 : 2.4}
                  />
                );
              }
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const len = Math.hypot(dx, dy) || 1;
              const nx = (-dy / len) * 4;
              const ny = (dx / len) * 4;
              return (
                <g key={edge.id}>
                  <line
                    x1={a.x + nx}
                    y1={a.y + ny}
                    x2={b.x + nx}
                    y2={b.y + ny}
                    stroke={stroke}
                    strokeWidth={st?.ok === false ? 3 : 2.3}
                  />
                  <line
                    x1={a.x - nx}
                    y1={a.y - ny}
                    x2={b.x - nx}
                    y2={b.y - ny}
                    stroke={stroke}
                    strokeWidth={st?.ok === false ? 3 : 2.3}
                  />
                </g>
              );
            })}
          </svg>

          {spec.nodes.map((n) => {
            const b = getBlock(nodeMap[n.id]);
            const d = spec.nodeRadius * 2;
            const isWrongColor = checkResult?.wrongColorNodes.includes(n.id);
            return (
              <button
                key={n.id}
                type="button"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = e.dataTransfer.getData('text/plain');
                  if (dropped) setNode(n.id, dropped);
                }}
                onClick={() => {
                  if (selectedId) setNode(n.id, selectedId);
                  else if (b) setNode(n.id, null);
                }}
                title={
                  b
                    ? `${n.id}: ${describeBlock(b)} (clic para quitar)`
                    : `Círculo ${n.id}: coloca un bloque aquí`
                }
                style={{
                  left: n.x - spec.nodeRadius,
                  top: n.y - spec.nodeRadius,
                  width: d,
                  height: d,
                }}
                className={`absolute rounded-full border-2 flex items-center justify-center transition shadow-xs ${
                  isWrongColor
                    ? 'bg-rose-50 border-rose-600 ring-2 ring-rose-400'
                    : selectedId
                    ? 'bg-blue-50 border-blue-500 border-dashed hover:bg-blue-100'
                    : b
                    ? 'bg-white border-slate-900 hover:border-rose-500'
                    : 'bg-white border-slate-800 hover:bg-slate-50'
                }`}
              >
                {b ? (
                  <DienesBlockSvg block={b} sizePx={spec.nodeRadius > 30 ? 40 : 32} />
                ) : (
                  <span className="text-[10px] font-bold text-slate-300">{n.id}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <BlockTray
        allowedIds={allowedIds}
        usedIds={usedIds}
        selectedId={selectedId}
        onSelect={setSelectedId}
        title={
          spec.singleColor
            ? `Bandeja filtrada (${allowedIds?.length ?? 0} piezas de color ${color82b})`
            : 'Bandeja completa (48 bloques lógicos)'
        }
      />
    </div>
  );
};
