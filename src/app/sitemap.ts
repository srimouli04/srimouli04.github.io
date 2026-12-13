import type { MetadataRoute } from 'next';
import { getEditions, getPosts, site } from '@/lib/content';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/about/', '/writing/', '/dispatch/', '/dispatch/archive/', ...getPosts().map(post => post.url), ...getEditions().map(edition => edition.url)].map(url => ({ url: `${site.url}${url}` }));
}
