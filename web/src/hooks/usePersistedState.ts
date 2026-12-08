import { useEffect, useState } from 'react';

const PREFIX = 'practica8_dienes_v1_';

export function usePersistedState<T>(key: string, defaultValue: T) {
  const fullKey = PREFIX + key;
  const [state, setState] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(fullKey);
      if (raw !== null) return JSON.parse(raw) as T;
    } catch {
      // Ignorar errores de parseo o almacenamiento
    }
    return defaultValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(fullKey, JSON.stringify(state));
    } catch {
      // Ignorar errores de cuota
    }
  }, [fullKey, state]);

  return [state, setState] as const;
}

export function clearAllPersistedProgress() {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keysToRemove.push(k);
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignorar
  }
}
