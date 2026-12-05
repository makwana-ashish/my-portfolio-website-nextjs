import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
export function ArticleMarkdown({ children }: { children: string }) {
  return <Markdown remarkPlugins={[remarkGfm]} components={{
    table: ({ children }) => <div className="article-table-scroll" tabIndex={0} role="region" aria-label="Comparison table"><table>{children}</table></div>,
    a: ({ href, children }) => <a href={href}>{children}</a>,
  }}>{children}</Markdown>;
}
