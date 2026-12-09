'use client';

import { useEffect, useRef, useState } from 'react';

type Item = { id: string; label: string };
export function ArticleNavigation({ items, slug, draftText }: { items: Item[]; slug: string; draftText?: string }) {
  const [active, setActive] = useState('');
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const body = document.querySelector('.article-body');
      if (!body) return;
      const bounds = body.getBoundingClientRect();
      const distance = Math.max(1, bounds.height - window.innerHeight);
      const value = Math.min(1, Math.max(0, -bounds.top / distance));
      if (progress.current) progress.current.style.transform = `scaleX(${value})`;
      const current = items.filter(item => {
        const section = document.getElementById(item.id);
        return section && section.getBoundingClientRect().top <= 140;
      }).at(-1);
      setActive(current?.id ?? '');
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [items]);
  const links = <>{items.map(item => <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined}>{item.label}</a>)}</>;
  return <>
    <div className="article-progress" aria-hidden="true"><div ref={progress} /></div>
    <aside className="article-toc">
      <div className="article-toc-desktop"><p className="eyebrow">ON THIS PAGE</p><nav aria-label="Table of contents">{links}</nav></div>
      <details className="article-toc-mobile"><summary>On this page <span aria-hidden="true">＋</span></summary><nav aria-label="Table of contents">{links}</nav></details>
      <a className="text-link article-plain" href={draftText ? `data:text/plain;charset=utf-8,${encodeURIComponent(draftText)}` : `/blog/${slug}.txt`} download={draftText ? `${slug}.txt` : undefined}>Read as plain text ↗</a>
      <div className="article-sidebar-note"><p className="eyebrow">FROM IDEA TO BUILD</p><p>Evaluating a SaaS platform?</p><a className="text-link" href="/work-with-me/">Discuss the architecture ↗</a></div>
    </aside>
  </>;
}
