import Link from 'next/link';
import { formatDate, type Post } from '@/lib/content';

export function PostCard({ post, index = 0 }: { post: Post; index?: number }) {
  return <article className="post-card"><div className="post-meta"><span>{String(index + 1).padStart(2, '0')} / {post.kind === 'view' ? 'PERSPECTIVE' : post.kind === 'news' ? 'NEWS NOTE' : 'ENGINEERING'}</span><time dateTime={post.date}>{formatDate(post.date)}</time></div>
    <h3><Link href={post.url}>{post.title}</Link></h3><p>{post.description}</p><div className="post-bottom"><span>{post.category} · {post.minutes} min read</span><Link href={post.url} aria-label={`Read ${post.title}`}>Read ↗</Link></div>
  </article>;
}
