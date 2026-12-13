import type { Metadata } from 'next';
import { getEditions } from '@/lib/content';
import { Dispatch } from '@/components/Dispatch';
export const metadata: Metadata = { title: 'The Engineering Dispatch', alternates: { canonical: '/dispatch/' } };
export default function LatestDispatch() {
  const editions = getEditions();
  if (!editions.length) return <div className="frame page-intro"><h1>The Engineering Dispatch</h1><p>The first edition is being prepared.</p></div>;
  return <Dispatch edition={editions[0]} editions={editions} />;
}
