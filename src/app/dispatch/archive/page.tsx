import Link from 'next/link';
import { getEditions, formatDate } from '@/lib/content';
export const metadata = { title: 'Dispatch archive', alternates: { canonical: '/dispatch/archive/' } };
export default function Archive() {
  return <div className="frame"><header className="page-intro"><p className="kicker">THE ENGINEERING DISPATCH / ARCHIVE</p><h1>The signal, collected.</h1><p>Every edition. Curated when there is something worth sharing—not to fill a daily quota.</p></header><div className="edition-archive">{getEditions().map(edition => <article key={edition.slug}><time dateTime={edition.date}>{formatDate(edition.date)}</time><div><p className="kicker">{edition.edition_type} / {edition.stories.length} sources</p><h2><Link href={edition.url}>{edition.title} ↗</Link></h2><p>{edition.description}</p></div></article>)}</div></div>;
}
