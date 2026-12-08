import {
  Color,
  countDifferences,
  describeBlock,
  getBlock,
  getDifferenceDetails,
  SUBSET_84_12_IDS,
} from '../types/dienes';

// -------------------- 8.1 SERPIENTE --------------------
export interface SnakeEdgeStatus {
  fromIndex: number;
  toIndex: number;
  actualDiff: number;
  ok: boolean;
  isClosure?: boolean;
}

export interface SnakeValidationResult {
  placedCount: number;
  duplicates: string[];
  edgeResults: SnakeEdgeStatus[];
  closureResult: SnakeEdgeStatus | null;
  allEdgesOk: boolean;
  isComplete48: boolean;
  isValid: boolean;
  summary: string;
}

export function validateSnake(
  slots: (string | null)[],
  requiredDiff: 1 | 2,
  isClosed: boolean
): SnakeValidationResult {
  const seen = new Map<string, number>();
  const duplicatesSet = new Set<string>();
  let placedCount = 0;

  for (const id of slots) {
    if (!id) continue;
    placedCount++;
    seen.set(id, (seen.get(id) ?? 0) + 1);
    if ((seen.get(id) ?? 0) > 1) duplicatesSet.add(id);
  }

  const edgeResults: SnakeEdgeStatus[] = [];
  for (let i = 0; i < slots.length - 1; i++) {
    const a = getBlock(slots[i]);
    const b = getBlock(slots[i + 1]);
    if (a && b) {
      const actualDiff = countDifferences(a, b);
      edgeResults.push({
        fromIndex: i,
        toIndex: i + 1,
        actualDiff,
        ok: actualDiff === requiredDiff,
      });
    }
  }

  // Comprobar huecos intermedios (si hay una pieza después de un hueco vacío)
  let hasGaps = false;
  let seenEmpty = false;
  for (const id of slots) {
    if (!id) seenEmpty = true;
    else if (seenEmpty) {
      hasGaps = true;
      break;
    }
  }

  let closureResult: SnakeEdgeStatus | null = null;
  const isComplete48 = placedCount === 48 && slots.length === 48 && duplicatesSet.size === 0;
  if (isClosed && isComplete48) {
    const first = getBlock(slots[0]);
    const last = getBlock(slots[47]);
    if (first && last) {
      const actualDiff = countDifferences(last, first);
      closureResult = {
        fromIndex: 47,
        toIndex: 0,
        actualDiff,
        ok: actualDiff === requiredDiff,
        isClosure: true,
      };
    }
  }

  const duplicates = Array.from(duplicatesSet);
  const badEdges = edgeResults.filter((e) => !e.ok);
  const allEdgesOk =
    badEdges.length === 0 &&
    !hasGaps &&
    duplicates.length === 0 &&
    (!isClosed || !isComplete48 || (closureResult?.ok ?? false));

  let summary = '';
  if (placedCount === 0) {
    summary = 'Coloca al menos dos piezas consecutivas para comprobar tu serpiente.';
  } else if (duplicates.length > 0) {
    summary = `Hay ${duplicates.length} pieza(s) repetida(s). Cada bloque del juego puede usarse una sola vez.`;
  } else if (hasGaps) {
    summary = 'Hay huecos vacíos entre piezas colocadas. Coloca la serpiente de forma continua desde la casilla 1.';
  } else if (badEdges.length > 0) {
    const firstBad = badEdges[0];
    summary = `Se han detectado ${badEdges.length} enlace(s) incorrecto(s). Por ejemplo, entre la casilla ${firstBad.fromIndex + 1} y la ${firstBad.toIndex + 1} hay ${firstBad.actualDiff} diferencia(s) (se piden ${requiredDiff}).`;
  } else if (isClosed && isComplete48 && closureResult && !closureResult.ok) {
    summary = `Los 47 enlaces internos son correctos, pero el cierre entre la pieza 48 y la 1 tiene ${closureResult.actualDiff} diferencia(s) en lugar de ${requiredDiff}.`;
  } else if (isClosed && !isComplete48) {
    summary = `De momento llevas ${placedCount}/48 piezas y todos los enlaces colocados son correctos (${requiredDiff} dif.). Completa las 48 para cerrar el ciclo.`;
  } else if (isComplete48) {
    summary = isClosed
      ? `¡Excelente! Serpiente cerrada de ${requiredDiff} diferencia(s) completa con las 48 piezas.`
      : `¡Excelente! Has completado la serpiente de ${requiredDiff} diferencia(s) con las 48 piezas.`;
  } else {
    summary = `Llevas ${placedCount} de 48 piezas y todos los enlaces colocados cumplen exactamente ${requiredDiff} diferencia(s).`;
  }

  return {
    placedCount,
    duplicates,
    edgeResults,
    closureResult,
    allEdgesOk,
    isComplete48,
    isValid: allEdgesOk && placedCount >= 2,
    summary,
  };
}

