# Ashish Makwana — CTO portfolio

A standalone Next.js App Router portfolio that exports to static HTML for GitHub Pages. The existing root site is untouched.

## Local development

Use Node.js 22.18+ or 24 LTS (the asset scripts use Node's built-in TypeScript support).

```sh
cd nextjs-portfolio
npm ci
npm run dev
```

Open http://localhost:3000. To produce and verify a release:

```sh
npm run build
npm run typecheck
npm run check:export
npm run preview
```

The deployable website is `out/`, including its hidden `.nojekyll` file. `next start` is not used with static exports.

## Content and domain

Edit `lib/content.ts` for biography, contact details, company case studies, experience and FAQs. All facts were carried over from the existing portfolio. Project cards are illustrative typography, not product screenshots or official logos. Review factual claims before publishing.

The canonical origin is `https://ashishmakwana.com`, based on the repository's existing CNAME. Changing `site.url` updates metadata, sitemap, robots, crawler text and the exported CNAME. Also update the domain label in the social image template in `scripts/generate-assets.mjs`. Update the sitemap's lastModified when content changes. Root hosting is assumed; hosting beneath `/repository-name/` requires additional basePath and asset URL changes.

## Search and AI discoverability

- Prerendered semantic HTML, one H1, descriptive headings, visible FAQs, internal anchors and accessible keyboard navigation.
- Canonical URL, title and description, author, index/follow directives, Open Graph profile metadata and a 1200×630 PNG social card; Twitter large-image card.
- JSON-LD graph: Person, ProfilePage, WebSite, Organization and FAQPage matching visible text.
- Static sitemap.xml and robots.txt. The sitemap lists the home page, blog index and published article pages; section anchors are not separate pages.
- Generated llms.txt and llms-full.txt, with llm.txt and llm-full.txt aliases. These are optional discovery aids; search/AI inclusion and ranking are not guaranteed. FAQ markup does not guarantee a search rich result.
- SVG and ICO favicon, Apple touch icon, 192/512 PNG icons, web manifest, custom 404, Google verification file, CNAME and .nojekyll.
- Local assets and system fonts; optional consent-based Google Analytics through Tag Manager. No external font requests.

`npm run build` regenerates assets and crawler text from the shared content. Never place secrets in content or public assets.

## Deployment choices

Nothing is deployed automatically by this first version.

For one repository: configure GitHub Pages to use GitHub Actions, build from this subfolder and upload `nextjs-portfolio/out` using the official Pages artifact/deployment actions. Keep source and output separate; do not copy output over the repository root during development.

For private source plus public hosting: move this folder to a private repo, run `npm ci && npm run build`, then publish **only the contents of out/** to the public hosting repo. Include dotfiles and preserve CNAME. Cross-repo pushes require a narrowly scoped token or GitHub App credential stored as an Actions secret. Anyone with access to this public repository can read source placed here; this subfolder does not make it private.

## Weekly blog publishing

The blog index lives at `/blog/`, with static article pages at `/blog/<slug>/`. Two starter articles are included for editorial review before deployment. Review them as your writing before publishing under your name.

Add one article object to `lib/posts.ts`. Copy an existing object and fill in:

- A unique permanent kebab-case `slug`, title, description and category.
- Real publication/update dates in `YYYY-MM-DD` format. Update dates only for meaningful edits.
- A concise `takeaway`, sections with unique anchor IDs, optional bullet lists/code blocks, useful questions and primary source links.
- `draft: true` while writing. Drafts are excluded from article routes, the index, sitemap, RSS and all generated AI text. Set `draft: false` when ready.

Run `npm run build && npm run typecheck && npm run check:export`, preview, review and deploy `out/`. This is build-time publishing: a future date does not schedule publication, and every weekly release requires a build/deployment. No CMS or recurring automation is configured.

The build creates per-article 1200×630 PNG social cards, plain-text article copies, RSS at `/feed.xml`, and updated `llm*`/`llms*` files. Article pages include unique canonical/meta/social metadata, BlogPosting and BreadcrumbList JSON-LD, visible author/date attribution, a short answer, a linked table of contents, references, an author bio and related reading. FAQ text is visible, without implying eligibility for FAQ rich results. The index uses Blog and breadcrumb structured data.

These measures support SEO and readable, attributable answers for AEO/GEO. They do not guarantee indexing, rankings or AI citations. Guidance: [Google article structured data](https://developers.google.com/search/docs/appearance/structured-data/article), [Google generative search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports).

## Portfolio pages and discovery structure

`lib/pages.ts` contains 19 additional static pages:

- About, Work with Me and Contact.
- Expertise index plus SaaS architecture, AI integration, cloud infrastructure and engineering leadership.
- Selected-work index plus four product summaries: Negotio AI, PlayPal, BreathState and Pixies Garden.
- Guides index plus SaaS architecture planning and static publishing guides.
- Resources index plus an architecture decision record template and weekly publishing checklist.

`app/[...path]/page.tsx` generates these known paths at build time. Unknown paths return the static 404. Existing blog routes retain their dedicated templates. Edit the data in `lib/pages.ts` to update page sections, related links and optional questions. Keep route paths unique and stable. The build generates a separate PNG social card for each page and includes all content in the full AI-readable export. The sitemap includes all generated HTML pages; guides/resources are not mislabeled as dated blog articles.

Each page has a unique title, description, canonical, Open Graph/Twitter image, one H1, visible breadcrumbs and matching JSON-LD. The schema uses AboutPage, ContactPage, CollectionPage or WebPage according to purpose, with Person, BreadcrumbList and collection ItemList data. It does not invent review ratings, credentials, local offices or project outcomes.

The four project detail pages are product summaries based on the previous portfolio. They distinguish product capabilities from general engineering discussion and cite the original company case study. To turn them into detailed personal case studies, add verified personal responsibilities, actual decisions and permitted outcome evidence. Speaking and open-source pages are intentionally not present without supplied material. No fractional CTO service is advertised.

The shared header and footer link these sections from every page. The export check walks all generated HTML routes to validate local page links, assets and section anchors, in addition to metadata, schema, sitemap and AI text coverage. All work remains in this subfolder and requires a separate deployment to become public.

## Content audit and editorial review

See `CONTENT-AUDIT.txt` for the content review, implemented improvements, checked company references and the evidence still needed for stronger personal case studies. Resource text downloads are generated under `public/downloads/` during the build. Contact's prefilled email opens the visitor's mail application and sends nothing automatically. The homepage now surfaces the latest published articles and selected guide/resource links.


The career timeline includes WebOccult (Dec 2015–Feb 2019) and ScaleTech Solutions (Feb 2019–Oct 2022), confirmed by Ashish. The conservative 10+ years experience claim is based on that timeline. About and selected project pages also cite the public GitHub profile for portfolio context. The blog now includes an additional worked SaaS tenant-boundary article; all three articles should receive author review before deployment.

## Imported buyer guide

The original draft under `_drafts/white-label-mental-health-platform/` is preserved. Its reviewed blog content is stored in `content/white-label-mental-health-platform.json` and imported by `lib/posts.ts`. An editorial change record sits beside it as `white-label-mental-health-platform-review.txt`.

Article sections can now include `markdown` for tables, inline citations and lists. `ArticleMarkdown` renders this on the server with GFM support, without raw HTML. Optional `hero` data supplies a local cover image, dimensions, alt text. Generation provenance stays in local asset/prompt files and is not rendered on the public site. Structured metadata and social cards still come from the shared article fields. Same-day articles retain their order in the source data; the imported guide appears first. Publication dates should reflect the actual deployment date rather than the original draft date.

## Consistent blog covers

Use the repository agent brief at `.agent/blog-cover-designer.md` when generating a future cover. `AGENTS.md` directs agents to this brief for cover work. It is an on-demand instruction file, not an automatically scheduled image service.

The approved avatar edition is `assets/covers/white-label-mental-health-platform-v3.png`. Use it as the layout/material reference and `public/portrait.png` as the identity reference. Keep the palette, type pairing, safe margins and author lockup consistent; adapt the headline and illustration to each topic.

After generating artwork, prepare it with:

```sh
node scripts/prepare-cover.mjs --slug article-slug --input /absolute/path/to/generated.png --version 1 --alt 'Describe the actual cover'
```

The helper preserves a versioned master, creates an optimized WebP and prints hero metadata to apply to the article. It refuses to overwrite existing versions and rejects artwork with an unsuitable aspect ratio. Save the exact generation prompt beside the master. The regular build creates the matching social PNG.

## Current publication selection

Only `white-label-mental-health-platform` is included in the published blog. The three earlier starter articles are retained for reference in `content/unpublished-posts.json`, which is not imported into public pages or copied into the export. They have no public routes, feed entries, social cards or article text exports. Remove any references to them from published content before adding further pages. Re-enable an archived article only after editorial review by explicitly adding it to the article list in `lib/posts.ts`.

## Final field guides

The two guides at their existing URLs are authored in `content/guide-saas-architecture.json` and `content/guide-static-publishing.json`. They replace the earlier outlines in the page catalog. Each has stable section IDs, Markdown tables/code, a defined audience and outcomes, FAQs and a primary-reference list. The guides index explains which decision each guide supports.

The shared page renderer supports guide bylines, meaningful update dates, calculated reading time, visible references and TechArticle metadata alongside its WebPage and breadcrumb nodes. `pageText` includes the complete Markdown and references so the AI-readable export matches the visible content. Update `guide.updated` for material revisions; do not refresh dates without revisiting the content. These remain guides, not additional blog posts. No image-generation credits or production notes are added to the public pages.


## Local source and public hosting layout

The parent repository ignores this entire `nextjs-portfolio/` folder and `_backup/`. The root contains the static files copied from `out/`, ready for a separate commit and push. Agent instructions live here in `.agent/` and `AGENTS.md`. The old root site, drafts and local configuration are preserved under `../_backup/2026-12-05-before-nextjs-release/`, with a SHA-256 manifest. This backup is local and is not a remote backup. Keep a separate private source repository or external backup before moving machines. Never force-add this ignored source folder to the public hosting repository.

## Google Analytics via Tag Manager

Container `GTM-MXRRGLKB` and GA4 stream `G-2VTPJ15491` are configured in `lib/analytics-config.ts`. The site uses basic consent mode: Google scripts are blocked until acceptance, advertising consent stays denied, and the footer provides Analytics preferences and a privacy page. Normal localhost previews do not load Google or send events.

`analytics/SETUP.txt` contains the exact container tags, triggers, data-layer variables, GA4 settings and account-side validation required. The site emits sanitized page views, contact clicks, resource downloads, outbound destination domains and 90% scroll events. Contact clicks are intent, not submitted leads. No GTM noscript iframe is installed because it would bypass the JavaScript consent gate.

Run `npm run test:analytics` for consent, payload sanitization, deduplication, revocation, storage failure and preview-host behavior. Build with `NEXT_PUBLIC_ANALYTICS_LOCAL_DEBUG=true` only for local data-layer simulation; rebuild without the flag for release. End-to-end success also requires configured/published GTM tags and verified incoming GA4 data.

## IndexNow notifications after deployment

A stable ownership key is in `indexnow/config.json`, with its matching root text file in `public/`. This is a site-verification file that must be publicly served; it is not a Google/Bing account credential. Keep the configuration and submission scripts in this local source folder. Only the root key text file goes into the public hosting checkout.

After building, copying the export into `portfolio-mine`, pushing, and waiting for GitHub Pages to deploy, run from this source folder:

```sh
npm run indexnow:plan
npm run indexnow:submit
```

The first submission notifies all canonical sitemap pages. Later runs use a local content/metadata fingerprint history to notify only new, updated or removed pages. Next.js bundle changes alone do not trigger notifications. The command checks that the ownership file is live and each live page matches the local export before posting to IndexNow. Removed pages must return HTTP 404 or 410. A stale deployment fails before any notification. There is no build-time or visitor-side submission.

To explicitly resubmit a published article after deployment:

```sh
npm run indexnow:submit -- /blog/white-label-mental-health-platform/
```

Successful HTTP 200/202 submissions update `.cache/indexnow/submitted.json` locally. Preserve that cache between releases to avoid unnecessary initial submissions. HTTP 202 means key validation is pending, and neither response guarantees indexing. Failures preserve the previous history; review the error and retry later for throttling or service failures. Run `npm run test:indexnow` to check deployment gating, notification state, deletions and URL validation.

This is a local post-deployment command; it is not automatically triggered by a Git push. GitHub Pages remains a static export without public source code or an added workflow.

Protocol reference: https://www.indexnow.org/documentation

## Brand palette

Ink & Clay colors are defined in `design/tokens.json`. The asset generator produces `app/tokens.css`, favicon assets, manifest colors and generated social cards from that source. Edit the JSON and run `npm run build`; avoid hardcoded colors in application CSS. Run `npm run check:theme` to verify declared text/background contrast pairs, focus contrast and token coverage. This check complements visual review and is not a complete accessibility audit.

Published editorial illustrations keep their approved artwork. Follow `.agent/blog-cover-designer.md` for future covers using the current palette, typography and author treatment.
