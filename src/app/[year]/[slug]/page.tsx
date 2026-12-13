import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPosts, formatDate } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
import { TableOfContents } from '@/components/TableOfContents';

type Props = { params: Promise<{ year: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return getPosts().map(post => ({ year: post.year, slug: `${post.slug}.html` })); }
async function findPost(params: Props['params']) {
  const { year, slug } = await params;
  return getPosts().find(post => post.year === year && `${post.slug}.html` === slug);
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost(params);
  return post ? { title: post.title, description: post.description, alternates: { canonical: post.url }, openGraph: { type: 'article', publishedTime: post.date } } : {};
}
export default async function Article({ params }: Props) {
  const post = await findPost(params);
  if (!post) notFound();
  const { html, headings } = await renderMarkdown(post.body);
  return <div className={`frame reader-grid ${headings.length ? '' : 'no-toc'}`}><article className="reader-article"><header className="article-header"><Link className="text-link" href="/writing/">← Back to the notebook</Link><p className="kicker">{post.kind.toUpperCase()} / {post.category}</p><h1>{post.title}</h1><p className="article-deck">{post.description}</p><div className="post-meta"><span>Srimouli Borusu</span><time dateTime={post.date}>{formatDate(post.date)}</time><span>{post.minutes} MIN READ</span></div></header><div className="prose" dangerouslySetInnerHTML={{ __html: html }} /><footer className="article-signoff"><p>Written by Srimouli Borusu</p><Link href="/writing/">More from the notebook ↗</Link></footer></article><TableOfContents headings={headings} /></div>;
}