// -------------------- 8.2 DIAGRAMAS (ARNOLD Y KOTHE) --------------------
export interface GraphEdgeDef {
  id: string;
  u: string;
  v: string;
  requiredDiff: 1 | 2;
}

export interface GraphEdgeStatus {
  id: string;
  u: string;
  v: string;
  requiredDiff: 1 | 2;
  actualDiff: number | null;
  ok: boolean | null; // null si falta uno de los nodos
}

export interface GraphValidationResult {
  placedCount: number;
  totalNodes: number;
  duplicates: string[];
  wrongColorNodes: string[];
  edgeStatuses: GraphEdgeStatus[];
  isValid: boolean;
  isComplete: boolean;
  summary: string;
}

export function validateGraph(
  nodeIds: string[],
  edges: GraphEdgeDef[],
  placedMap: Record<string, string | null>,
  requiredColor: Color | null
): GraphValidationResult {
  const seen = new Map<string, number>();
  const duplicatesSet = new Set<string>();
  const wrongColorNodes: string[] = [];
  let placedCount = 0;

  for (const nid of nodeIds) {
    const bid = placedMap[nid];
    if (!bid) continue;
    placedCount++;
    seen.set(bid, (seen.get(bid) ?? 0) + 1);
    if ((seen.get(bid) ?? 0) > 1) duplicatesSet.add(bid);
    if (requiredColor) {
      const b = getBlock(bid);
      if (b && b.color !== requiredColor) wrongColorNodes.push(nid);
    }
  }

  const edgeStatuses: GraphEdgeStatus[] = edges.map((e) => {
    const bu = getBlock(placedMap[e.u]);
    const bv = getBlock(placedMap[e.v]);
    if (!bu || !bv) {
      return { id: e.id, u: e.u, v: e.v, requiredDiff: e.requiredDiff, actualDiff: null, ok: null };
    }
    const actualDiff = countDifferences(bu, bv);
    return {
      id: e.id,
      u: e.u,
      v: e.v,
      requiredDiff: e.requiredDiff,
      actualDiff,
      ok: actualDiff === e.requiredDiff,
    };
  });

  const duplicates = Array.from(duplicatesSet);
  const badEdges = edgeStatuses.filter((s) => s.ok === false);
  const isComplete = placedCount === nodeIds.length;
  const isValid =
    isComplete &&
    duplicates.length === 0 &&
    wrongColorNodes.length === 0 &&
    badEdges.length === 0;

  let summary = '';
  if (placedCount === 0) {
    summary = 'Coloca bloques en los círculos del diagrama para comprobar las conexiones.';
  } else if (duplicates.length > 0) {
    summary = `Hay ${duplicates.length} pieza(s) repetida(s) en el diagrama.`;
  } else if (wrongColorNodes.length > 0) {
    summary = `Este diagrama requiere bloques de un único color (${requiredColor}). Revisa los círculos marcados.`;
  } else if (badEdges.length > 0) {
    const first = badEdges[0];
    summary = `Hay ${badEdges.length} conexión(es) incorrecta(s). Por ejemplo, la unión ${first.u}–${first.v} tiene ${first.actualDiff} diferencia(s) y exige ${first.requiredDiff}.`;
  } else if (!isComplete) {
    summary = `Llevas ${placedCount}/${nodeIds.length} círculos y todas las uniones completas hasta ahora son correctas.`;
  } else {
    summary = `¡Perfecto! Todos los ${nodeIds.length} bloques y las ${edges.length} conexiones cumplen las reglas del diagrama.`;
  }

  return {
    placedCount,
    totalNodes: nodeIds.length,
    duplicates,
    wrongColorNodes,
    edgeStatuses,
    isValid,
    isComplete,
    summary,
  };
}

