# Srimouli Borusu — personal website

**Active architecture: Jekyll + Markdown on GitHub Pages.** Interactive explainers can be added incrementally under `/explainers/` using JavaScript/SVG or independently bundled React. The unbuilt Next.js experiment in `src/` is parked, not the active site.

## Content growth and experience

- Homepage work history is maintained in `_data/experience.yml` (five roles, including concurrent IISc research). Detailed background remains at `/about/`.
- The homepage has bounded writing selections, not a full archive dump.
- `/writing/` searches and type-filters all posts, showing nine matches per page with JavaScript. Without JavaScript, all links remain available. This is display pagination, not server-side content pagination; HTML size still grows with the archive.
- Optional `question:` frontmatter feeds the per-visit archive-question card; `.post-template` includes it.

## Daily AI Radar — discovery, not auto-publication

`.github/workflows/ai-radar.yml` runs daily at **01:47 UTC / 07:17 IST**, or manually. GitHub can delay schedules; scheduled runs require the workflow on the default branch and may be disabled after prolonged public-repository inactivity. Nothing runs until changes are pushed with owner approval.

`_data/ai_sources.json` defines seven feeds: arXiv AI/CL/LG, Hugging Face, Google Research, OpenAI, and an HN AI keyword feed. Coverage is deliberately bounded, not “all AI news.” Some sources are vendor announcements or unverified community leads. Live endpoints have **not been verified**: local DNS resolution failed during the smoke test.

Collector behavior:

1. Fetch RSS/Atom over verified HTTPS with byte/time limits; reject DTD/entity declarations. Feed redirects must stay on the same hostname; update the source configuration if an endpoint permanently moves.
2. Keep dated items from the last 72 hours (helps bridge weekends/feed delays); skip missing/future dates. Source timestamps can represent updates, not original publication.
3. Canonicalize links, remove common tracking parameters, deduplicate including arXiv revisions, and remember selected IDs for 30 days.
4. Rank by configured topic-keyword matches then timestamp. This is not an evidence-quality or novelty score. Cap at 12 candidates total and 2 per source.
5. Write dated Markdown under `ai-radar/` with escaped feed excerpts, sources, dates, retrieval failures, and an editorial checklist. No LLM/API key required. No invented summaries or editorial analysis.
6. Update one **draft** PR on `automation/ai-radar`, preserving pending drafts and deduplication state. Artifacts provide a fallback if PR creation is unavailable. All-feed failure fails the job; partial failures appear in the report.

Enable repository Settings → Actions → General → Workflow permissions → **Allow GitHub Actions to create and approve pull requests**, if repository policy permits. The workflow itself requests scoped content/PR write permissions; it does not approve or merge PRs. No PAT is needed. Forked copies must enable Actions explicitly.

Review the originals, remove weak/duplicate items, then author selected stories using `.edition-template` in `_editions/`. Merging the radar PR alone does **not** publish drafts: `ai-radar/` is excluded from Jekyll. No automatic publication or deployment is configured by this workflow. Treat feed content as untrusted data, not instructions to an assistant or reviewer.

```sh
bundle exec ruby scripts/check_ai_radar.rb  # offline fixtures
bundle exec ruby scripts/collect_ai_news.rb # live fetch; creates local drafts/state
node scripts/check_search.cjs
```

Before publishing an edition, run the normal site/Dispatch checks below. Do not run the parked Next.js deployment workflow for the Jekyll site.

## Parked Next.js experiment — not required

Prerequisite: Node.js 22.12+ (Node 22 LTS recommended). No API keys, CMS, database, or backend service is required.

```sh
npm install --registry=https://registry.npmjs.org
npm run typecheck
npm test
npm run build
npm run check:export
npm run preview
```

Then visit <http://127.0.0.1:3000>. `npm run dev` is available for development, but use the exported preview to verify GitHub Pages behavior, especially historical `.html` URLs. Commit the generated `package-lock.json` after the first successful install; CI uses `npm ci` when it exists. No VPN requirement is established; choose a network that can reach the configured package registry, without disabling TLS checks.

### Architecture

- `src/app/`: App Router pages, global layout, CSS, static discovery route handlers.
- `src/components/`: header/footer, article cards, client-side search/type filters, responsive TOC, Dispatch reader.
- `src/lib/content.ts`: reads `_posts/`, `_editions/`, `_pages/about.md`; skips drafts and future-dated content.
- `src/lib/markdown.ts`: sanitized Markdown, GFM tables, heading IDs/TOC, build-time KaTeX, syntax highlighting; strips legacy Liquid raw guards.
- `scripts/prepare-next.mjs`: copies existing images/favicon into generated `public/` assets; originals stay in place.
- `scripts/finalize-next.mjs`: ensures exported historical `/:year/:title.html` URLs are files, not directory redirects.
- `scripts/check-next.mjs` and `tests/`: migration checks, content routes, discovery, and Markdown behavior.

