import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, Home, Search } from 'lucide-react';
import { BrandMark } from '../components/ui/BrandMark';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ROUTES } from '../routes/registry';

export function NotFoundPage() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div
      style={{ backgroundColor: 'var(--rl-canvas)', color: 'var(--rl-text-primary)' }}
      className="min-h-dvh flex flex-col items-center justify-center p-6"
    >
      <Card className="max-w-lg w-full p-8 text-center space-y-5">
        <div className="flex justify-center">
          <BrandMark />
        </div>
        <div className="space-y-2">
          <span
            style={{
              backgroundColor: 'var(--rl-primary-subtle)',
              color: 'var(--rl-primary-subtle-fg)',
            }}
            className="inline-block px-3 py-1 rounded-full font-mono text-xs font-semibold"
          >
            404 • Route Not Found
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Workspace Route Unavailable
          </h1>
          <p className="text-sm" style={{ color: 'var(--rl-text-secondary)' }}>
            No registered screen matches{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--rl-surface-low)' }}>
              {location.pathname}
            </code>
            . Verify the URL or return to your learning workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            variant="secondary"
            iconLeft={<ArrowLeft className="w-4 h-4" aria-hidden="true" />}
            onClick={() => navigate(-1)}
          >
            Go Back
          </Button>
          <Link to={ROUTES.dashboard}>
            <Button variant="primary" iconLeft={<Home className="w-4 h-4" aria-hidden="true" />}>
              Open Dashboard
            </Button>
          </Link>
          <Link to={ROUTES.landing}>
            <Button variant="ghost" iconLeft={<Compass className="w-4 h-4" aria-hidden="true" />}>
              Landing Page
            </Button>
          </Link>
        </div>

        <div className="pt-2 text-xs flex items-center justify-center gap-1.5" style={{ color: 'var(--rl-text-muted)' }}>
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tip: Press ⌘K / Ctrl+K inside the workspace to jump to any screen.</span>
        </div>
      </Card>
    </div>
  );
}
