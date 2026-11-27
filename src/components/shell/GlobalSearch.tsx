import { Search } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function GlobalSearch() {
  const { setCommandPaletteOpen } = useAppState();

  return (
    <search className="flex-1 max-w-md min-w-0">
      <button
        type="button"
        onClick={() => setCommandPaletteOpen(true)}
        aria-label="Open global search and command palette (Ctrl+K)"
        style={{
          backgroundColor: 'var(--rl-input-surface)',
          color: 'var(--rl-text-muted)',
          border: '1px solid var(--rl-border-default)',
        }}
        className="w-full h-9 px-3 rounded-[8px] flex items-center justify-between gap-2 text-xs hover:border-[var(--rl-border-strong)] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Search screens, sources, concepts...</span>
        </span>
        <kbd
          style={{
            backgroundColor: 'var(--rl-surface-container)',
            color: 'var(--rl-text-secondary)',
            border: '1px solid var(--rl-border-default)',
          }}
          className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-[5px] font-mono text-[10px] shrink-0"
        >
          ⌘K
        </kbd>
      </button>
    </search>
  );
}
