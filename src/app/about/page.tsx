import type { Metadata } from 'next';
import { getAbout } from '@/lib/content';
import { renderMarkdown } from '@/lib/markdown';
export const metadata: Metadata = { title: 'About', alternates: { canonical: '/about/' } };
export default async function About() {
  const about = getAbout();
  const { html } = await renderMarkdown(about.body);
  return <div className="frame about-page"><header className="page-intro"><p className="kicker">THE PERSON / THE PATH / THE QUESTIONS</p><h1>{about.title}</h1></header><div className="about-grid"><div className="prose" dangerouslySetInnerHTML={{ __html: html }} /><aside className="about-portrait"><img src="/images/profile_images/srimouli-outdoors-bust.jpg" alt="Srimouli Borusu outdoors" width="720" height="810" /><p className="kicker">SRIMOULI BORUSU / BENGALURU</p></aside></div></div>;
}
