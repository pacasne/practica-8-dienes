import React from 'react';
import { X } from 'lucide-react';
import { DienesBlockSvg } from './DienesBlockSvg';
import { makeBlockId } from '../types/dienes';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const NotationModal: React.FC<Props> = ({ open, onClose }) => {
  if (!open) return null;

  const examples = [
    {
      id: makeBlockId('triangulo', 'azul', 'grande', 'grueso'),
      text: 'Triángulo azul, grande y grueso',
    },
    {
      id: makeBlockId('circulo', 'rojo', 'pequeno', 'fino'),
      text: 'Círculo rojo, pequeño y delgado',
    },
    {
      id: makeBlockId('rectangulo', 'amarillo', 'grande', 'fino'),
      text: 'Rectángulo amarillo, grande y delgado',
    },
    {
      id: makeBlockId('rectangulo', 'amarillo', 'pequeno', 'fino'),
      text: 'Rectángulo amarillo, pequeño y delgado',
    },
    {
      id: makeBlockId('circulo', 'rojo', 'grande', 'grueso'),
      text: 'Círculo rojo, grande y grueso',
    },
    {
      id: makeBlockId('rectangulo', 'amarillo', 'grande', 'grueso'),
      text: 'Rectángulo amarillo, grande y grueso',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-2xl w-full shadow-xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-amber-50">
          <h2 className="font-bold text-amber-950 text-base">
            Notación de los bloques lógicos de Dienes (Tema 5)
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-amber-900 hover:bg-amber-200/60"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm text-slate-700">
          <p>
            El conjunto completo consta de <strong>48 bloques</strong> definidos por{' '}
            <strong>4 descriptores</strong>, cada uno con sus respectivos{' '}
            <strong>atributos</strong>:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl p-3">
            <li><strong>Forma (4 atributos):</strong> cuadrado, rectángulo, triángulo, círculo.</li>
            <li><strong>Color (3 atributos):</strong> rojo, azul, amarillo.</li>
            <li><strong>Tamaño (2 atributos):</strong> grande, pequeño.</li>
            <li><strong>Grosor (2 atributos):</strong> grueso, delgado.</li>
          </ul>
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5">
            <p className="text-xs font-semibold text-amber-900 mb-2">
              Convenio gráfico: el descriptor <strong>grosor</strong> se representa mediante contorno negro grueso (atributo <em>grueso</em>) o línea fina (atributo <em>delgado</em>):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {examples.map((ex) => {
                const [shape, color, size, thickness] = ex.id.split('_') as [
                  'cuadrado' | 'rectangulo' | 'triangulo' | 'circulo',
                  'rojo' | 'azul' | 'amarillo',
                  'grande' | 'pequeno',
                  'grueso' | 'fino',
                ];
                return (
                  <div key={ex.id} className="flex items-center gap-2.5 bg-white/80 rounded-lg px-2.5 py-1.5 border border-amber-100">
                    <DienesBlockSvg
                      block={{ id: ex.id, shape, color, size, thickness }}
                      sizePx={34}
                    />
                    <span className="text-xs font-medium text-slate-800">{ex.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-xs text-blue-950 space-y-1">
            <p className="font-bold">Cómo trabajar en la mesa manipulativa:</p>
            <p>1. Haz clic sobre un bloque de la bandeja (o arrástralo directamente) y suéltalo en cualquier hueco del tablero.</p>
            <p>2. Para quitar un bloque colocado, haz clic sobre él o pulsa el botón «Quitar».</p>
            <p>3. Cuando termines (o mientras pruebas), pulsa <strong>«Comprobar»</strong> para verificar tus reglas lógicas y <strong>«Descargar PNG»</strong> para guardar tu dibujo.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
