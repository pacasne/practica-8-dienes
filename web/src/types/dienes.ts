export type Shape = 'cuadrado' | 'rectangulo' | 'triangulo' | 'circulo';
export type Color = 'rojo' | 'azul' | 'amarillo';
export type Size = 'grande' | 'pequeno';
export type Thickness = 'grueso' | 'fino';

export interface DienesBlock {
  id: string;
  shape: Shape;
  color: Color;
  size: Size;
  thickness: Thickness;
}

export const SHAPES: Shape[] = ['cuadrado', 'rectangulo', 'triangulo', 'circulo'];
export const COLORS: Color[] = ['rojo', 'azul', 'amarillo'];
export const SIZES: Size[] = ['grande', 'pequeno'];
export const THICKNESSES: Thickness[] = ['grueso', 'fino'];

export const SHAPE_LABELS: Record<Shape, string> = {
  cuadrado: 'Cuadrado',
  rectangulo: 'Rectángulo',
  triangulo: 'Triángulo',
  circulo: 'Círculo',
};

export const COLOR_LABELS: Record<Color, string> = {
  rojo: 'rojo',
  azul: 'azul',
  amarillo: 'amarillo',
};

export const SIZE_LABELS: Record<Size, string> = {
  grande: 'grande',
  pequeno: 'pequeño',
};

export const THICKNESS_LABELS: Record<Thickness, string> = {
  grueso: 'grueso',
  fino: 'delgado',
};

export function makeBlockId(
  shape: Shape,
  color: Color,
  size: Size,
  thickness: Thickness
): string {
  return `${shape}_${color}_${size}_${thickness}`;
}

export const ALL_BLOCKS: DienesBlock[] = (() => {
  const list: DienesBlock[] = [];
  for (const shape of SHAPES) {
    for (const color of COLORS) {
      for (const size of SIZES) {
        for (const thickness of THICKNESSES) {
          list.push({
            id: makeBlockId(shape, color, size, thickness),
            shape,
            color,
            size,
            thickness,
          });
        }
      }
    }
  }
  return list;
})();

export const BLOCK_MAP: Record<string, DienesBlock> = Object.fromEntries(
  ALL_BLOCKS.map((b) => [b.id, b])
);

export function getBlock(id: string | null | undefined): DienesBlock | null {
  if (!id) return null;
  return BLOCK_MAP[id] ?? null;
}

export function describeBlock(b: DienesBlock): string {
  return `${SHAPE_LABELS[b.shape]} ${COLOR_LABELS[b.color]} ${SIZE_LABELS[b.size]} ${THICKNESS_LABELS[b.thickness]}`;
}

export function countDifferences(a: DienesBlock, b: DienesBlock): number {
  return (
    (a.shape !== b.shape ? 1 : 0) +
    (a.color !== b.color ? 1 : 0) +
    (a.size !== b.size ? 1 : 0) +
    (a.thickness !== b.thickness ? 1 : 0)
  );
}

export function getDifferenceDetails(a: DienesBlock, b: DienesBlock): string[] {
  const diffs: string[] = [];
  if (a.shape !== b.shape) diffs.push('forma');
  if (a.color !== b.color) diffs.push('color');
  if (a.size !== b.size) diffs.push('tamaño');
  if (a.thickness !== b.thickness) diffs.push('grosor');
  return diffs;
}

export const SUBSET_83_16_IDS: string[] = ALL_BLOCKS.filter(
  (b) =>
    (b.color === 'rojo' || b.color === 'amarillo') &&
    (b.shape === 'circulo' || b.shape === 'triangulo')
).map((b) => b.id);

export const SUBSET_84_12_IDS: string[] = ALL_BLOCKS.filter(
  (b) => b.size === 'pequeno' && b.thickness === 'grueso'
).map((b) => b.id);
