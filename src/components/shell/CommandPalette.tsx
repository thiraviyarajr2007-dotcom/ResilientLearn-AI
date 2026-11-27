import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileText, Moon, Search, Shield, Sun } from 'lucide-react';
import { SCREENS } from '../../data/navigation';
import { useAppState } from '../../context/AppStateContext';
import { useTheme } from '../../context/ThemeContext';
import { Dialog } from '../ui/Dialog';
import { ScreenIcon } from './IconMap';

export function CommandPalette() {
  const navigate = useNavigate();
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    sources,
    zeroEgressActive,
    setZeroEgressActive,
    pushToast,
  } = useAppState();
  const { setPreference, resolvedTheme } = useTheme();
  const [query, setQuery] = useState('');

  const close = () => {
    setCommandPaletteOpen(false);
    setQuery('');
  };

  const filteredScreens = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SCREENS;
    return SCREENS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.includes(q))
    );
  }, [query]);

  const filteredSources = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sources.slice(0, 3);
    return sources.filter(
      (src) =>
        src.title.toLowerCase().includes(q) ||
        src.subjectCode.toLowerCase().includes(q) ||
        src.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [query, sources]);

  return (
    <Dialog
      open={commandPaletteOpen}
      onClose={close}
      title="Command Palette"
      subtitle="Jump to any of the 30 screens, local sources, or runtime actions"
      size="lg"
    >
      <div className="space-y-4">
        <div
          style={{
            backgroundColor: 'var(--rl-input-surface)',
            border: '1px solid var(--rl-border-strong)',
          }}
          className="flex items-center gap-2.5 px-3 h-10 rounded-[8px]"
        >
          <Search className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a screen ID (S01–S30), route name, document, or command..."
            aria-label="Filter commands and screens"
            className="w-full bg-transparent text-sm focus:outline-none"
            style={{ color: 'var(--rl-text-primary)' }}
          />
        </div>

        {/* Quick Commands */}
        <div>
          <div
            className="text-[10px] font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--rl-text-muted)' }}
          >
            Quick Controls
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setPreference(resolvedTheme === 'dark' ? 'clean-alabaster' : 'dark-slate');
                close();
              }}
              style={{
                backgroundColor: 'var(--rl-surface-low)',
                border: '1px solid var(--rl-border-default)',
                color: 'var(--rl-text-primary)',
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-xs font-medium hover:border-[var(--rl-border-strong)] cursor-pointer text-left"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-warning-brand)' }} aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
              )}
              <span>Switch to {resolvedTheme === 'dark' ? 'Clean Alabaster (Light)' : 'Dark Slate'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setZeroEgressActive(!zeroEgressActive);
                pushToast({
                  title: !zeroEgressActive ? 'Zero-Egress Lock Enabled' : 'Hybrid Cloud Opt-In Allowed',
                  description: !zeroEgressActive
                    ? 'Outbound cloud requests blocked at application policy layer.'
                    : 'Cloud requests require explicit confirmation.',
                  variant: 'info',
                });
                close();
              }}
              style={{
                backgroundColor: 'var(--rl-surface-low)',
                border: '1px solid var(--rl-border-default)',
                color: 'var(--rl-text-primary)',
              }}
              className="flex items-center gap-2.5 px-3 py-2 rounded-[8px] text-xs font-medium hover:border-[var(--rl-border-strong)] cursor-pointer text-left"
            >
              <Shield className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />
              <span>{zeroEgressActive ? 'Unlock Hybrid Opt-In Policy' : 'Enable Zero-Egress Lock'}</span>
            </button>
          </div>
        </div>

        {/* Indexed Local Sources */}
        {filteredSources.length > 0 && (
          <div>
            <div
              className="text-[10px] font-semibold uppercase tracking-wider mb-1.5"
              style={{ color: 'var(--rl-text-muted)' }}
            >
              Local Sources ({filteredSources.length})
            </div>
            <div className="space-y-1">
              {filteredSources.map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => {
                    navigate('/library');
                    close();
                  }}
                  style={{
                    backgroundColor: 'var(--rl-surface-low)',
                    border: '1px solid var(--rl-border-default)',
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[8px] text-left hover:border-[var(--rl-primary)] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate" style={{ color: 'var(--rl-text-primary)' }}>
                        {src.title}
                      </div>
                      <div className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                        {src.subjectCode} • {src.chunksCount} chunks • {src.sizeLabel}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Screens */}
        <div>
          <div
            className="text-[10px] font-semibold uppercase tracking-wider mb-1.5"
            style={{ color: 'var(--rl-text-muted)' }}
          >
            Screens & Workspaces ({filteredScreens.length})
          </div>
          <div className="space-y-1 max-h-64 overflow-y-auto rl-scroll pr-1">
            {filteredScreens.map((screen) => (
              <button
                key={screen.id}
                type="button"
                onClick={() => {
                  navigate(screen.route);
                  close();
                }}
                style={{
                  backgroundColor: 'var(--rl-surface-low)',
                  border: '1px solid var(--rl-border-default)',
                }}
                className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-[8px] text-left hover:border-[var(--rl-primary)] cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span style={{ color: 'var(--rl-primary-subtle-fg)' }}>
                    <ScreenIcon name={screen.iconName} className="w-4 h-4 shrink-0" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                        {screen.id}
                      </span>
                      <span className="text-xs font-semibold truncate" style={{ color: 'var(--rl-text-primary)' }}>
                        {screen.title}
                      </span>
                      {screen.tier !== 'mvp' && (
                        <span
                          style={{
                            backgroundColor: 'var(--rl-primary-subtle)',
                            color: 'var(--rl-primary-subtle-fg)',
                          }}
                          className="font-mono text-[9px] px-1.5 py-0.5 rounded-[4px]"
                        >
                          {screen.tier}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] truncate" style={{ color: 'var(--rl-text-secondary)' }}>
                      {screen.description}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[10px] hidden sm:inline shrink-0" style={{ color: 'var(--rl-text-muted)' }}>
                  {screen.route}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Dialog>
  );
}
