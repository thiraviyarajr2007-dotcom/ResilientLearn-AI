import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Settings, Shield, User } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { Button } from '../ui/Button';

export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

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
          AR
        </span>
        <span
          className="hidden sm:inline text-xs font-medium truncate max-w-[110px]"
          style={{ color: 'var(--rl-text-primary)' }}
        >
          Alex Rivera
        </span>
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Scholar Workspace Profile"
        subtitle="Illustrative Local Profile • OPFS Isolated"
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
              AR
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold" style={{ color: 'var(--rl-text-primary)' }}>
                Alex Rivera (Sample Profile)
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--rl-text-secondary)' }}>
                CS & Machine Learning • Local Vault Active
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
              Settings & Privacy Governance (S18)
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
              Hybrid AI Transparency Center (S17)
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
              Re-run Onboarding Preferences (S03)
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start"
              iconLeft={<LogOut className="w-4 h-4" aria-hidden="true" />}
              onClick={() => {
                setOpen(false);
                navigate('/auth');
              }}
            >
              Switch Account / Guest Mode (S02)
            </Button>
          </div>
        </div>
      </Drawer>
    </>
  );
}
