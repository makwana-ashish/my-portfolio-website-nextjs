'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Item = { id: string; title: string };
const labels: Record<string, string> = {
  'When I can help': 'When I can help',
  'What a useful first discussion can resolve': 'The first discussion',
  'How we work together': 'How we work together',
  'What to send me': 'What to send me',
  'How to prepare without writing a long specification': 'How to prepare',
};
export function WorkSidebar({ items }: { items: Item[] }) {
  const [active, setActive] = useState('');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const current = items.filter(item => {
        const target = document.getElementById(item.id);
        return target && target.getBoundingClientRect().top <= 150;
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
  const links = items.map((item, i) => <a key={item.id} href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined}><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{labels[item.title] ?? item.title}</a>);
  return <aside className="content-sidebar work-sidebar">
    <div className="work-profile">
      <div className="work-profile-heading"><Image src="/images/avatar-128.webp" alt="" width={48} height={48} /><div><Link href="/about/">Ashish Makwana</Link><p>Co-Founder &amp; CTO<br />Whitestork Software</p></div></div>
      <p className="work-profile-location">Ahmedabad, India</p>
    </div>
    <div className="work-nav-desktop"><p className="eyebrow">WORKING TOGETHER</p><nav aria-label="Page sections">{links}</nav></div>
    <details className="work-nav-mobile"><summary>On this page <span aria-hidden="true">＋</span></summary><nav aria-label="Page sections">{links}</nav></details>
    <div className="work-sidebar-action"><Link className="button" href="/contact/">Discuss your project <span aria-hidden="true">↗</span></Link><p>A short overview is enough to start.</p></div>
  </aside>;
}