// -------------------- 8.3 DIANA DE DIFERENCIAS --------------------
export type DianaZone = 'A' | 'B' | 'C' | 'D';

export interface DianaMisplacedItem {
  blockId: string;
  placedZone: DianaZone;
  expectedDiff: number;
  actualDiff: number;
  diffs: string[];
}

export interface DianaValidationResult {
  hasInitial: boolean;
  totalAllowed: number;
  placedInZonesCount: number;
  duplicates: string[];
  outOfSubset: string[];
  misplaced: DianaMisplacedItem[];
  counts: Record<DianaZone, number>;
  isComplete: boolean;
  isValid: boolean;
  summary: string;
}

const ZONE_TO_DIFF: Record<DianaZone, number> = { A: 1, B: 2, C: 3, D: 4 };

export function validateDiana(
  initialId: string | null,
  zones: Record<DianaZone, string[]>,
  allowedIds: string[]
): DianaValidationResult {
  const counts: Record<DianaZone, number> = {
    A: zones.A.length,
    B: zones.B.length,
    C: zones.C.length,
    D: zones.D.length,
  };
  const allowedSet = new Set(allowedIds);
  const placedInZonesCount = counts.A + counts.B + counts.C + counts.D;

  const initialBlock = getBlock(initialId);
  if (!initialBlock || !allowedSet.has(initialBlock.id)) {
    return {
      hasInitial: false,
      totalAllowed: allowedIds.length,
      placedInZonesCount,
      duplicates: [],
      outOfSubset: [],
      misplaced: [],
      counts,
      isComplete: false,
      isValid: false,
      summary: 'Primero coloca una pieza de referencia en la zona sombreada superior izquierda.',
    };
  }

  const seen = new Map<string, number>([[initialBlock.id, 1]]);
  const duplicatesSet = new Set<string>();
  const outOfSubset: string[] = [];
  const misplaced: DianaMisplacedItem[] = [];

  (['A', 'B', 'C', 'D'] as DianaZone[]).forEach((zone) => {
    const expectedDiff = ZONE_TO_DIFF[zone];
    for (const bid of zones[zone]) {
      seen.set(bid, (seen.get(bid) ?? 0) + 1);
      if ((seen.get(bid) ?? 0) > 1) duplicatesSet.add(bid);
      if (!allowedSet.has(bid)) outOfSubset.push(bid);
      const b = getBlock(bid);
      if (b) {
        const actualDiff = countDifferences(initialBlock, b);
        if (actualDiff !== expectedDiff) {
          misplaced.push({
            blockId: bid,
            placedZone: zone,
            expectedDiff,
            actualDiff,
            diffs: getDifferenceDetails(initialBlock, b),
          });
        }
      }
    }
  });

  const duplicates = Array.from(duplicatesSet);
  const expectedPlaced = allowedIds.length - 1;
  const isComplete = placedInZonesCount === expectedPlaced && duplicates.length === 0;
  const isValid =
    isComplete && outOfSubset.length === 0 && misplaced.length === 0;

  let summary = '';
  if (outOfSubset.length > 0) {
    summary = 'Hay piezas que no pertenecen al subconjunto de esta actividad.';
  } else if (duplicates.length > 0) {
    summary = 'Hay alguna pieza colocada más de una vez (incluida la de referencia).';
  } else if (misplaced.length > 0) {
    const ex = misplaced[0];
    const b = getBlock(ex.blockId);
    summary = `Hay ${misplaced.length} bloque(s) en zona incorrecta. P. ej., «${b ? describeBlock(b) : ex.blockId}» está en zona ${ex.placedZone} (${ex.expectedDiff} dif.), pero tiene ${ex.actualDiff} diferencia(s) con el bloque inicial (difiere en el/los descriptor/es: ${ex.diffs.join(', ') || 'ninguno'}).`;
  } else if (!isComplete) {
    summary = `Todos los bloques ubicados hasta ahora (${placedInZonesCount}/${expectedPlaced}) están en su zona correcta. Recuento actual: A=${counts.A}, B=${counts.B}, C=${counts.C}, D=${counts.D}.`;
  } else {
    summary = `¡Diana completada sin errores! Recuento final: A=${counts.A}, B=${counts.B}, C=${counts.C}, D=${counts.D}.`;
  }

  return {
    hasInitial: true,
    totalAllowed: allowedIds.length,
    placedInZonesCount,
    duplicates,
    outOfSubset,
    misplaced,
    counts,
    isComplete,
    isValid,
    summary,
  };
}

