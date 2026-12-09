# MCP publication review — December 9, 2026

The publication candidate lives in `content/mcp-server-for-saas.json`. Sidecar Markdown, SEO and schema files are generated from it with `scripts/sync-article-metadata.mjs`, so there is one content source. The original draft/handoff versions are preserved in Git history.

## Feedback resolved

1. **Publication state:** draft=false; visible publication date December 9, 2026; no draft category label, review-copy byline or noindex. This is local release preparation, not a live deployment.
2. **SDK example:** a fresh McpServer is constructed and tools registered inside createMcpHandler's per-request factory. The tool reads ctx.http.authInfo; application services resolve membership and enforce resource permissions. Verified authentication and host/origin protection remain before the handler, as required by the SDK's HTTP guide.
3. **Metadata parity:** both JSON files and both Markdown copies are synchronized. Visible FAQs exactly match the FAQPage node. BlogPosting timeRequired and the page both say 12 minutes. One JSON-LD graph reuses the existing entity IDs.
4. **Planning estimates:** the owner explicitly chose planning estimates. No anonymous client story, measured result, team history or scoped-project average is invented. One assumption paragraph qualifies the estimates. One full-time engineer at 40 hours/week gives 80–160 hours over 2–4 weeks, 160–320 hours over 4–8 weeks, or 320–480 hours over 8–12 weeks. The final table uses your own hourly rate rather than an assumed $75/hour rate or fixed dollar totals. QA, security, hosting and maintenance are separate. Each row is the total for that scope; do not add rows together.
5. **Opening:** restored the owner-requested sales-call opening. Removed the repeated public disclaimers about unmeasured implementations and untested code.
6. **Definition:** short answer-first definition, followed by the compatibility caveat.
7. **Verdict:** 3+ yes answers suggests a read-only pilot, 1–2 suggests customer conversations, 0 suggests waiting. Permissions remain a required gate.
8. **Security:** shorter bullets retain audience checks, tenant/project authorization, scope challenges, controlled writes and safe logging. Tenant identity can come from verified claims or a trusted lookup; unchecked tool input is never authorization.
9. **Repetition:** removed the duplicate caller sentence and excess FAQ wording; application state comes before the section's closing takeaway.
10. **Reading time:** shortened from 16 to 12 minutes using the existing readingMinutes calculation, including code and FAQ text. The number is calculated, not overridden.
11. **Diagram:** a vertical 640×1120 SVG with 28px body labels and 32px headings replaces the wide miniature. At 375px viewport its body labels render at about 14.7px; the original wide diagram rendered below 6px. Native dimensions prevent layout shift. Full-size link remains available.
12. **Contents:** the four keyword-rich headings retain their full questions/descriptions, while the sidebar keeps short labels. Before you build is consistent in both places.
13. **Rendered head:** 53-character title; production-domain canonical; real 1200×630 PNG OG image under 150 KB; one JSON-LD block; index, follow. Dedicated export assertions cover these fields.

## Primary SDK sources checked

- [Serve over HTTP](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/http.md): per-request factory, request context and authentication pass-through.
- [Require authorization](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/authorization.md): middleware ordering, verified authInfo, scope challenges and token audience checks.
- The article retains references to the versioned MCP specification, transport, server-concept and security documentation. It uses MCP 2026-07-28 as its stated baseline.

The snippet's TypeScript syntax was checked. It is a focused application-boundary example; a complete identity-provider integration, actual membership service, SDK typecheck against installed packages and real-client integration test are not claimed. The page keeps the explanation to two sentences rather than a repeated disclaimer.

## Validation

Production build, TypeScript, export tests, shared-entity checks, approved existing titles, new metadata/schema parity checks and discovery checks pass. The export contains 25 canonical pages and three articles. The Bedrock article links to the MCP guide in its permissions section and related resources, with its update date recorded.

Chrome at 375px and 1280px: 200 response, one JSON-LD block, exact 53-character title, index/follow, six FAQs, no broken contents anchors, no draft markers, loaded diagram and no horizontal document overflow. Comparison tables scroll within their containers.

Local mobile Lighthouse: performance 100, accessibility 100, SEO 100. Raw lab report: `/tmp/mcp-ready-lighthouse.json`; these are not field Core Web Vitals or an external Rich Results Test. No Google rich-result eligibility or AI citation is promised.

## Release status

The Next.js publication candidate and its generated metadata/social card are ready for review. Blog index, homepage discovery, RSS, sitemap, plain text and crawler summaries include it. The public GitHub Pages checkout has not been refreshed and no push/deployment/IndexNow submission has been performed.

## Final editorial follow-up

Restored the full MCP vs API question, SaaS checklist heading, architecture comparison heading and build heading. Removed the repeated checklist gate and architecture sentence; the definition now ends with the requested product-surface takeaway. Added the explicit @modelcontextprotocol/server 2.1-or-later prerequisite, verified against the official package changelog (2.1.0 introduced scopeChallenge). The timeline FAQ starts with the 2–4-week pilot allowance and gives 8–12 weeks for a production rollout, explicitly under planning assumptions.

No historical delivery ranges or personal MCP implementation example were supplied. The numbers remain planning assumptions; the invented hourly rate was removed. The optional first-hand example has not been added. The BlogPosting wordCount and timeRequired, all six FAQ answers, description, canonical/OG origin and December 9 modification date are checked against the rendered export.
