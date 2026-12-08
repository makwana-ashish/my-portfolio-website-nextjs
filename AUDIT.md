# SEO, performance, analytics and quality audit

Date: 8 December 2026. Phase 1 only. Production implementation and copy unchanged; no branch, fix commits, push, indexing request or deployment performed.

## Executive assessment

No confirmed P0 indexability blocker. All 24 canonical sitemap pages have self-referencing canonical URLs, indexable robots, one H1, social metadata, parseable JSON-LD and incoming internal links from at least two other pages. All 24 deployed URLs returned direct HTTP 200 with HTML content. The site's reported Search Console exclusion status is user-supplied context, not independently verified in an authenticated Search Console session. No code audit can establish the reason Google has chosen not to index a URL.

Important: 300/400 words and 30–60/120–160 title/description characters are editorial heuristics, not Google indexing requirements. Do not add filler or fail CI simply for those lengths. No universal SEO/AEO/GEO compliance score or indexing guarantee exists.

## Findings and proposed fixes

| Severity | Evidence / file:line | Finding | Proposed change after approval |
|---|---|---|---|
| P1 accessibility | app/page.tsx:19; audit-results/lighthouse-home.json → label-content-name-mismatch | Four project-art links replace their visible labels with short aria-labels. Lighthouse flags the mismatch even though the weighted accessibility score is 100. | Let visible project text supply the accessible name, hide decorative marks/arrows from accessibility, or use aria-labelledby targeting the visible title. Re-run axe and voice-label checks. |
| P1 quality gap | lib/pages.ts:80–86; generated project pages | Four pages offer product descriptions and illustrative planning advice, but little specific delivery evidence. 210–262 main words in this parser. | Request exact personal role, constraints, one actual decision and publishable outcome for each. Keep team attribution. Do not invent metrics or convert WebPage to Article solely for SEO. |
| P2 performance | app/layout.tsx:23; components/analytics.tsx; audit-results/metadata.json | Sum of initial script src gzip sizes reaches about 188 KB, above the supplied 120 KB goal; lab unused-JS estimates are about 159–160 KiB uncompressed. | Profile route hydration and client boundaries, then set an achievable measured budget. Keep consent and avoid blind lazy loading of LCP content. This is not itself an indexing error. |
| P2 sitemap | app/sitemap.ts:9–12 | 18 of 24 URLs omit lastmod; homepage date is hardcoded. Existing dates are not regenerated for every build. | Add explicit meaningful content dates. Missing lastmod is valid XML; do not fabricate dates from unrelated file commits or rebuild times. Git fallback needs awareness that many pages share lib/pages.ts. |
| P2 navigation/schema | app/blog/page.tsx:14–17 | Blog index lacks visible breadcrumbs and BreadcrumbList; other inner content/article pages have them. | Add Home / Blog with matching schema while preserving current URL. |
| P2 metadata | lib/pages.ts; lib/seo.ts; app/blog/[slug]/page.tsx:16 | Several complete titles exceed 60 characters, including author suffix; some descriptions fall slightly outside requested ranges. No canonical-page title or description duplicates. | Edit only demonstrably verbose titles/descriptions, preserving intent and first-person visible copy. Use rendered width/judgment rather than rigid character limits. See full table/data. |
| P2 feed enhancement | scripts/generate-assets.mjs:63 | RSS includes title/link/guid/description/category/pubDate, but not full article content, author or modified date. | Add safely escaped content:encoded and a supported author representation; keep stable GUIDs and handle Markdown/internal links. Full content is an RSS product choice, not an indexing prerequisite. |
| P2 entity consistency | app/page.tsx:9–13; app/[...path]/page.tsx:27–32; app/blog/[slug]/page.tsx:25 | Person/WebSite IDs are stable; Organization uses the company-domain ID. Inner Person nodes omit worksFor; blog author nodes are smaller. | Reuse shared entity builders to prevent drift. Keep the existing organization ID or migrate deliberately; do not add unconfirmed X/Crunchbase/social identities. |
| P2 privacy robustness | lib/analytics-runtime.ts:25–35 | UTM allowlist filters key names, length and character shape. That is not proof that all possible values contain no personal information (a name can match the pattern). | Describe it accurately, document campaign-label rules and minimize fields. Add rejection cases if real labels require them; never promise comprehensive PII detection. |
| P2 content clarity | app/page.tsx:17 | Homepage H1 combines identity with a tagline. Valid single H1; not a technical failure, but search intent is less explicit. | Consider a precise SaaS/AI descriptor in supporting visible copy, without forcing a redesign or keyword stuffing. |
| P2 navigation | app/not-found.tsx:17 | 404 is noindex and offers Home only. | Optionally add Work and Blog recovery links; keep real 404 status and avoid inherited homepage canonical. |