// -------------------- 8.4 CUADRÍCULA 4x3 --------------------
export interface ArrowStatus84 {
  id: string;
  kind: 'orth' | 'diag';
  aRow: number;
  aCol: number;
  bRow: number;
  bCol: number;
  requiredDiff: 1 | 2;
  actualDiff: number | null;
  ok: boolean | null;
}

export interface Grid84ValidationResult {
  placedCount: number;
  duplicates: string[];
  wrongSubset: string[];
  arrows: ArrowStatus84[];
  isComplete: boolean;
  isValid: boolean;
  summary: string;
}

export function validateGrid84(
  cells: (string | null)[], // 12 elementos (3 filas x 4 columnas)
  checkDiagonals: boolean
): Grid84ValidationResult {
  const allowedSet = new Set(SUBSET_84_12_IDS);
  const seen = new Map<string, number>();
  const duplicatesSet = new Set<string>();
  const wrongSubset: string[] = [];
  let placedCount = 0;

  for (const bid of cells) {
    if (!bid) continue;
    placedCount++;
    seen.set(bid, (seen.get(bid) ?? 0) + 1);
    if ((seen.get(bid) ?? 0) > 1) duplicatesSet.add(bid);
    if (!allowedSet.has(bid)) wrongSubset.push(bid);
  }

  const arrows: ArrowStatus84[] = [];
  const checkPair = (
    id: string,
    kind: 'orth' | 'diag',
    r1: number,
    c1: number,
    r2: number,
    c2: number,
    requiredDiff: 1 | 2
  ) => {
    const a = getBlock(cells[r1 * 4 + c1]);
    const b = getBlock(cells[r2 * 4 + c2]);
    if (!a || !b) {
      arrows.push({ id, kind, aRow: r1, aCol: c1, bRow: r2, bCol: c2, requiredDiff, actualDiff: null, ok: null });
      return;
    }
    const actualDiff = countDifferences(a, b);
    arrows.push({
      id,
      kind,
      aRow: r1,
      aCol: c1,
      bRow: r2,
      bCol: c2,
      requiredDiff,
      actualDiff,
      ok: actualDiff === requiredDiff,
    });
  };

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      if (c + 1 < 4) checkPair(`H_${r}_${c}`, 'orth', r, c, r, c + 1, 2);
      if (r + 1 < 3) checkPair(`V_${r}_${c}`, 'orth', r, c, r + 1, c, 2);
      if (checkDiagonals && r > 0 && c + 1 < 4) {
        checkPair(`D_${r}_${c}`, 'diag', r, c, r - 1, c + 1, 1);
      }
    }
  }

  const duplicates = Array.from(duplicatesSet);
  const badOrth = arrows.filter((a) => a.kind === 'orth' && a.ok === false);
  const badDiag = arrows.filter((a) => a.kind === 'diag' && a.ok === false);
  const isComplete = placedCount === 12;
  const isValid =
    isComplete &&
    duplicates.length === 0 &&
    wrongSubset.length === 0 &&
    badOrth.length === 0 &&
    badDiag.length === 0;

  let summary = '';
  if (placedCount === 0) {
    summary = 'Coloca los 12 bloques pequeños y gruesos en las casillas de la cuadrícula.';
  } else if (duplicates.length > 0 || wrongSubset.length > 0) {
    summary = 'Usa cada uno de los 12 bloques pequeños y gruesos exactamente una vez.';
  } else if (badOrth.length > 0) {
    summary = `Hay ${badOrth.length} flecha(s) gruesa(s) incorrecta(s): los bloques adyacentes deben diferir en forma y color (2 diferencias).`;
  } else if (badDiag.length > 0) {
    summary = `Las flechas gruesas están bien, pero hay ${badDiag.length} flecha(s) fina(s) diagonal(es) que no cumplen tener exactamente 1 diferencia.`;
  } else if (!isComplete) {
    summary = `Llevas ${placedCount}/12 bloques colocados y todas las flechas evaluadas hasta ahora son correctas.`;
  } else {
    summary = checkDiagonals
      ? '¡Fantástico! Cumples simultáneamente las 17 flechas gruesas (2 dif.) y las 6 diagonales finas (1 dif.).'
      : '¡Cuadrícula completada! Todas las flechas gruesas cumplen distinto color y distinta forma.';
  }

  return {
    placedCount,
    duplicates,
    wrongSubset,
    arrows,
    isComplete,
    isValid,
    summary,
  };
}

