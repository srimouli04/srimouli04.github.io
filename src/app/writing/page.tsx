import type { Metadata } from 'next';
import { getPosts } from '@/lib/content';
import { WritingArchive } from '@/components/WritingArchive';
export const metadata: Metadata = { title: 'Writing', alternates: { canonical: '/writing/' } };
export default function Writing() {
  const posts = getPosts().map(({ body: _body, ...post }) => post);
  return <div className="frame"><header className="page-intro"><p className="kicker">THE NOTEBOOK / ENGINEERING & OTHERWISE</p><h1>Follow a question.</h1><p>Technical deep dives, personal perspectives, and ideas worth working through.</p></header><WritingArchive posts={posts} /></div>;
}