## Verified baseline and prompt corrections

- Static export build, existing export checks, all 11 analytics tests and all 26 declared color contrast pairs pass. Color-pair checks are not a complete accessibility audit.
- 24 canonical URLs in sitemap; no feed/text files in sitemap; all locally exported and live direct200. No canonical-page orphans. No images missing alt attributes or dimensions. Empty alt is intentional for decorative avatars.
- Distinguish 24 canonical pages from 28 HTML files: 404 helpers and the Google verification file are not content pages and must be exempt from SEO length/word-count gates.
- No duplicate canonical-page titles/descriptions; no http or github.io navigation destinations in the canonical page link scan. External HTTP links would not automatically be a canonical problem.
- HTTP apex → HTTPS apex; HTTPS www → apex; github.io → apex, all observed 301. Live missing route returns404. CNAME and Google verification are present.
- JSON-LD is parseable; BlogPosting dates/headline/author/image and breadcrumb nodes pass existing assertions. Homepage FAQ schema matches visible expandable FAQ. This is not a complete schema.org or Google Rich Results Test validation.
- FAQ rich-result visibility is generally restricted to authoritative government/health sites. Keeping accurate FAQ markup is reasonable; do not promise a rich result.
- Person/Organization and captions must reflect actual relationships. No benefit is established from adding arbitrary sameAs profiles or requiring a local #organization ID.
- Site uses system fonts, so there is no external webfont request to optimize. Adding next/font now introduces a new font payload and changes design; not a default improvement.
- Sharp already generates AVIF/WebP responsive portraits and small avatars. Article hero is about14KB; social PNGs are not page hero requests. Avoid generating1920px variants for every small avatar.
- Per-route branded static social images already exist. opengraph-image.tsx is not required and would replace a working static asset workflow.
- GTM is intentionally loaded only after analytics acceptance. Do not replace this with unconditional afterInteractive or a noscript tracking iframe. Those can bypass consent.
- Current consent defaults denied worldwide, not region-aware; advertising remains denied after analytics acceptance. This is a deliberate conservative baseline, not a defect. Language/timezone is not a reliable location or legal classification signal. No region heuristic or granted-by-default change proposed.
- No contact form exists. Do not emit generate_lead on an email click and call it a successful enquiry. Existing contact clicks, downloads, outbound clicks and scroll are available; additional CTA/post-engagement events are optional product decisions.
- Clarity is not installed; do not add it to privacy text unless actually implemented and approved.
- IndexNow already has a key, deployment matching checks and a local changed-content submission cache. Do not rotate its key or blindly submit every URL on every deploy. CI automation requires a separate deployment design decision.
- No source .github workflow currently defines this source-to-public deployment; do not assume the pasted GitHub Actions architecture is accurate. Source main and public master are separate repositories.

## Analytics payload inventory

lib/analytics-runtime.ts:59 consent commands use gtag's arguments object. Defaults and updates deny ad_storage/ad_user_data/ad_personalization. analytics_storage changes only with acceptance.

- :81 pre-GTM context: sanitized page_location (initial approved campaign labels), page_title, origin-only page_referrer.
- :82 bootstrap: gtm.start timestamp, event=gtm.js.
- :99 portfolio_page_view: page_path, sanitized location/title, origin-only initial referrer or previous internal path. Duplicate paths suppressed.
- :105 event helper: current page path/title/location, empty referrer and event-specific fields.
- :112–116 portfolio_contact_click: contact_method=email/phone/linkedin; no raw recipient or external profile path.
- :120 portfolio_file_download: file name/extension and allowlisted internal download URL.
- :122 portfolio_outbound_click: destination hostname only.
- :128 portfolio_scroll: percent_scrolled=90, once per page view.

