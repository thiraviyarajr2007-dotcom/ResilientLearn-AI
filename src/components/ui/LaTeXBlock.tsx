import katex from 'katex';
import { useAppState } from '../../context/AppStateContext';

interface LaTeXBlockProps {
  math: string;
  displayMode?: boolean;
  caption?: string;
  className?: string;
}

export function LaTeXBlock({
  math,
  displayMode = true,
  caption,
  className = '',
}: LaTeXBlockProps) {
  const { mathEngine } = useAppState();

  let renderedHtml: string | null = null;
  if (mathEngine === 'katex') {
    try {
      renderedHtml = katex.renderToString(math, {
        displayMode,
        throwOnError: true,
        strict: false,
        trust: false,
        maxExpand: 1000,
      });
    } catch {
      renderedHtml = null;
    }
  }

  if (!displayMode) {
    if (renderedHtml) {
      return (
        <span
          className={`inline-block align-middle ${className}`}
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      );
    }
    return (
      <code
        style={{
          backgroundColor: 'var(--rl-surface-low)',
          color: 'var(--rl-text-primary)',
        }}
        className={`font-mono text-xs px-1.5 py-0.5 rounded-[4px] ${className}`}
      >
        {math}
      </code>
    );
  }

  return (
    <figure
      style={{
        backgroundColor: 'var(--rl-surface-lowest)',
        border: '1px solid var(--rl-border-default)',
      }}
      className={`rounded-[12px] p-4 overflow-x-auto ${className}`}
    >
      {renderedHtml ? (
        <div
          className="text-center text-sm sm:text-base"
          style={{ color: 'var(--rl-text-primary)' }}
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      ) : (
        <pre
          tabIndex={0}
          role="region"
          aria-label="Mathematical expression"
          className="font-mono text-xs sm:text-sm text-center whitespace-pre-wrap m-0"
          style={{ color: 'var(--rl-text-primary)' }}
        >
          <code>{math}</code>
        </pre>
      )}
      {caption && (
        <figcaption
          className="mt-2 text-center font-mono text-[11px]"
          style={{ color: 'var(--rl-text-muted)' }}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
