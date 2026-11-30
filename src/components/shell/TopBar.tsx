import { Menu } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { ConnectivityIndicator } from '../ui/ConnectivityIndicator';
import { ExecutionBadge } from '../ui/ExecutionBadge';
import { ThemeSwitcher } from '../ui/ThemeSwitcher';
import { GlobalSearch } from './GlobalSearch';
import { NotificationCenter } from './NotificationCenter';
import { ProfileMenu } from './ProfileMenu';

export function TopBar({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const { executionMode, zeroEgressActive } = useAppState();

  return (
    <header
      style={{
        backgroundColor: 'var(--rl-overlay-surface)',
        borderBottom: '1px solid var(--rl-border-default)',
      }}
      className="sticky top-0 z-30 h-16 backdrop-blur-md backdrop-saturate-150 px-4 sm:px-6 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          style={{
            backgroundColor: 'var(--rl-surface-low)',
            color: 'var(--rl-text-primary)',
            border: '1px solid var(--rl-border-default)',
          }}
          className="lg:hidden w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0 cursor-pointer"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
        </button>
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden md:flex">
          <ConnectivityIndicator />
        </div>
        <div className="hidden xl:flex">
          <ExecutionBadge
            mode={
              zeroEgressActive
                ? 'airgap'
                : executionMode === 'cloud'
                  ? 'cloud'
                  : 'on-device'
            }
          />
        </div>
        <ThemeSwitcher variant="compact" />
        <NotificationCenter />
        <ProfileMenu />
      </div>
    </header>
  );
}
