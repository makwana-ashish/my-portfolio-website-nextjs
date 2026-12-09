# Codex handoff: publish "MCP Server for SaaS" on ashishmakwana.com

## Files in this package

| File | What it is | Where it goes |
|---|---|---|
| `mcp-server-for-saas.md` | Post body in Markdown, with YAML front matter (title, SEO title, description, dates, category, TOC) | Render at `/blog/mcp-server-for-saas/` |
| `mcp-server-for-saas.seo.json` | Every meta, Open Graph and Twitter tag, plus canonical, robots, TOC, internal links, image specs and sitemap entry | `<head>` of the post page, plus the sitemap |
| `mcp-server-for-saas.schema.json` | JSON-LD `@graph`: BlogPosting, Person, FAQPage, BreadcrumbList, HowTo | One `<script type="application/ld+json">` in `<head>` |
| `mcp-server-saas-architecture.svg` | Architecture diagram (accessible: has `<title>` and `<desc>`) | `/assets/blog/mcp-server-for-saas/` |
| `mcp-server-saas-architecture-preview.png` | Preview of the diagram, for review only | Don't publish |

## Instructions for Codex

1. **Match the existing post template exactly.** Open `/blog/white-label-mental-health-platform/` and `/blog/amazon-ergo-bedrock-saas-evaluation/` in the repo, then reuse the same:
   - layout
   - category label
   - author block ("Ashish Makwana · Co-Founder & CTO, Whitestork Software · Published … · N min read")
   - "On this page" sidebar
   - "The short answer" box
   - "From idea to build" sidebar CTA
   - "Questions & answers" and "References" sections
   - "Read as plain text" link
2. **Map the custom blocks** in the Markdown to the existing components:
   - `<div class="short-answer">` → the existing short-answer box
   - `<div class="callout key-terms|rule|warning">` → callout styles (add simple ones if none exist)
   - `<div class="cta">` and `<div class="author-box">` → existing CTA and author components if present
   - `{#id}` after a heading → that heading's `id` attribute. These IDs must match the `toc` entries.
3. **Head tags:** use `seoTitle` (53 characters) for `<title>`, and `title` for the H1. Render every key in `seo.json → openGraph` and `twitter`. Add `<link rel="canonical">` and the robots meta.
4. **JSON-LD:** inline `schema.json` as one script tag. Replace `REPLACE_WITH_LINKEDIN_URL`. If the site already outputs a Person or WebSite schema with a different `@id`, reuse that `@id` instead of creating a duplicate.
5. **Images:**
   - Copy the SVG to `/assets/blog/mcp-server-for-saas/` and render it with `loading="lazy"`, `width="1000"` and `height="560"`.
   - The featured image `mcp-server-for-saas-og.webp` (1200×630, under 150 KB) still needs creating. Use the site's existing OG style; title text on the image is "MCP Server for SaaS".
