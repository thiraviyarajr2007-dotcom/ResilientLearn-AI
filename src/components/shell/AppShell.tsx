import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { getScreenByRoute } from '../../data/navigation';
import { RoadmapBanner } from '../ui/RoadmapBanner';
import { ToastRegion } from '../ui/Toast';
import { Breadcrumbs } from './Breadcrumbs';
import { CommandPalette } from './CommandPalette';
import { MobileNavigation } from './MobileNavigation';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useAppState();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { pathname } = useLocation();
  const screen = getScreenByRoute(pathname);

  return (
    <div
      style={{ backgroundColor: 'var(--rl-canvas)', color: 'var(--rl-text-primary)' }}
      className="min-h-dvh flex flex-col"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-[8px] focus:font-semibold"
        style={{
          backgroundColor: 'var(--rl-primary)',
          color: 'var(--rl-primary-foreground)',
        }}
      >
        Skip to main content
      </a>

      <Sidebar />
      <MobileNavigation open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <CommandPalette />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-[padding-left] duration-200 ${
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'
        }`}
      >
        <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main id="main-content" className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          {screen && screen.tier !== 'mvp' && (
            <RoadmapBanner
              version={screen.tier}
              title={`${screen.title} (${screen.id})`}
              summary="Planned roadmap specification. Functional AI engines, synchronization, and billing workflows are not implemented in Phase 01."
            />
          )}
          <Breadcrumbs />
          {children}
        </main>

        <footer
          style={{
            borderTop: '1px solid var(--rl-border-default)',
            color: 'var(--rl-text-muted)',
          }}
          className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px]"
        >
          <span>ResilientLearn AI — Intelligence without interruption.</span>
          <span className="font-mono">
            Phase 01 UI Foundation • Sample telemetry & metrics shown are illustrative
          </span>
        </footer>
      </div>

      <ToastRegion />
    </div>
  );
}
