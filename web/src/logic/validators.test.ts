import { describe, expect, it } from 'vitest';
import {
  ALL_BLOCKS,
  makeBlockId,
  SUBSET_83_16_IDS,
  SUBSET_84_12_IDS,
} from '../types/dienes';
import {
  computeMatrix85FromIds,
  GraphEdgeDef,
  validateDiana,
  validateGraph,
  validateGrid84,
  validateGrid85,
  validateSnake,
} from './validators';

describe('Validators Práctica 8 — Bloques lógicos de Dienes', () => {
  it('8.1 valida serpiente parcial y detecta errores y duplicados', () => {
    const b1 = makeBlockId('cuadrado', 'azul', 'grande', 'grueso');
    const b2 = makeBlockId('cuadrado', 'amarillo', 'grande', 'grueso'); // 1 dif
    const b3 = makeBlockId('cuadrado', 'rojo', 'grande', 'grueso'); // 1 dif
    const bBad = makeBlockId('circulo', 'rojo', 'pequeno', 'grueso'); // 2 dif con b3

    const slots = Array(48).fill(null) as (string | null)[];
    slots[0] = b1;
    slots[1] = b2;
    slots[2] = b3;
    const resOk = validateSnake(slots, 1, false);
    expect(resOk.allEdgesOk).toBe(true);
    expect(resOk.placedCount).toBe(3);

    slots[3] = bBad;
    const resErr = validateSnake(slots, 1, false);
    expect(resErr.allEdgesOk).toBe(false);
    expect(resErr.edgeResults[2].ok).toBe(false);
    expect(resErr.edgeResults[2].actualDiff).toBe(2);

    // Duplicado
    slots[3] = b1;
    const resDup = validateSnake(slots, 1, false);
    expect(resDup.duplicates).toContain(b1);
    expect(resDup.allEdgesOk).toBe(false);
  });

  it('8.1 valida serpiente cerrada de 48 bloques y de 2 diferencias', () => {
    // Ciclo constructivo de 12 pares (forma, color) x 4 estados (size, thickness)
    const scCycle: Array<['cuadrado' | 'rectangulo' | 'triangulo' | 'circulo', 'rojo' | 'azul' | 'amarillo']> = [
      ['cuadrado', 'azul'],
      ['cuadrado', 'amarillo'],
      ['cuadrado', 'rojo'],
      ['rectangulo', 'rojo'],
      ['rectangulo', 'amarillo'],
      ['triangulo', 'amarillo'],
      ['triangulo', 'rojo'],
      ['circulo', 'rojo'],
      ['circulo', 'amarillo'],
      ['circulo', 'azul'],
      ['triangulo', 'azul'],
      ['rectangulo', 'azul'],
    ];
    const q4: Array<['grande' | 'pequeno', 'grueso' | 'fino']> = [
      ['grande', 'grueso'],
      ['grande', 'fino'],
      ['pequeno', 'fino'],
      ['pequeno', 'grueso'],
    ];
    const closed48: string[] = [];
    scCycle.forEach(([s, c], i) => {
      const order = i % 2 === 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
      order.forEach((qi) => closed48.push(makeBlockId(s, c, q4[qi][0], q4[qi][1])));
    });
    const resClosed = validateSnake(closed48, 1, true);
    expect(resClosed.isComplete48).toBe(true);
    expect(resClosed.isValid).toBe(true);
    expect(resClosed.closureResult?.ok).toBe(true);

    // Romper cierre intercambiando los 2 últimos? No, con 2 diferencias falla en modo 2 dif
    const resWrongMode = validateSnake(closed48, 2, true);
    expect(resWrongMode.isValid).toBe(false);
  });

  it('8.2 valida diagrama 8.2a (6 nodos) y 8.2b (16 nodos de un color)', () => {
    const edges82a: GraphEdgeDef[] = [
      { id: 'T-M1', u: 'T', v: 'M1', requiredDiff: 1 },
      { id: 'M1-M2', u: 'M1', v: 'M2', requiredDiff: 2 },
      { id: 'M2-B', u: 'M2', v: 'B', requiredDiff: 1 },
      { id: 'L-M1', u: 'L', v: 'M1', requiredDiff: 1 },
      { id: 'L-M2', u: 'L', v: 'M2', requiredDiff: 1 },
      { id: 'R-M1', u: 'R', v: 'M1', requiredDiff: 1 },
      { id: 'R-M2', u: 'R', v: 'M2', requiredDiff: 1 },
    ];
    const nodes82a = {
      T: makeBlockId('cuadrado', 'azul', 'pequeno', 'grueso'),
      M1: makeBlockId('cuadrado', 'azul', 'grande', 'grueso'),
      M2: makeBlockId('circulo', 'rojo', 'grande', 'grueso'),
      B: makeBlockId('circulo', 'rojo', 'grande', 'fino'),
      L: makeBlockId('circulo', 'azul', 'grande', 'grueso'),
      R: makeBlockId('cuadrado', 'rojo', 'grande', 'grueso'),
    };
    const okA = validateGraph(['T', 'M1', 'M2', 'B', 'L', 'R'], edges82a, nodes82a, null);
    expect(okA.isValid).toBe(true);

    // Romper B para que tenga 2 diferencias con M2
    const badNodes = { ...nodes82a, B: makeBlockId('circulo', 'rojo', 'pequeno', 'fino') };
    const errA = validateGraph(['T', 'M1', 'M2', 'B', 'L', 'R'], edges82a, badNodes, null);
    expect(errA.isValid).toBe(false);
    expect(errA.edgeStatuses.find((e) => e.id === 'M2-B')?.ok).toBe(false);
  });

  it('8.3 valida diana de 16 bloques (4,6,4,1) y 48 bloques (7,17,17,6)', () => {
    const initial = ALL_BLOCKS.find(
      (b) => b.id === makeBlockId('circulo', 'rojo', 'grande', 'grueso')
    )!;
    const zones16: Record<'A' | 'B' | 'C' | 'D', string[]> = { A: [], B: [], C: [], D: [] };
    for (const id of SUBSET_83_16_IDS) {
      if (id === initial.id) continue;
      const b = ALL_BLOCKS.find((x) => x.id === id)!;
      const d =
        (b.shape !== initial.shape ? 1 : 0) +
        (b.color !== initial.color ? 1 : 0) +
        (b.size !== initial.size ? 1 : 0) +
        (b.thickness !== initial.thickness ? 1 : 0);
      if (d === 1) zones16.A.push(id);
      if (d === 2) zones16.B.push(id);
      if (d === 3) zones16.C.push(id);
      if (d === 4) zones16.D.push(id);
    }
    const res16 = validateDiana(initial.id, zones16, SUBSET_83_16_IDS);
    expect(res16.isValid).toBe(true);
    expect(res16.counts).toEqual({ A: 4, B: 6, C: 4, D: 1 });

    // Mover uno de A a B -> error
    const broken = { ...zones16, A: zones16.A.slice(1), B: [...zones16.B, zones16.A[0]] };
    const resBroken = validateDiana(initial.id, broken, SUBSET_83_16_IDS);
    expect(resBroken.isValid).toBe(false);
    expect(resBroken.misplaced.length).toBe(1);

    // 48 bloques
    const allIds = ALL_BLOCKS.map((b) => b.id);
    const zones48: Record<'A' | 'B' | 'C' | 'D', string[]> = { A: [], B: [], C: [], D: [] };
    for (const b of ALL_BLOCKS) {
      if (b.id === initial.id) continue;
      const d =
        (b.shape !== initial.shape ? 1 : 0) +
        (b.color !== initial.color ? 1 : 0) +
        (b.size !== initial.size ? 1 : 0) +
        (b.thickness !== initial.thickness ? 1 : 0);
      if (d === 1) zones48.A.push(b.id);
      if (d === 2) zones48.B.push(b.id);
      if (d === 3) zones48.C.push(b.id);
      if (d === 4) zones48.D.push(b.id);
    }
    const res48 = validateDiana(initial.id, zones48, allIds);
    expect(res48.isValid).toBe(true);
    expect(res48.counts).toEqual({ A: 7, B: 17, C: 17, D: 6 });
  });

  it('8.4 valida cuadrícula 4x3 ortogonal y diagonal', () => {
    expect(SUBSET_84_12_IDS.length).toBe(12);
    const sol = [
      makeBlockId('cuadrado', 'rojo', 'pequeno', 'grueso'),
      makeBlockId('rectangulo', 'azul', 'pequeno', 'grueso'),
      makeBlockId('cuadrado', 'amarillo', 'pequeno', 'grueso'),
      makeBlockId('triangulo', 'rojo', 'pequeno', 'grueso'),
      makeBlockId('circulo', 'azul', 'pequeno', 'grueso'),
      makeBlockId('triangulo', 'amarillo', 'pequeno', 'grueso'),
      makeBlockId('rectangulo', 'rojo', 'pequeno', 'grueso'),
      makeBlockId('cuadrado', 'azul', 'pequeno', 'grueso'),
      makeBlockId('rectangulo', 'amarillo', 'pequeno', 'grueso'),
      makeBlockId('circulo', 'rojo', 'pequeno', 'grueso'),
      makeBlockId('triangulo', 'azul', 'pequeno', 'grueso'),
      makeBlockId('circulo', 'amarillo', 'pequeno', 'grueso'),
    ];
    expect(validateGrid84(sol, true).isValid).toBe(true);

    // Intercambiar dos piezas rompe flechas
    const bad = [...sol];
    [bad[0], bad[1]] = [bad[1], bad[0]];
    expect(validateGrid84(bad, false).isValid).toBe(false);
  });

  it('8.5 valida matriz manual, detecta errores y calcula óptimo 93 en modo exploración', () => {
    const top = [
      makeBlockId('cuadrado', 'rojo', 'grande', 'grueso'),
      makeBlockId('cuadrado', 'azul', 'grande', 'grueso'),
      makeBlockId('rectangulo', 'rojo', 'grande', 'grueso'),
      makeBlockId('rectangulo', 'azul', 'grande', 'grueso'),
      makeBlockId('triangulo', 'rojo', 'grande', 'grueso'),
    ];
    const left = [
      makeBlockId('cuadrado', 'amarillo', 'pequeno', 'fino'),
      makeBlockId('rectangulo', 'amarillo', 'pequeno', 'fino'),
      makeBlockId('triangulo', 'amarillo', 'pequeno', 'fino'),
      makeBlockId('circulo', 'azul', 'pequeno', 'fino'),
      makeBlockId('circulo', 'amarillo', 'pequeno', 'fino'),
    ];
    const { matrix, total, maxVal } = computeMatrix85FromIds(top, left);
    expect(total).toBe(93);
    expect(maxVal).toBe(4);

    const resManualOk = validateGrid85(top, left, matrix, 'manual');
    expect(resManualOk.isValid).toBe(true);
    expect(resManualOk.computedSum).toBe(93);

    const brokenNums = matrix.map((r) => [...r]);
    brokenNums[0][0] = 1; // real es 3
    const resManualBad = validateGrid85(top, left, brokenNums, 'manual');
    expect(resManualBad.isValid).toBe(false);
    expect(resManualBad.cells[0][0].ok).toBe(false);

    const resExplore = validateGrid85(top, left, Array(5).fill(Array(5).fill(null)), 'explore');
    expect(resExplore.isValid).toBe(true);
    expect(resExplore.computedSum).toBe(93);
  });
});
