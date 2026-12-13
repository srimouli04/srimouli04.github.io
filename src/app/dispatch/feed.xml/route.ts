import { atomFeed } from '@/lib/discovery';
export const dynamic = 'force-static';
export function GET() { return new Response(atomFeed(true), { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } }); }
