
export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <div
      className="shrink-0 rounded-[8px] flex items-center justify-center shadow-sm"
      style={{
        width: size,
        height: size,
        backgroundColor: 'var(--rl-primary)',
        color: 'var(--rl-primary-foreground)',
      }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9.5 2A4.5 4.5 0 0 0 5 6.5c0 .7.16 1.37.45 1.97A4.5 4.5 0 0 0 4 12.5c0 1.9 1.18 3.53 2.85 4.18A4 4 0 0 0 11 21h1V2h-2.5Z" />
        <path d="M14.5 2A4.5 4.5 0 0 1 19 6.5c0 .7-.16 1.37-.45 1.97A4.5 4.5 0 0 1 20 12.5c0 1.9-1.18 3.53-2.85 4.18A4 4 0 0 1 13 21h-1V2h2.5Z" />
        <circle cx="9.5" cy="10.5" r="1.2" fill="#4EDEA3" stroke="none" />
        <circle cx="14.5" cy="14.5" r="1.2" fill="#7CB3FF" stroke="none" />
      </svg>
    </div>
  );
}
