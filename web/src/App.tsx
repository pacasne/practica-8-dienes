import React, { useState } from 'react';
import { BookOpen, Layers, Trash2 } from 'lucide-react';
import { clearAllPersistedProgress, usePersistedState } from './hooks/usePersistedState';
import { NotationModal } from './components/NotationModal';
import { Activity81 } from './components/activities/Activity81';
import { Activity82 } from './components/activities/Activity82';
import { Activity83 } from './components/activities/Activity83';
import { Activity84 } from './components/activities/Activity84';
import { Activity85 } from './components/activities/Activity85';

type TabId = '8.1' | '8.2' | '8.3' | '8.4' | '8.5';

const TABS: Array<{ id: TabId; short: string; name: string }> = [
  { id: '8.1', short: 'Act. 8.1', name: 'Serpiente de diferencias' },
  { id: '8.2', short: 'Act. 8.2', name: 'Diagramas Arnold y Kothe' },
  { id: '8.3', short: 'Act. 8.3', name: 'Diana de diferencias' },
  { id: '8.4', short: 'Act. 8.4 (7.4)', name: 'Cuadrícula 4×3' },
  { id: '8.5', short: 'Act. 8.5', name: 'Tapete 5×5' },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = usePersistedState<TabId>('active_tab', '8.1');
  const [notationOpen, setNotationOpen] = useState(false);

  const handleClearAll = () => {
    if (
      window.confirm(
        '¿Quieres borrar todo el progreso guardado de las 5 actividades en este navegador?'
      )
    ) {
      clearAllPersistedProgress();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Cabecera */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">
                Práctica 8 · Los bloques lógicos de Dienes
              </h1>
              <p className="text-xs text-slate-500">
                Didáctica de las Matemáticas (Grado en Educación Infantil) · Mesa manipulativa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setNotationOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Notación Tema 5
            </button>
          </div>
        </div>

        {/* Barra de navegación */}
        <nav className="max-w-6xl mx-auto px-4 pb-2.5 flex gap-1.5 overflow-x-auto">
          {TABS.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-left transition shrink-0 border ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className={`text-[11px] font-bold ${active ? 'text-blue-100' : 'text-blue-700'}`}>
                  {t.short}
                </div>
                <div className="text-xs font-semibold leading-tight">{t.name}</div>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Contenido */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5">
        {activeTab === '8.1' && <Activity81 />}
        {activeTab === '8.2' && <Activity82 />}
        {activeTab === '8.3' && <Activity83 />}
        {activeTab === '8.4' && <Activity84 />}
        {activeTab === '8.5' && <Activity85 />}
      </main>

      {/* Pie */}
      <footer className="border-t border-slate-200 bg-white mt-6">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Tu trabajo se guarda automáticamente en este navegador · Descarga el PNG de cada actividad para incluirlo en tu informe PDF.
          </span>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-700 font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Borrar todo el progreso
          </button>
        </div>
      </footer>

      <NotationModal open={notationOpen} onClose={() => setNotationOpen(false)} />
    </div>
  );
};

export default App;