Publishing remains Markdown-first: add posts to `_posts/YYYY-MM-DD-slug.md`, or editions to `_editions/YYYY-MM-DD.md`. The latest three technical articles appear on the new homepage. Existing kinds `article`, `view`, and `news` remain supported. No Liquid is required for new content. New source endpoints regenerate RSS, `llms.txt`, `llm.txt`, sitemap, and robots at build time. Root `images/` stays the source of truth.

### GitHub Pages — manual only until approval

`.github/workflows/next-pages.yml` has **no push trigger**. After local verification and owner approval, set repository Pages source to **GitHub Actions**, manually run this workflow with `deploy=false` to build/check an artifact, then explicitly select `deploy=true` when ready to publish. This root user-site configuration assumes `srimouli04.github.io` or its existing custom domain, not a `/repository-name/` subpath. `CNAME` and `.nojekyll` are copied into the export. No settings have been changed and nothing has been deployed.

Legacy article paths are preserved. Existing article heading IDs may differ between Kramdown and the new Markdown renderer, so externally shared deep-section hashes need review. The historical `acumen2k18/` microsite and unrelated legacy pages are **not yet part of the Next.js export**; decide whether to preserve them before cutover. The static host cannot run Next API routes or server-side rendering. The discovery route handlers here execute at build time only.

### Jekyll rollback

Jekyll sources remain untouched by the migration. Its preview stays on port 4000. The remaining sections document the **legacy Jekyll workflow**; the new implementation and deployment commands are above.

## Publish an article

Add a file to `_posts/` named `YYYY-MM-DD-your-title.md`:

```markdown
---
title: "A useful question about AI"
category: AI systems
description: "One sentence that tells readers what they’ll learn."
tags: [AI, engineering]
kind: article
---

Your Markdown goes here.

## Start with the problem

Then show the work.
```

That’s it. The homepage, searchable writing archive, reading time, and RSS feed update automatically when GitHub Pages builds your changes. `layout: post` is inherited, so it’s optional. The homepage has four curated technical articles; change the `selections` list in `_layouts/home.html` to update them. Use `published: false` to keep an article unpublished. Use `{% raw %}…{% endraw %}` around code containing Liquid template syntax.

## Articles, views, and news

All entries are ordinary Markdown in `_posts/`. Set `kind: article` (default), `kind: view` (opinion/essay/reading notes), or `kind: news` (curated development with your commentary). The journal filters combine type and search; `?type=news` links directly to the news filter. All kinds appear in RSS.

For a news entry, add these fields alongside title/category/description:

```yaml
kind: news
source_name: "Name of original publication"
source_url: "https://example.com/original-source"
```

Write your own summary and why it matters in the body, linking to the original evidence. These source fields apply to any kind of post. The homepage’s **On the radar** wire updates from the latest three news posts. No external feed is scraped and no news is fabricated; the wire has an honest empty state until you publish.

The homepage also shows the latest two non-news entries and the curated technical reading list.

## The Engineering Dispatch

A separate engineering-newspaper page lives at `/dispatch/`, with dated editions at `/dispatch/YYYY-MM-DD/`, an archive at `/dispatch/archive/`, and Atom RSS at `/dispatch/feed.xml`. The latest edition is selected at build time. No server, sign-in, paid API, or scheduled task is needed.

To prepare an edition, copy `.edition-template` to `_editions/YYYY-MM-DD.md`. Edit the YAML story list and write the editorial introduction in Markdown. Each story has an original-source URL, publication date/year, factual summary, why-it-matters explanation, and optional engineering lens. The first story becomes the lead; the remaining stories populate the wire and newspaper columns. Validate before publishing:

```sh
bundle exec jekyll build
bundle exec ruby scripts/check_dispatch.rb
bundle exec ruby scripts/check_llms.rb
```

The initial edition is explicitly **foundational reading**, not current news. Its generated summaries/commentary need your editorial review before publication. Do not imply an old source was published on the edition date. Copying a file into this output-enabled collection makes it publishable on the next deployment; prepare unfinished editions outside `_editions/`.

**Scope:** Independent implementation inspired by The Daily Diff’s dated-edition/editorial pattern. GitHub’s repository metadata reported no license during inspection; no upstream implementation, branding, or story summaries were copied. Its Astro/Firebase account features are not dependencies here. Print/PDF invokes the browser’s print dialog. Automated collection, LLM summarization, accounts, and scheduled publishing are deliberately not wired up.