6. **Dates:** set `datePublished` and `dateModified` to the real publish date in all three places: front matter, seo.json and schema.json.
7. **Links:** add the inbound link to the Bedrock post (sentence and anchor are in `seo.json → internalLinks.inbound`). Add the post to `/blog/`, the sitemap and the RSS feed, if the site has one.
8. **Build guard:** fail the build, or don't publish, if the rendered page contains `[[ASHISH:`, `REPLACE_WITH` or `REPLACE_OR_REMOVE`.
9. **Validate:**
   - the JSON-LD parses, and passes the [Rich Results Test](https://search.google.com/test/rich-results) and the [Schema validator](https://validator.schema.org/)
   - all TOC links jump to the right section
   - the tables don't overflow on a 375px-wide screen (wrap them in a horizontally scrollable container)
   - Lighthouse SEO and accessibility scores are 95 or higher

> Note: Google now shows FAQ rich results mainly for government and health sites. The FAQPage schema is still worth keeping, because Bing and AI answer engines read it, and the HowTo block is harmless.

## Ashish: fill these before publishing

| # | Where | What to add |
|---|---|---|
| 1 | Intro, last sentence | One line on your own MCP / AI-agent build experience |
| 2 | Security, "The mistake I see most" callout | Confirm the suggested line, or replace it with a real (anonymized) example |
| 3–8 | Cost table, 3 rows × effort + team | Your real effort ranges and team sizes. The suggested values are placeholders, not data |
| 9 | Author box | LinkedIn profile URL (also goes in `schema.json` → `sameAs`) |
| 10 | seo.json `twitter:creator` | Your X handle, or delete the key |

These first-hand details are what make the post credible to readers, to Google, and to AI answer engines that pick sources to quote. Don't skip them.

## Fact-check table (checked December 9, 2026)

| Claim in post | Source | Status |
|---|---|---|
| Current spec is 2026-07-28 | blog.modelcontextprotocol.io/posts/2026-07-28/ | Verified |
| 2026-07-28 removed the initialize handshake and `Mcp-Session-Id`; any instance can serve any request | Same as above | Verified |
| Standard transports are stdio and Streamable HTTP | modelcontextprotocol.io/specification/2026-07-28/basic/transports | Verified |
| Legacy HTTP+SSE transport is deprecated | MCP 2026-07-28 release post | Verified |
| Authorization is optional; HTTP servers should follow the spec; stdio uses environment credentials | …/2026-07-28/basic/authorization | Verified |
| A protected MCP server acts as an OAuth 2.1 resource server | Authorization spec, "Roles" | Verified |
| Servers MUST implement Protected Resource Metadata (RFC 9728) | Authorization spec, "Overview" point 4 | Verified |
| Servers MUST validate token audience and MUST NOT accept or pass through other tokens | Authorization spec, "Token Handling" | Verified |
| 403 + `insufficient_scope` with required scopes; clients may step up | Authorization spec, "Scope Challenge Handling" | Verified |
| Dynamic Client Registration is deprecated in favor of Client ID Metadata Documents | Authorization spec + release post | Verified |
| Tools are model-controlled, resources application-controlled, prompts user-controlled | modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts | Verified |
| TypeScript, Python, Go and C# SDKs support 2026-07-28 | Release post | Verified |
| TS SDK v2 package `@modelcontextprotocol/server`, `registerTool` with `zod/v4` schema, Express middleware package | github.com/modelcontextprotocol/typescript-sdk README | Verified (README); re-check before publish |
| 12-month minimum deprecation window | Release post | Verified |
| 400M+ monthly SDK downloads (July 2026) | claude.com/blog/bringing-mcp-2026-07-28-to-claude | Verified |
| Effort ranges in cost table | Ashish's experience | **Unverified: placeholder** |

## Readability report

| Metric | Target | Result |
|---|---|---|
| Prose words (excluding code, tables, references) | 2,000–2,500 | ~2,390 |
| Flesch Reading Ease (approximate) | 50–65 | ~68 (slightly easier than target; fine for a mixed audience) |
| Average sentence length | 14–18 | 14.9 |
| Longest real sentence | ≤ 30 | ~29 |
| Paragraphs over 4 sentences | 0 | 0 |
| Visual break at least every 250 words | Yes | Yes (tables, lists, callouts, diagram, code) |
| Jargon defined on first use | Yes | Key terms box plus inline definitions |
| Running example | Yes | "Planwell", labelled as fictional |
| FAQ answers | 40–80 words | 56–65 words each |

## Distribution

**LinkedIn (post within 24 hours of publishing; put the link in the first comment):**

> "Does it work with Claude?"
>
> More SaaS buyers are asking this in sales calls. What they're really asking is whether your product has an MCP server.
>
> I wrote a practical guide for founders and CTOs deciding whether to build one:
>
> → A 5-question checklist to decide if you need it now
> → Why copying your API one-to-one makes a bad MCP server
> → The security rule most teams miss: take the tenant from the token, never from tool input
> → What changed in the 2026-07-28 spec (it's stateless now, so it runs behind a normal load balancer)
> → Realistic build scope, from read-only pilot to production
>
> My short version: start with 5–10 task-shaped tools, read-only, behind OAuth. Add write actions once the logs tell you what agents actually do.
>
> Link in the first comment.
>
> #MCP #SaaS #AIagents

**X / Twitter:** Should your SaaS ship an MCP server? A CTO's guide: when it's worth it, MCP vs API, OAuth and tenant security, and build scope, updated for the 2026-07-28 spec. https://ashishmakwana.com/blog/mcp-server-for-saas/

## After publishing

1. Bing Webmaster → IndexNow / URL Submission. Google Search Console → URL Inspection → Request indexing.
2. After 3–4 weeks, check Search Console queries for this URL. For any query with impressions but a position worse than 10, add an H3 or FAQ answer, then update `dateModified` and add a "What changed" line.
3. Re-check MCP facts when a new spec version ships.
