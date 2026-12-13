'use client';

import { useEffect, useState } from 'react';
import type { Post, Kind } from '@/lib/content';

type Entry = Omit<Post, 'body'>;
export function WritingArchive({ posts }: { posts: Entry[] }) {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<Kind | 'all'>('all');
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get('type');
    if (value === 'article' || value === 'view' || value === 'news') setKind(value);
  }, []);
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const visible = posts.filter(post => (kind === 'all' || post.kind === kind) && terms.every(term => `${post.title} ${post.category} ${post.tags.join(' ')} ${post.description}`.toLowerCase().includes(term)));
  return <><div className="archive-controls"><div className="filters" role="group" aria-label="Filter writing">{(['all', 'article', 'view', 'news'] as const).map(value => <button key={value} type="button" aria-pressed={kind === value} onClick={() => setKind(value)}>{({ all: 'All writing', article: 'Engineering', view: 'Perspectives', news: 'News' })[value]}</button>)}</div><label className="search-label">Search the notebook<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try inference, ethics, speech…" /></label></div>
    <p className="result-count" role="status">{visible.length} {visible.length === 1 ? 'entry' : 'entries'}</p><div className="writing-grid">{visible.map(post => <article className="post-card" key={post.url}><div className="post-meta"><span>{post.kind} / {post.category}</span><time dateTime={post.date}>{post.date}</time></div><h2><a href={post.url}>{post.title}</a></h2><p>{post.description}</p><div className="post-bottom"><span>{post.minutes} min read</span><a href={post.url}>Read ↗</a></div></article>)}</div>{visible.length === 0 && <p className="empty-state">Nothing here yet. Try another topic or writing type.</p>}</>;
}
