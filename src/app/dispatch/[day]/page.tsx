import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getEditions } from '@/lib/content';
import { Dispatch } from '@/components/Dispatch';
type Props = { params: Promise<{ day: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return getEditions().map(edition => ({ day: edition.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { day } = await params;
  const edition = getEditions().find(item => item.slug === day);
  return edition ? { title: edition.title, description: edition.description, alternates: { canonical: edition.url } } : {};
}
export default async function DatedDispatch({ params }: Props) {
  const { day } = await params;
  const editions = getEditions();
  const edition = editions.find(item => item.slug === day);
  if (!edition) notFound();
  return <Dispatch edition={edition} editions={editions} />;
}
