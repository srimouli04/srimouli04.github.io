'use client';

import { useEffect, useRef, useState } from 'react';
import type { Heading } from '@/lib/markdown';

export function TableOfContents({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id || '');
  const disclosure = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 1100px)');
    const adapt = () => { if (disclosure.current) disclosure.current.open = !media.matches; };
    let queued = false;
    const update = () => {
      let current = headings[0]?.id || '';
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (element && element.getBoundingClientRect().top <= 140) current = heading.id;
      }
      setActive(current); queued = false;
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    adapt(); update(); media.addEventListener('change', adapt);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { media.removeEventListener('change', adapt); window.removeEventListener('scroll', onScroll); };
  }, [headings]);
  if (!headings.length) return null;
  return <aside className="reader-toc"><details ref={disclosure} open><summary>On this page <span aria-hidden="true">↕</span></summary><nav aria-label="Table of contents">{headings.map(heading => <a key={heading.id} className={heading.level === 3 ? 'nested' : ''} href={`#${heading.id}`} aria-current={active === heading.id ? 'location' : undefined} onClick={() => {
    if (window.matchMedia('(max-width: 1100px)').matches && disclosure.current) {
      disclosure.current.open = false;
      disclosure.current.querySelector('summary')?.focus({ preventScroll: true });
    }
  }}>{heading.text}</a>)}</nav></details></aside>;
}
