import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}: DialogProps) {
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

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('close', handleClose);
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [open, onClose]);

  const widthClass =
    size === 'sm'
      ? 'w-[min(420px,calc(100vw-2rem))]'
      : size === 'lg'
        ? 'w-[min(720px,calc(100vw-2rem))]'
        : size === 'xl'
          ? 'w-[min(920px,calc(100vw-2rem))]'
          : 'w-[min(560px,calc(100vw-2rem))]';

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      closedby="any"
      className={`${widthClass} rounded-[16px] overflow-hidden`}
    >
      <div
        style={{
          backgroundColor: 'var(--rl-surface)',
          color: 'var(--rl-text-primary)',
          border: '1px solid var(--rl-border-strong)',
          boxShadow: 'var(--rl-shadow-lg)',
        }}
        className="flex flex-col max-h-[85dvh] rounded-[16px]"
      >
        <div
          style={{ borderBottom: '1px solid var(--rl-border-default)' }}
          className="px-5 py-4 flex items-start justify-between gap-4 shrink-0"
        >
          <div className="min-w-0">
            <h1 id={titleId} className="font-display text-base font-semibold leading-6 truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--rl-text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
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
        {footer && (
          <div
            style={{
              borderTop: '1px solid var(--rl-border-default)',
              backgroundColor: 'var(--rl-surface-low)',
            }}
            className="px-5 py-3.5 flex items-center justify-end gap-2.5 shrink-0"
          >
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
