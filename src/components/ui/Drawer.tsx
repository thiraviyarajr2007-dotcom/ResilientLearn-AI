import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: 'left' | 'right';
  widthClass?: string;
  children: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = 'right',
  widthClass = 'w-[min(420px,90vw)]',
  children,
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      if (open) onClose();
    };

    const handleBackdropClick = (e: MouseEvent) => {
      if (e.target === dialog) {
        onClose();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, [open, onClose]);

  const positionStyle: React.CSSProperties =
    side === 'left'
      ? { margin: '0 auto 0 0', height: '100dvh', maxHeight: '100dvh' }
      : { margin: '0 0 0 auto', height: '100dvh', maxHeight: '100dvh' };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-drawer-side={side}
      style={positionStyle}
      className={`${widthClass} max-w-none overflow-hidden rounded-none`}
    >
      <div
        style={{
          backgroundColor: 'var(--rl-surface)',
          color: 'var(--rl-text-primary)',
          borderLeft: side === 'right' ? '1px solid var(--rl-border-default)' : undefined,
          borderRight: side === 'left' ? '1px solid var(--rl-border-default)' : undefined,
          boxShadow: 'var(--rl-shadow-lg)',
        }}
        className="h-full flex flex-col"
      >
        <div
          style={{ borderBottom: '1px solid var(--rl-border-default)' }}
          className="px-5 py-4 flex items-start justify-between gap-3 shrink-0"
        >
          <div className="min-w-0">
            <h1 id={titleId} className="font-display text-base font-semibold leading-6 truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--rl-text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close panel"
            style={{
              backgroundColor: 'var(--rl-surface-low)',
              color: 'var(--rl-text-secondary)',
              border: '1px solid var(--rl-border-default)',
            }}
            className="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 hover:text-[var(--rl-text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto rl-scroll flex-1">{children}</div>
      </div>
    </dialog>
  );
}