// -------------------- 8.5 TAPETE 5x5 --------------------
export interface Cell85Status {
  row: number;
  col: number;
  expected: number | null;
  userValue: number | null;
  ok: boolean | null;
}

export interface Grid85ValidationResult {
  topPlaced: number;
  leftPlaced: number;
  wrongSizeTop: number[];
  wrongSizeLeft: number[];
  duplicates: string[];
  cells: Cell85Status[][];
  computedSum: number | null;
  computedMax: number | null;
  userSum: number | null;
  allNumbersEntered: boolean;
  allNumbersCorrect: boolean;
  isValid: boolean;
  summary: string;
}

export function computeMatrix85FromIds(
  topIds: (string | null)[],
  leftIds: (string | null)[]
): { matrix: (number | null)[][]; total: number | null; maxVal: number | null } {
  const matrix: (number | null)[][] = [];
  let allDefined = true;
  let total = 0;
  let maxVal = 0;

  for (let r = 0; r < 5; r++) {
    const rowArr: (number | null)[] = [];
    const lb = getBlock(leftIds[r]);
    for (let c = 0; c < 5; c++) {
      const tb = getBlock(topIds[c]);
      if (lb && tb) {
        const d = countDifferences(lb, tb);
        rowArr.push(d);
        total += d;
        if (d > maxVal) maxVal = d;
      } else {
        rowArr.push(null);
        allDefined = false;
      }
    }
    matrix.push(rowArr);
  }

  return {
    matrix,
    total: allDefined ? total : null,
    maxVal: allDefined ? maxVal : null,
  };
}

