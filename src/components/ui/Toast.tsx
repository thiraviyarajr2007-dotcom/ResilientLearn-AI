import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export function ToastRegion() {
  const { toasts, dismissToast } = useAppState();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[90] flex flex-col gap-2 w-[min(360px,calc(100vw-2rem))]"
    >
      {toasts.map((toast) => {
        const colors =
          toast.variant === 'success'
            ? {
                icon: <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-on-device-fg)' }} aria-hidden="true" />,
                border: 'var(--rl-on-device-border)',
              }
            : toast.variant === 'warning'
              ? {
                  icon: <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-warning-fg)' }} aria-hidden="true" />,
                  border: 'var(--rl-warning-border)',
                }
              : toast.variant === 'error'
                ? {
                    icon: <XCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-error-fg)' }} aria-hidden="true" />,
                    border: 'var(--rl-error-border)',
                  }
                : {
                    icon: <Info className="w-4 h-4 shrink-0" style={{ color: 'var(--rl-primary-subtle-fg)' }} aria-hidden="true" />,
                    border: 'var(--rl-primary-border)',
                  };

        return (
          <div
            key={toast.id}
            role="status"
            style={{
              backgroundColor: 'var(--rl-surface-elevated)',
              color: 'var(--rl-text-primary)',
              border: `1px solid ${colors.border}`,
              boxShadow: 'var(--rl-shadow-lg)',
            }}
            className="rounded-[12px] p-3.5 flex items-start gap-2.5"
          >
            <div className="mt-0.5">{colors.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold">{toast.title}</div>
              {toast.description && (
                <p className="text-[11px] mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              style={{ color: 'var(--rl-text-muted)' }}
              className="p-0.5 rounded hover:text-[var(--rl-text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
