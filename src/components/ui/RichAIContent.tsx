import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

interface RichAIContentProps {
  content: string;
  className?: string;
}

function isSafeUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

/**
 * Secure Markdown + GFM + KaTeX renderer for AI Tutor responses and Smart Notes (GW-009).
 * Disables raw HTML execution, restricts URL schemes, and wraps tables for mobile responsiveness.
 */
export function RichAIContent({ content, className = '' }: RichAIContentProps) {
  return (
    <div className={`rl-rich-ai text-xs sm:text-[13px] leading-relaxed space-y-2 break-words min-w-0 ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { strict: false, throwOnError: false }]]}
        urlTransform={(url) => (isSafeUrl(url) ? url : '')}
        components={{
          h1: ({ children }) => <h3 className="font-display text-sm font-bold mt-2">{children}</h3>,
          h2: ({ children }) => <h4 className="font-display text-xs sm:text-sm font-bold mt-2">{children}</h4>,
          h3: ({ children }) => <h5 className="font-display text-xs font-semibold mt-1.5">{children}</h5>,
          p: ({ children }) => <p className="m-0 leading-relaxed">{children}</p>,
          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 m-0">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1 m-0">{children}</ol>,
          blockquote: ({ children }) => (
            <blockquote
              style={{ borderLeft: '3px solid var(--rl-primary)', color: 'var(--rl-text-secondary)' }}
              className="pl-3 py-0.5 italic m-0"
            >
              {children}
            </blockquote>
          ),
          a: ({ href, children }) =>
            isSafeUrl(href) ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline"
                style={{ color: 'var(--rl-primary-subtle-fg)' }}
              >
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
          table: ({ children }) => (
            <div className="overflow-x-auto max-w-full rounded-[8px] border" style={{ borderColor: 'var(--rl-border-default)' }}>
              <table className="w-full text-left border-collapse text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th
              className="px-2.5 py-1.5 font-semibold border-b"
              style={{ backgroundColor: 'var(--rl-surface-low)', borderColor: 'var(--rl-border-default)' }}
            >
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-2.5 py-1.5 border-b" style={{ borderColor: 'var(--rl-border-default)' }}>
              {children}
            </td>
          ),
          pre: ({ children }) => (
            <pre
              className="p-3 rounded-[8px] font-mono text-[11px] overflow-x-auto max-w-full m-0"
              style={{
                backgroundColor: 'var(--rl-surface-lowest)',
                border: '1px solid var(--rl-border-default)',
              }}
            >
              {children}
            </pre>
          ),
          code: ({ className: codeClass, children }) => {
            const isBlock = Boolean(codeClass && codeClass.startsWith('language-'));
            return isBlock ? (
              <code className={codeClass}>{children}</code>
            ) : (
              <code
                className="px-1 py-0.5 rounded-[4px] font-mono text-[11px]"
                style={{ backgroundColor: 'var(--rl-surface-container)' }}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
