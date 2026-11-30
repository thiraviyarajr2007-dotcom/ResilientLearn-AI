import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ResolvedTheme, ThemePreference } from '../types/domain';

const THEME_STORAGE_KEY = 'rl_theme_preference';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setPreference: (pref: ThemePreference) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredPreference(): ThemePreference {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'dark-slate' || raw === 'dark') return 'dark-slate';
  } catch {
    // ignore storage access errors and fall back to Clean Alabaster light mode
  }
  return 'clean-alabaster';
}

function resolveTheme(pref: ThemePreference): ResolvedTheme {
  return pref === 'dark-slate' ? 'dark' : 'light';
}

function applyThemeToDocument(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved);
  root.classList.remove('dark-slate', 'clean-alabaster', 'dark', 'light');
  root.classList.add(resolved === 'dark' ? 'dark-slate' : 'clean-alabaster');
  if (resolved === 'dark') {
    root.classList.add('dark');
  }
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() => readStoredPreference());
  const resolvedTheme: ResolvedTheme = resolveTheme(preference);

  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        setPreferenceState(readStoredPreference());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setPreference = useCallback((pref: ThemePreference) => {
    const normalized: ThemePreference = pref === 'dark-slate' ? 'dark-slate' : 'clean-alabaster';
    setPreferenceState(normalized);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch {
      // ignore storage failure
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference(resolvedTheme === 'dark' ? 'clean-alabaster' : 'dark-slate');
  }, [resolvedTheme, setPreference]);

  return (
    <ThemeContext.Provider value={{ preference, resolvedTheme, setPreference, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
