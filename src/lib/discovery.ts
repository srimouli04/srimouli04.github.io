import { getEditions, getPosts, site } from './content';

export const xml = (value: string) => value.replace(/[<>&"']/g, character => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[character]!);
export function llmsIndex() {
  return `# ${site.name}\n\n> ${site.role}. ${site.description}\n\nPersonal writing, not an employer statement. Engineering articles, perspectives, and curated Dispatch editions are distinct. Edition dates are not original-source dates; engineering lenses are editorial commentary. Foundational reading is not breaking news.\n\n## Main pages\n\n${[['Home', '/'], ['About', '/about/'], ['Writing', '/writing/'], ['The Engineering Dispatch', '/dispatch/'], ['Dispatch archive', '/dispatch/archive/']].map(([label, url]) => `- [${label}](${site.url}${url})`).join('\n')}\n\n## Published writing\n\n${getPosts().map(post => `- [${post.title.replace(/[\[\]]/g, '')}](${site.url}${post.url}): ${post.date} / ${post.kind}. ${post.description}`).join('\n')}\n\n## Dispatch editions\n\n${getEditions().map(edition => `- [${edition.title}](${site.url}${edition.url}): ${edition.date} / ${edition.edition_type}. ${edition.description}`).join('\n')}\n\n## Feeds and discovery\n\n- [Writing feed](${site.url}/feed.xml)\n- [Dispatch feed](${site.url}/dispatch/feed.xml)\n- [Sitemap](${site.url}/sitemap.xml)\n\n## Optional\n\n- [LinkedIn](${site.linkedin})\n- [GitHub](${site.github})\n\nA navigation aid, not an access-control policy or a grant of rights to third-party material.\n`;
}
export function atomFeed(dispatch = false) {
  const entries = dispatch ? getEditions() : getPosts();
  const url = dispatch ? '/dispatch/' : '/';
  const title = dispatch ? 'The Engineering Dispatch' : site.name;
  return `<?xml version="1.0" encoding="UTF-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>${xml(title)}</title><id>${site.url}${url}</id><link href="${site.url}${dispatch ? '/dispatch/feed.xml' : '/feed.xml'}" rel="self"/><link href="${site.url}${url}"/><author><name>${site.name}</name></author><updated>${entries[0]?.date || '2026-01-01'}T00:00:00Z</updated>${entries.map(entry => `<entry><title>${xml(entry.title)}</title><id>${site.url}${xml(entry.url)}</id><link href="${site.url}${xml(entry.url)}"/><updated>${entry.date}T00:00:00Z</updated><summary>${xml(entry.description)}</summary></entry>`).join('')}</feed>`;
}
