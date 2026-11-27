
export function Skeleton({
  className = '',
  height = '1rem',
  width = '100%',
}: {
  className?: string;
  height?: string;
  width?: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        height,
        width,
        backgroundColor: 'var(--rl-surface-container)',
      }}
      className={`animate-pulse rounded-[8px] ${className}`}
    />
  );
}
