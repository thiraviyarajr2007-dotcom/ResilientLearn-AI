import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Settings, Shield, User } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { Drawer } from '../ui/Drawer';
import { Button } from '../ui/Button';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { currentUser, signOutAndReset } = useAppState();

  const displayName = currentUser.isGuest ? 'Guest Learner' : currentUser.displayName;
  const initials = getInitials(displayName);
  const subtitle = currentUser.isGuest
    ? 'Local-only guest workspace'
    : currentUser.email ?? 'Signed-in account';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open profile and account menu"
        style={{
          backgroundColor: 'var(--rl-surface-low)',
          border: '1px solid var(--rl-border-default)',
        }}
        className="flex items-center gap-2 pl-1.5 pr-2.5 h-8 rounded-full hover:border-[var(--rl-border-strong)] transition-colors cursor-pointer shrink-0"
      >
        <span
          style={{
            backgroundColor: 'var(--rl-primary)',
            color: 'var(--rl-primary-foreground)',
          }}
          className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold"
        >
          {initials}
        </span>
        <span
          className="hidden sm:inline text-xs font-medium truncate max-w-[120px]"
          style={{ color: 'var(--rl-text-primary)' }}
        >
          {displayName}
        </span>
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Account & Workspace"
        subtitle={subtitle}
      >
        <div className="space-y-5">
          <div
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              border: '1px solid var(--rl-border-default)',
            }}
            className="rounded-[12px] p-4 flex items-center gap-3"
          >
            <div
              style={{
                backgroundColor: 'var(--rl-primary)',
                color: 'var(--rl-primary-foreground)',
              }}
              className="w-11 h-11 rounded-full flex items-center justify-center font-display font-bold"
            >
              {initials}
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold" style={{ color: 'var(--rl-text-primary)' }}>
                {displayName}
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--rl-text-secondary)' }}>
                {subtitle}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Button
              variant="secondary"
              className="w-full justify-start"
              iconLeft={<Settings className="w-4 h-4" aria-hidden="true" />}
              onClick={() => {
                setOpen(false);
                navigate('/settings');
              }}
            >
              Settings & Privacy
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              iconLeft={<Shield className="w-4 h-4" aria-hidden="true" />}
              onClick={() => {
                setOpen(false);
                navigate('/observability');
              }}
            >
              AI Activity
            </Button>
            <Button
              variant="secondary"
              className="w-full justify-start"
              iconLeft={<User className="w-4 h-4" aria-hidden="true" />}
              onClick={() => {
                setOpen(false);
                navigate('/onboarding');
              }}
            >
              Study Preferences
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              iconLeft={<LogOut className="w-4 h-4" aria-hidden="true" />}
              onClick={() => {
                setOpen(false);
                void signOutAndReset().then(() => navigate('/auth'));
              }}
            >
              {currentUser.isGuest ? 'Sign In or Create Account' : 'Sign Out'}
            </Button>
          </div>
        </div>
      </Drawer>
    </>
  );
}
