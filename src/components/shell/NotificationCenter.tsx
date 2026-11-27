import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { Drawer } from '../ui/Drawer';
import { Button } from '../ui/Button';

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const { notifications, markAllNotificationsRead } = useAppState();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Notifications (${unreadCount} unread)`}
        style={{
          backgroundColor: 'var(--rl-surface-low)',
          color: 'var(--rl-text-secondary)',
          border: '1px solid var(--rl-border-default)',
        }}
        className="relative w-8 h-8 rounded-[8px] flex items-center justify-center hover:text-[var(--rl-text-primary)] hover:border-[var(--rl-border-strong)] transition-colors cursor-pointer shrink-0"
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            style={{
              backgroundColor: 'var(--rl-primary)',
              color: 'var(--rl-primary-foreground)',
            }}
            className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center"
          >
            {unreadCount}
          </span>
        )}
      </button>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Notification Center"
        subtitle="Retention alerts, local sync status, and hardware advisories"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: 'var(--rl-text-secondary)' }}>
              {unreadCount} unread advisories
            </span>
            <Button
              variant="ghost"
              size="sm"
              iconLeft={<CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={markAllNotificationsRead}
            >
              Mark all read
            </Button>
          </div>

          <div className="space-y-2.5">
            {notifications.map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: item.unread ? 'var(--rl-surface-elevated)' : 'var(--rl-surface-low)',
                  border: `1px solid ${item.unread ? 'var(--rl-primary-border)' : 'var(--rl-border-default)'}`,
                }}
                className="rounded-[12px] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: 'var(--rl-text-primary)' }}>
                    {item.title}
                  </span>
                  <span className="font-mono text-[10px]" style={{ color: 'var(--rl-text-muted)' }}>
                    {item.timestamp}
                  </span>
                </div>
                <p className="text-xs" style={{ color: 'var(--rl-text-secondary)' }}>
                  {item.description}
                </p>
                {item.route && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(item.route!);
                    }}
                    className="text-xs font-medium hover:underline cursor-pointer"
                    style={{ color: 'var(--rl-primary-subtle-fg)' }}
                  >
                    Open workspace →
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </Drawer>
    </>
  );
}