Campaign labels are memory-only until accepted, sent with the first measured page view, and cleared on decline. Full navigation/reload before acceptance can lose a campaign unless the URL retains it. Browser storage errors fail closed or allow an explicit session-only choice. Localhost lab runs do not load GTM; live container state, GA4 receipt and reports are not revalidated here.

## Performance and accessibility measurements

Lighthouse13.7.0, default mobile emulation, local Python static server, fresh headless Chrome, optional analytics unaccepted. Scores below are lab observations, not production Core Web Vitals. INP requires interactions/field data and was not measured. TBT is not INP.

| Page | Performance | Accessibility | SEO | LCP ms | CLS | TBT ms |
|---|---:|---:|---:|---:|---:|---:|
| Home initial | 72 | 100 | 100 | 1203 | 0.000 | 1800 |
| Home isolated repeat | 100 | 100 | 100 | 1203 | 0.000 | 19 |
| Ergo article | 99 | 100 | 100 | 1654 | 0.000 | 74 |
| Negotio AI | 100 | 100 | 100 | 1054 | 0.000 | 50 |

The initial homepage run overlapped other lab work and had high TBT; isolated repeat was19ms. This suggests contention, not a confirmed production regression. Keep both raw reports. Repeat sequentially on a controlled runner before setting hard budgets. Local server cache warnings cannot establish GitHub Pages production cache behavior. INP, live post-consent performance, field LCP/CLS, and full hover/focus/zoom visual coverage remain unmeasured.

Standalone axe CLI attempted on all three URLs but failed before scanning: bundled ChromeDriver154 does not support installed Chrome158. No standalone axe pass claimed. Lighthouse embeds axe-based accessibility checks and reported the project-link accessible-name advisory. Obtain a compatible driver/test browser for a repeatable standalone run; do not change or downgrade the user's browser. Manual focus, screen-reader, 200% zoom and forced-colors checks remain outstanding.

## Content follow-ups (no copy changed)

Priority: project evidence first; do not pad navigation pages to400words.

- Homepage/About: confirm that each positioning statement accurately reflects Ashish's role; add a concise specific example if publishable, not another generic biography. No fixed word target.
- Four project pages: role, challenge, constraints, one actual decision, team boundary, permission to show screenshots/product links and an actual outcome if available. Aim for enough substance to answer those questions; roughly500–900words only when supported, never a required quota.
- Expertise pages: show a relevant real example or link to verified work; clearly retain hypothetical labels on illustrative scenarios. No invented deliverables.
- Blog index (135 main words) and Work index (64): valid browse pages for2articles/4projects. Short count is not inherently a defect. Improve item summaries where helpful, not with SEO padding.
- Contact, resources and guides index: prioritize task completion and navigability rather than length.
- Existing articles/guides: maintain primary citations, limitations and meaningful update dates; no plagiarism or accuracy guarantee inferred from automated checks.

No TODO(content) JSX comments inserted in Phase1: that would be a source modification. Add precise comments at approved content gaps during Phase2 and maintain CONTENT_TODO.md then.

## Proposed Phase2 order (requires approval)

1. Accessibility names and blog breadcrumbs, preserving URLs and visual style.
2. Consolidated entity helpers and reliable content dates; verify rendered output.
3. Metadata edits only where warranted, optional RSS full-content enhancement.
4. Client-JS profiling with repeatable budgets; no speculative font/consent/image rewrite.
5. Content TODO tracking with no invented text; narrowly scoped CI if desired.

Use requested branch seo-hardening and small area commits, each building green. Do not manufacture eight commits for areas that need no change. No deployment/IndexNow notifications until a release is authorized and matches live content.

## Reproduction and evidence

```sh
npm run build
python3 scripts/audit/export_audit.py
python3 scripts/audit/live_status.py
npm run check:export
npm run test:analytics
npm run check:theme
# Serve out on localhost4173 separately, then:
sh scripts/audit/run-labs.sh
```

