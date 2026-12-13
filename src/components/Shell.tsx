import Link from 'next/link';
import { site } from '@/lib/content';

export function Header() {
  return <header className="site-header frame">
    <Link className="identity" href="/" aria-label="Srimouli Borusu, home">srimouli<span>[b]</span><span className="identity-caption">AI / SYSTEMS / INQUIRY</span></Link>
    <nav aria-label="Main navigation"><Link href="/writing/">Writing</Link><Link href="/dispatch/">Dispatch</Link><Link href="/#work">Work</Link><Link href="/about/">About</Link><a className="nav-social" href={site.github}>GitHub ↗</a></nav>
  </header>;
}
export function Footer() {
  return <footer className="site-footer frame"><div><Link className="identity" href="/">srimouli<span>[b]</span></Link><p>Ideas are starting points. The details are where it gets interesting.</p></div>
    <nav aria-label="Social and discovery links"><a href={site.linkedin}>LinkedIn ↗</a><a href={site.github}>GitHub ↗</a><a href="/feed.xml">RSS</a><a href="/llms.txt">llms.txt</a></nav>
    <div className="footer-bottom"><span lang="sa">विद्या · जिज्ञासा · विवेक</span><span>Knowledge · Inquiry · Discernment</span><span>Personal writing. Views are my own.</span></div>
  </footer>;
}
