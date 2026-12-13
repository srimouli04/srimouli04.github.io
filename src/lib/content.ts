import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export const site = {
  name: 'Srimouli Borusu',
  url: 'https://srimouli04.github.io',
  role: 'Staff Data Scientist',
  description: 'Notes on AI, systems, and the decisions between research and production.',
  linkedin: 'https://www.linkedin.com/in/srimouli/',
  github: 'https://github.com/srimouli04',
};
export type Kind = 'article' | 'view' | 'news';
export type Post = {
  slug: string; year: string; url: string; title: string; description: string;
  date: string; category: string; kind: Kind; tags: string[]; body: string; minutes: number;
};
export type Story = {
  id: string; section: string; title: string; source_name: string; source_url: string;
  published: string; summary: string; why_it_matters: string; engineering_lens?: string;
};
export type Edition = {
  slug: string; url: string; title: string; date: string; edition_type: string;
  description: string; stories: Story[]; body: string;
};
const root = process.cwd();
const isoDate = (value: unknown, fallback: string) => {
  const date = new Date(value instanceof Date ? value : String(value || fallback));
  if (Number.isNaN(date.valueOf())) throw new Error(`Invalid date: ${value}`);
  return date.toISOString().slice(0, 10);
};
export const plain = (value: string) => value.replace(/<[^>]+>/g, '').replace(/[#*_`]/g, '').replace(/\s+/g, ' ').trim();

export function getPosts(): Post[] {
  return fs.readdirSync(path.join(root, '_posts')).flatMap(filename => {
    const match = filename.match(/^(\d{4})-(\d{2})-(\d{2})-(.+)\.md$/);
    if (!match) return [];
    const { data, content } = matter(fs.readFileSync(path.join(root, '_posts', filename), 'utf8'));
    if (data.published === false) return [];
    const date = isoDate(data.date, `${match[1]}-${match[2]}-${match[3]}`);
    if (date > new Date().toISOString().slice(0, 10)) return [];
    const kind: Kind = ['view', 'news'].includes(data.kind) ? data.kind : 'article';
    return [{
      slug: match[4], year: match[1], url: `/${match[1]}/${match[4]}.html`,
      title: String(data.title || match[4]), description: plain(String(data.description || data.excerpt || content.slice(0, 200))),
      date, category: String(data.category || 'Machine learning'), kind,
      tags: Array.isArray(data.tags) ? data.tags.map(String) : typeof data.tags === 'string' ? data.tags.split(/[,\s]+/).filter(Boolean) : [], body: content,
      minutes: Math.max(1, Math.ceil(content.split(/\s+/).length / 200)),
    }];
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export function getEditions(): Edition[] {
  return fs.readdirSync(path.join(root, '_editions')).filter(name => /^\d{4}-\d{2}-\d{2}\.md$/.test(name)).flatMap(filename => {
    const { data, content } = matter(fs.readFileSync(path.join(root, '_editions', filename), 'utf8'));
    const slug = filename.replace(/\.md$/, '');
    if (data.published === false || isoDate(data.date, slug) > new Date().toISOString().slice(0, 10)) return [];
    if (!Array.isArray(data.stories) || !data.stories.length) throw new Error(`Missing stories: ${filename}`);
    const ids = new Set<string>();
    for (const story of data.stories) {
      for (const field of ['id', 'section', 'title', 'source_name', 'source_url', 'published', 'summary', 'why_it_matters']) {
        if (!String(story[field] || '').trim()) throw new Error(`Missing ${field}: ${filename}`);
      }
      const source = new URL(story.source_url);
      if (source.protocol !== 'https:' || source.username || source.password) throw new Error('Invalid source URL');
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(story.id) || ids.has(story.id)) throw new Error('Invalid/duplicate story ID');
      ids.add(story.id);
    }
    return [{ slug, url: `/dispatch/${slug}/`, title: String(data.title), date: isoDate(data.date, slug),
      edition_type: String(data.edition_type), description: String(data.description), stories: data.stories, body: content }];
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export function getAbout() {
  const { data, content } = matter(fs.readFileSync(path.join(root, '_pages/about.md'), 'utf8'));
  return { title: String(data.title), body: content };
}
export function formatDate(date: string) {
  return new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(date));
}
