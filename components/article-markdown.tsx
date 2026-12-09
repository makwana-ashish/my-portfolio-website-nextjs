import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
export function ArticleMarkdown({ children }: { children: string }) {
  return <Markdown remarkPlugins={[remarkGfm]} components={{
    table: ({ children }) => <div className="article-table-scroll" tabIndex={0} role="region" aria-label="Comparison table"><table>{children}</table></div>,
    a: ({ href, children }) => <a href={href}>{children}</a>,
    // Architecture diagrams retain dimensions to avoid layout shift.
    img: ({ src, alt }) => <img src={src} alt={alt ?? ''} width={typeof src === 'string' && src.includes('mcp-server-saas-architecture.svg') ? 640 : 1000} height={typeof src === 'string' && src.includes('mcp-server-saas-architecture.svg') ? 1120 : 560} loading="lazy" decoding="async" style={{ maxWidth: '100%', height: 'auto' }} />,
  }}>{children}</Markdown>;
}
