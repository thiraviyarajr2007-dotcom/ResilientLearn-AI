import { NavLink } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight, Lock } from 'lucide-react';
import { SCREENS } from '../../data/navigation';
import { useAppState } from '../../context/AppStateContext';
import { BrandMark } from '../ui/BrandMark';
import { ScreenIcon } from './IconMap';

const NAV_GROUPS: {
  label: string;
  screenIds: string[];
}[] = [
  {
    label: 'Workspace',
    screenIds: ['S05', 'S06', 'S07', 'S08'],
  },
  {
    label: 'Learn',
    screenIds: ['S10', 'S09', 'S14', 'S11', 'S15'],
  },
  {
    label: 'Personal',
    screenIds: ['S16', 'S18', 'S30'],
  },
];

const NAV_LABELS: Record<string, string> = {
  S05: 'Home',
  S06: 'Subjects',
  S07: 'Library',
  S08: 'Import Materials',
  S10: 'AI Tutor',
  S09: 'Smart Notes',
  S14: 'Flashcards',
  S11: 'Practice Quizzes',
  S15: 'Knowledge Map',
  S16: 'Offline Learning',
  S18: 'Settings',
  S30: 'Help & Support',
};

export function SidebarNavContent({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { zeroEgressActive, sources } = useAppState();

  return (
    <div className="flex flex-col h-full justify-between">
      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto rl-scroll px-2.5 py-3 space-y-5">
        {NAV_GROUPS.map((group) => {
          const items = group.screenIds
            .map((id) => SCREENS.find((s) => s.id === id))
            .filter((s): s is NonNullable<typeof s> => Boolean(s));

          return (
            <div key={group.label} className="space-y-1">
              {!collapsed && (
                <div
                  className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--rl-text-muted)' }}
                >
                  {group.label}
                </div>
              )}
              <ul className="space-y-0.5 list-none m-0 p-0">
                {items.map((item) => (
                  <li key={item.id}>
                    <NavLink
                      to={item.route}
                      onClick={onNavigate}
                      title={collapsed ? `${item.shortTitle} (${item.id})` : undefined}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-[8px] text-[13px] font-medium transition-colors"
                      style={({ isActive }) =>
                        isActive
                          ? {
                              backgroundColor: 'var(--rl-primary)',
                              color: 'var(--rl-primary-foreground)',
                              boxShadow: 'var(--rl-shadow-sm)',
                            }
                          : {
                              color: 'var(--rl-text-secondary)',
                            }
                      }
                    >
                      <ScreenIcon name={item.iconName} className="w-4 h-4 shrink-0" />
                      {!collapsed && (
                        <span className="flex-1 truncate">
                          {NAV_LABELS[item.id] ?? item.shortTitle}
                        </span>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom Workspace Privacy & Materials Summary */}
      {!collapsed && (
        <div
          style={{
            borderTop: '1px solid var(--rl-border-default)',
            backgroundColor: 'var(--rl-surface-low)',
          }}
          className="p-3 shrink-0"
        >
          <div
            style={{
              backgroundColor: 'var(--rl-surface)',
              border: '1px solid var(--rl-border-default)',
            }}
            className="rounded-[12px] p-3 space-y-1.5"
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold" style={{ color: 'var(--rl-text-secondary)' }}>
                Study Materials
              </span>
              <span className="font-mono font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                {sources.length} Ready
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1" style={{ color: 'var(--rl-on-device-fg)' }}>
                <Lock className="w-3 h-3" aria-hidden="true" />
                {zeroEgressActive ? 'Private Mode' : 'Online AI Enabled'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed } = useAppState();

  return (
    <aside
      aria-label="Primary Sidebar"
      style={{
        width: sidebarCollapsed ? '72px' : '260px',
        backgroundColor: 'var(--rl-sidebar-surface)',
        borderRight: '1px solid var(--rl-border-default)',
      }}
      className="hidden lg:flex fixed left-0 top-0 bottom-0 z-40 flex-col transition-[width] duration-200"
    >
      <div
        style={{ borderBottom: '1px solid var(--rl-border-default)' }}
        className="h-16 px-3.5 flex items-center justify-between gap-2 shrink-0"
      >
        <NavLink to="/" className="flex items-center gap-2.5 min-w-0">
          <BrandMark size={32} />
          {!sidebarCollapsed && (
            <div className="flex flex-col min-w-0">
              <span
                className="font-display text-sm font-bold leading-tight truncate"
                style={{ color: 'var(--rl-text-primary)' }}
              >
                ResilientLearn
              </span>
              <span className="font-mono text-[10px] truncate" style={{ color: 'var(--rl-on-device-fg)' }}>
                AI Platform • v2.4
              </span>
            </div>
          )}
        </NavLink>
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            color: 'var(--rl-text-muted)',
            backgroundColor: 'var(--rl-surface-low)',
            border: '1px solid var(--rl-border-default)',
          }}
          className="w-7 h-7 rounded-[7px] flex items-center justify-center shrink-0 hover:text-[var(--rl-text-primary)] cursor-pointer"
        >
          {sidebarCollapsed ? (
            <ChevronsRight className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="flex-1 min-h-0">
        <SidebarNavContent collapsed={sidebarCollapsed} />
      </div>
    </aside>
  );
}
