import React, { useId, useState } from 'react';

export function Tooltip({
  content,
  children,
}: {
  content: string;
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const id = useId();

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      aria-describedby={visible ? id : undefined}
    >
      {children}
      {visible && (
        <span
          id={id}
          role="tooltip"
          style={{
            backgroundColor: 'var(--rl-surface-elevated)',
            color: 'var(--rl-text-primary)',
            border: '1px solid var(--rl-border-strong)',
            boxShadow: 'var(--rl-shadow-md)',
          }}
          className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 px-2.5 py-1.5 rounded-[8px] text-[11px] font-medium whitespace-nowrap"
        >
          {content}
        </span>
      )}
    </span>
  );
}
