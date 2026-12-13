import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';

export type Heading = { id: string; text: string; level: number };
type Node = { type?: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] };
const textContent = (node: Node): string => node.value || (node.children || []).map(textContent).join('');

export async function renderMarkdown(markdown: string) {
  const headings: Heading[] = [];
  // Existing sources retain Jekyll raw guards around equations and template-like code.
  const source = markdown.replace(/{%\s*(?:endraw|raw)\s*%}/g, '')
    .replace(/^\{:.*\}\s*$/gm, '');
  const result = await unified().use(remarkParse).use(remarkGfm).use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true }).use(rehypeRaw)
    .use(rehypeSanitize, {
      ...defaultSchema,
      attributes: { ...defaultSchema.attributes, code: [['className', /^language-./, 'math-inline', 'math-display']] },
    })
    .use(rehypeSlug)
    .use(() => (tree: Node) => {
      function visit(node: Node) {
        if (node.tagName === 'h2' || node.tagName === 'h3') {
          headings.push({ id: String(node.properties?.id), text: textContent(node), level: Number(node.tagName[1]) });
        }
        node.children?.forEach(visit);
      }
      visit(tree);
    })
    .use(rehypeKatex, { strict: false, throwOnError: false })
    .use(rehypeHighlight, { detect: false, ignoreMissing: true })
    .use(rehypeStringify).process(source);
  return { html: String(result), headings };
}