export function validateGrid85(
  topIds: (string | null)[],
  leftIds: (string | null)[],
  userNumbers: (number | null)[][],
  mode: 'manual' | 'explore'
): Grid85ValidationResult {
  const wrongSizeTop: number[] = [];
  const wrongSizeLeft: number[] = [];
  const seen = new Map<string, number>();
  const duplicatesSet = new Set<string>();
  let topPlaced = 0;
  let leftPlaced = 0;

  topIds.forEach((id, i) => {
    if (!id) return;
    topPlaced++;
    seen.set(id, (seen.get(id) ?? 0) + 1);
    if ((seen.get(id) ?? 0) > 1) duplicatesSet.add(id);
    const b = getBlock(id);
    if (b && b.size !== 'grande') wrongSizeTop.push(i);
  });

  leftIds.forEach((id, i) => {
    if (!id) return;
    leftPlaced++;
    seen.set(id, (seen.get(id) ?? 0) + 1);
    if ((seen.get(id) ?? 0) > 1) duplicatesSet.add(id);
    const b = getBlock(id);
    if (b && b.size !== 'pequeno') wrongSizeLeft.push(i);
  });

  const { matrix, total: computedSum, maxVal: computedMax } = computeMatrix85FromIds(topIds, leftIds);

  let allNumbersEntered = true;
  let wrongCount = 0;
  let userSumTotal = 0;
  const cells: Cell85Status[][] = [];

  for (let r = 0; r < 5; r++) {
    const rowCells: Cell85Status[] = [];
    for (let c = 0; c < 5; c++) {
      const expected = matrix[r][c];
      const u = mode === 'explore' ? expected : userNumbers[r][c];
      if (u === null || Number.isNaN(u)) {
        allNumbersEntered = false;
      } else {
        userSumTotal += u;
      }
      let ok: boolean | null = null;
      if (expected !== null && u !== null && !Number.isNaN(u)) {
        ok = u === expected;
        if (!ok) wrongCount++;
      }
      rowCells.push({ row: r, col: c, expected, userValue: u, ok });
    }
    cells.push(rowCells);
  }

  const duplicates = Array.from(duplicatesSet);
  const blocksComplete = topPlaced === 5 && leftPlaced === 5;
  const blocksValid = blocksComplete && duplicates.length === 0 && wrongSizeTop.length === 0 && wrongSizeLeft.length === 0;
  const allNumbersCorrect = wrongCount === 0 && allNumbersEntered && blocksValid;
  const isValid = blocksValid && (mode === 'explore' || allNumbersCorrect);

  let summary = '';
  if (duplicates.length > 0) {
    summary = 'Has repetido algún bloque. Selecciona 5 bloques grandes y 5 pequeños distintos.';
  } else if (wrongSizeTop.length > 0 || wrongSizeLeft.length > 0) {
    summary = 'Recuerda: arriba (A–E) van 5 bloques GRANDES y a la izquierda (a–e) van 5 bloques PEQUEÑOS.';
  } else if (!blocksComplete) {
    summary = `Coloca los 5 bloques grandes arriba (${topPlaced}/5) y los 5 pequeños a la izquierda (${leftPlaced}/5).`;
  } else if (mode === 'explore') {
    summary = `Configuración válida. Máximo actual: ${computedMax} | Suma total actual: ${computedSum}. ¡Prueba combinaciones para intentar superar tu marca!`;
  } else if (!allNumbersEntered) {
    summary = wrongCount > 0
      ? `Faltan círculos por rellenar y además hay ${wrongCount} número(s) incorrecto(s) marcado(s) en rojo.`
      : 'Los 10 bloques están bien colocados. Completa los 25 círculos con el número de diferencias (1 a 4).';
  } else if (wrongCount > 0) {
    summary = `Hay ${wrongCount} círculo(s) con un número incorrecto (marcados en rojo). Revísalos contando en cuántos descriptores (forma, color, tamaño y grosor) tienen atributos distintos.`;
  } else {
    summary = `¡Todos los 25 números son correctos! Valor máximo obtenido: ${computedMax} | Suma total: ${computedSum}.`;
  }

  return {
    topPlaced,
    leftPlaced,
    wrongSizeTop,
    wrongSizeLeft,
    duplicates,
    cells,
    computedSum,
    computedMax,
    userSum: allNumbersEntered ? userSumTotal : null,
    allNumbersEntered,
    allNumbersCorrect,
    isValid,
    summary,
  };
}
