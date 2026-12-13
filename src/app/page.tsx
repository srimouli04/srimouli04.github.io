import Link from 'next/link';
import { getPosts, getEditions } from '@/lib/content';
import { PostCard } from '@/components/PostCard';

const scope = [
  ['01', 'Agentic intelligence', 'Retrieval, orchestration, evaluation. The model is only part of the system.', 'lilac'],
  ['02', 'A voice on the other end', 'Speech, streaming, and real-time conversational systems.', 'sage'],
  ['03', 'Research → production', 'Inference, observability, and architecture that holds up outside a notebook.', 'peach'],
];
export default function Home() {
  const posts = getPosts();
  const latest = getEditions()[0];
  return <div className="frame home">
    <div className="edition-strip"><span><span lang="sa">जिज्ञासा</span> / AN OPEN NOTEBOOK</span><span>RESEARCH-MINDED. BUILDER AT HEART.</span></div>
    <section className="hero" aria-labelledby="intro-title">
      <div className="hero-copy"><p className="kicker"><span className="status-dot" /> STAFF DATA SCIENTIST / WALMART GLOBAL TECH</p><h1 id="intro-title">Good questions.<br />Useful systems.<br /><span className="highlight-word">Real-world AI.</span></h1><p className="hero-description">I’m <strong>Srimouli Borusu.</strong> I work in the space between a promising model and a system people can depend on.</p><p className="hero-subtext">Agentic AI, voice intelligence, and production ML.<br />This is where I share the architecture, the experiments, and the trade-offs.</p><div className="hero-actions"><Link className="button primary" href="/writing/">Explore the writing <span>↗</span></Link><Link className="button" href="/about/">A little about me <span>→</span></Link></div><p className="hero-footnote">IDEAS / IMPLEMENTATIONS / OCCASIONAL DETOURS</p></div>
      <div className="hero-desk"><div className="desk-label"><span>THE HUMAN BEHIND THE NOTES</span><span>↙</span></div><div className="portrait-stage"><span className="portrait-cross top" aria-hidden="true">+</span><img src="/images/profile_images/srimouli-outdoors-bust.jpg" width="720" height="810" alt="Srimouli Borusu outdoors, head-and-chest portrait" fetchPriority="high" /><span className="portrait-cross bottom" aria-hidden="true">+</span><div className="portrait-caption"><span>SRIMOULI BORUSU</span><span>BENGALURU, INDIA</span></div></div><div className="desk-note"><span lang="sa">विद्या</span><p>A little curiosity.<br />A lot of attention to the details.</p><span aria-hidden="true">↗</span></div></div>
    </section>
    <div className="career-strip"><span>THE PATH SO FAR</span><p>Walmart Global Tech <b>/</b> Ola Krutrim <b>/</b> Amelia <b>/</b> Netcracker <b>/</b> IISc</p><Link href="/about/">Background ↗</Link></div>
    <section className="section" id="work"><div className="section-top"><div><p className="kicker">01 / THE WORK</p><h2>From a model that works<br />to a system that matters.</h2></div><p className="section-description">Technical direction, applied research, and the engineering decisions that connect them.</p></div><div className="scope-grid">{scope.map(([number, title, description, color]) => <article key={number} className={`scope-cell ${color}`}><span className="kicker">{number} / FIELD NOTES</span><h3>{title}</h3><p>{description}</p><span className="cell-plus" aria-hidden="true">+</span></article>)}</div></section>
    <section className="section"><div className="section-top"><div><p className="kicker">02 / THE NOTEBOOK</p><h2>Less hand-waving.<br />More working things out.</h2></div><Link className="text-link" href="/writing/">All writing ↗</Link></div><div className="writing-grid">{posts.filter(post => post.kind === 'article').slice(0, 3).map((post, index) => <PostCard key={post.url} post={post} index={index} />)}</div></section>
    <section className="dispatch-banner"><div><p className="kicker">03 / THE ENGINEERING DISPATCH</p><h2>Worth reading.<br /><span>Worth thinking about.</span></h2><p>Papers, systems, and developments—with original sources and an engineering lens, not just another list of headlines.</p><Link className="button" href="/dispatch/">Open the Dispatch ↗</Link></div><div className="dispatch-preview"><span className="kicker">{latest ? latest.edition_type : 'EDITION IN PREPARATION'}</span><h3>{latest?.title || 'A place for the signal.'}</h3><p>{latest?.description || 'New editions will appear here as they are published.'}</p><span className="kicker">{latest ? `${latest.stories.length} SOURCES / ${latest.date}` : 'SOURCES FIRST. CONTEXT ALWAYS.'}</span></div></section>
    <section className="roots"><span lang="sa">विवेक</span><div><p className="kicker">ROOTED IN INQUIRY</p><h2>Old respect for learning.<br />New questions to explore.</h2><p>I hold a deep respect for India’s scriptures, the Vedas, and its intellectual traditions. That personal influence sits alongside—not in place of—evidence, experimentation, and scientific inquiry.</p><Link className="text-link" href="/about/#intellectual-roots">A note on those roots ↗</Link></div></section>
  </div>;
}
