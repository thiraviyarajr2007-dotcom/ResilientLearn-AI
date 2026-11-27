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
    label: 'Learning Workspace',
    screenIds: ['S05', 'S06', 'S07', 'S08', 'S09', 'S10', 'S14'],
  },
  {
    label: 'Assessment & Mastery',
    screenIds: ['S11', 'S12', 'S13', 'S15'],
  },
  {
    label: 'System & Infrastructure',
    screenIds: ['S04', 'S16', 'S17', 'S18'],
  },
  {
    label: 'Roadmap v2.5 Concepts',
    screenIds: ['S19', 'S20', 'S21', 'S22', 'S23', 'S24'],
  },
  {
    label: 'Enterprise v3.0 Concepts',
    screenIds: ['S25', 'S26', 'S27', 'S28', 'S29', 'S30'],
  },
];

export function SidebarNavContent({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { zeroEgressActive } = useAppState();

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
                        <>
                          <span className="flex-1 truncate">{item.shortTitle}</span>
                          {item.tier !== 'mvp' && (
                            <span
                              style={{
                                backgroundColor: 'var(--rl-surface-container)',
                                color: 'var(--rl-text-muted)',
                              }}
                              className="font-mono text-[9px] px-1.5 py-0.5 rounded-[4px] shrink-0"
                            >
                              {item.tier}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Bottom OPFS Storage Summary */}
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
            className="rounded-[12px] p-3 space-y-2"
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold" style={{ color: 'var(--rl-text-secondary)' }}>
                OPFS Sandbox
              </span>
              <span className="font-mono font-semibold" style={{ color: 'var(--rl-on-device-fg)' }}>
                4.2 / 8.0 GB
              </span>
            </div>
            <div
              className="w-full h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--rl-surface-container)' }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: '52.5%', backgroundColor: 'var(--rl-on-device-brand)' }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1" style={{ color: 'var(--rl-on-device-fg)' }}>
                <Lock className="w-3 h-3" aria-hidden="true" />
                {zeroEgressActive ? 'Zero-Egress Active' : 'Hybrid Opt-In'}
              </span>
              <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                Illustrative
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