metadata.json contains the full per-page title/description strings and lengths, canonical/robots, OG/Twitter, H1 text/H2 count, text counts, inbound/outbound counts, image issues, JSON-LD and script-size estimates. sitemap.json records dates and local canonical agreement; live-status.json records observed HTTP outcomes. All lab reports retain audit details including unused JS, render-blocking requests and accessibility checks.

Primary references: [Google crawling/indexing FAQ](https://developers.google.com/search/help/crawling-index-faq), [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview), [FAQ rich-result limitations](https://developers.google.com/search/blog/2023/08/howto-faq-changes). No Search Console authenticated status, indexing diagnosis, Bing account state or ranking guarantee claimed.

## Per-page metadata and linking summary

| URL | Title chars | Description chars | H1 | H2 | Main words* | Incoming pages | JS gzip bytes† |
|---|---:|---:|---:|---:|---:|---:|---:|
| /404/ | 31 | 108 | 1 | 0 | 18 | 0 | 181602 |
| /404.html | 31 | 108 | 1 | 0 | 18 | 0 | 181602 |
| /_not-found/ | 31 | 108 | 1 | 0 | 18 | 0 | 181602 |
| /about/ | 37 | 136 | 1 | 11 | 486 | 23 | 188084 |
| /blog/amazon-ergo-bedrock-saas-evaluation/ | 70 | 149 | 1 | 13 | 2228 | 6 | 187976 |
| /blog/ | 60 | 146 | 1 | 3 | 135 | 23 | 181602 |
| /blog/white-label-mental-health-platform/ | 74 | 157 | 1 | 13 | 1850 | 4 | 187976 |
| /case-studies/breathstate/ | 70 | 151 | 1 | 8 | 239 | 2 | 188084 |
| /case-studies/ | 72 | 162 | 1 | 4 | 64 | 23 | 188084 |
| /case-studies/negotio-ai/ | 64 | 138 | 1 | 9 | 262 | 3 | 188084 |
| /case-studies/pixies-garden/ | 62 | 117 | 1 | 8 | 210 | 2 | 188084 |
| /case-studies/playpal/ | 68 | 118 | 1 | 8 | 228 | 3 | 188084 |
| /contact/ | 42 | 151 | 1 | 7 | 282 | 23 | 188084 |
| /expertise/ai-integration/ | 60 | 153 | 1 | 9 | 421 | 4 | 188084 |
| /expertise/cloud-infrastructure/ | 59 | 150 | 1 | 9 | 395 | 3 | 188084 |
| /expertise/engineering-leadership/ | 76 | 154 | 1 | 9 | 431 | 3 | 188084 |
| /expertise/ | 69 | 164 | 1 | 5 | 118 | 23 | 188084 |
| /expertise/saas-architecture/ | 76 | 162 | 1 | 9 | 418 | 6 | 188084 |
| /google48e060313dd5470e.html | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| /guides/ | 74 | 152 | 1 | 3 | 170 | 23 | 188084 |
| /guides/saas-architecture-planning/ | 75 | 156 | 1 | 16 | 1982 | 12 | 188084 |
| /guides/static-publishing/ | 76 | 156 | 1 | 15 | 2029 | 3 | 188084 |
| / | 52 | 125 | 1 | 7 | 808 | 26 | 182366 |
| /privacy/ | 48 | 131 | 1 | 6 | 437 | 23 | 188084 |
| /resources/architecture-decision-template/ | 54 | 148 | 1 | 8 | 351 | 7 | 188084 |
| /resources/ | 60 | 145 | 1 | 3 | 123 | 23 | 188084 |
| /resources/weekly-publishing-checklist/ | 59 | 142 | 1 | 5 | 285 | 2 | 188084 |
| /work-with-me/ | 43 | 147 | 1 | 7 | 486 | 23 | 188084 |

*HTML text counts, not browser-visible counts: includes collapsed details; excludes scripts, styles and outer navigation. †Sum of separately gzip-compressed script src files, not measured network transfer or unused JS.