## LLM-readable discovery

`/llms.txt` provides a generated Markdown index of public pages, published writing, dated Dispatch editions, and feeds. `/llm.txt` serves the identical content as a compatibility URL. Both share `_includes/llms-index.txt`, so there is no second list to maintain. New published posts/editions appear at build time. This is a discovery index, not an access-control policy or a rights grant.

Validate with `bundle exec ruby scripts/check_llms.rb` after building.

## Consistent article formatting

- The layout provides the only H1, the title, author/date, and description. Start body sections at `##`, then `###` for subsections. Do not repeat the article title in the body.
- Contents are generated from actual H2/H3 headings. Desktop articles have a persistent right-hand outline with independent scrolling and active-section tracking; mobile/tablet use a sticky Contents disclosure that closes after navigation. Articles without sections get no empty outline. Native anchors work without JavaScript.
- Put a blank line before and after horizontal rules, lists, and code fences. This avoids accidental Setext headings.
- Use fenced code with a language (`python`, `go`, `yaml`, or `text` for architecture diagrams).
- Use Markdown links and descriptive image alt text. For an image caption, follow an italic paragraph with `{: .image-caption}`.
- Use `$...$` for inline math and a standalone `$$` block for display math. MathJax renders equations; wide code, math, and tables scroll within the reading column.
- Use a specific `description` or `excerpt`; it is shared by the article introduction, archive, and metadata.

## Edit the site

| What | Where |
| --- | --- |
| Homepage introduction | `index.md` |
| Biography, experience, education | `_pages/about.md` |
| Name, role, description, site URL | `_config.yml` |
| Expertise, career, selected writing | `_layouts/home.html` |
| Colors, typography, responsive layouts | `assets/studio.css` |
| Article layout | `_layouts/post.html` |
| Sticky TOC and technical reading layout | `assets/reader.css`, `assets/reader.js` |

Existing article permalinks retain the `/:year/:title.html` format. The profile PDF is a source for the biography, not a publicly downloadable site asset. Employer-specific performance metrics are deliberately not reproduced.

## Run locally

Use Ruby 3.3 and Bundler:

```sh
bundle install
bundle exec jekyll serve --host 127.0.0.1 --port 4000
```

Visit <http://127.0.0.1:4000>. To check a production build:

```sh
JEKYLL_ENV=production bundle exec jekyll build
bundle exec ruby scripts/check_site.rb
node scripts/check_search.cjs
node scripts/check_reader.cjs
bundle exec ruby scripts/check_dispatch.rb
bundle exec ruby scripts/check_llms.rb
```

GitHub Pages can build this repo directly with its supported `github-pages` gem. No new deployment service is required. Publishing still requires pushing changes to your configured Pages branch.

## Design and accessibility

The site uses a fluid, full-viewport layout rather than a fixed 1000px wrapper. Shared `--page-gutter: clamp(20px, 2.5vw, 48px)` keeps the header, content, article reader, and footer aligned across screen sizes. Article prose stays bounded to 78ch for readability, while code blocks and tables use the available main-column width. The right-hand TOC scales from 240–340px on desktop and becomes a disclosure below 1100px. The homepage pairs a question-led introduction with the existing profile photograph, a restrained pastel collage, and a linked question from the writing archive. Technical scope remains in its dedicated section rather than a repeated dashboard in the hero.

The visual theme adapts px0.ai’s technical-grid discipline without copying its implementation or branding: cool off-white, slate text, muted lilac/sage/peach panels, fine rules, DM Sans headings and body, and JetBrains Mono navigation/metadata. The personal homepage softens that system with Newsreader italic emphasis, warm pastel shapes, the profile photograph, and less rigid section treatments; it has no continuous grid background. `assets/technical.css` is the cohesive presentation layer loaded after base layout/reader/Dispatch styles; palette tokens live in `assets/studio.css`. Indian intellectual-heritage accents remain restrained through Devanagari and copper/indigo details. Devanagari uses Noto Serif Devanagari with `lang="sa"`; English navigation remains explicit. Vidyā, jijñāsā, and viveka are thematic vocabulary, not an attributed scriptural quotation. The geometric favicon and the retained (currently unused) `assets/inquiry-diagram.svg` are original contemporary illustrations, not historical instruments or sacred diagrams. The personal significance is explained in `_pages/about.md#intellectual-roots`. Responsive layouts, a keyboard skip link, visible focus states, reduced-motion support, semantic navigation, and live search announcements. Content and links work without JavaScript; JavaScript adds archive search and scrollable table wrappers. Google Fonts and MathJax (articles only) are optional external resources; system-font fallbacks remain available.
