import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getScreenByRoute } from '../../data/navigation';

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const screen = getScreenByRoute(pathname);

  if (!screen || screen.shell !== 'dashboard') return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs flex-wrap">
      <Link
        to="/dashboard"
        style={{ color: 'var(--rl-text-muted)' }}
        className="hover:text-[var(--rl-text-primary)] transition-colors"
      >
        {screen.category}
      </Link>
      <ChevronRight className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--rl-text-muted)' }} aria-hidden="true" />
      <span className="font-semibold" style={{ color: 'var(--rl-text-primary)' }}>
        {screen.title}
      </span>
      <span
        style={{
          backgroundColor: 'var(--rl-surface-container)',
          color: 'var(--rl-text-muted)',
        }}
        className="font-mono text-[10px] px-1.5 py-0.5 rounded-[5px] ml-1"
      >
        {screen.id}
      </span>
    </nav>
  );
}
