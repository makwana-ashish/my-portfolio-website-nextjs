# Editorial and technical review — December 9, 2026

The supplied original files are preserved. `article.json` and generated `article.md` are the corrected review version. This is an architectural guide, not a claimed client case study or independently benchmarked implementation.

## Changes made

- Removed the unconfirmed first-hand MCP-build sentence and “mistake I see most” claim. Replaced the latter with a failure mode readers can test.
- Removed proposed week ranges and staffing numbers. Replaced them with scope categories and the factors needed for a real estimate.
- Removed the future December 10 publication timestamp. The preview shows Drafted December 9; actual publication remains unset.
- Clarified that authorization is optional in the protocol, while a SaaS server exposing private data should protect its HTTP boundary. Normative OAuth requirements are scoped to implementations following the authorization specification.
- Replaced “tenant from token only” with tenant membership established from validated authorization context or server-side lookup, plus project-level checks. Tool-selected identifiers must be authorized; they are not proof of access.
- Corrected the sample's missing identity propagation: current-request identity now reaches both the project authorization check and tenant-scoped service call. Return fields are explicit. Helpers are fictional and must be implemented/tested. The snippet is illustrative, not a runnable OAuth service or an integration-tested SDK example.
- Clarified token audience checks, downstream credentials, insufficient_scope challenges, logging redaction and server-enforced policies for consequential writes.
- Replaced universal client compatibility claims with explicit transport/auth/feature compatibility checks.
- Labeled the yes/no checklist as a prioritization heuristic, not an empirical score or release gate. Avoided asserting that fewer tools guarantee fewer errors.
- Explained that a stateless protocol does not remove application state, membership checks, jobs or duplicate-write protection.
- Normalized raw HTML callouts to readable Markdown blocks, extracted six FAQs and eight references, removed duplicated author/CTA blocks, and reused the portfolio's identity in proposed metadata.
- Preserved the supplied SVG; created a separate Ink & Clay version for the reading preview. A final generated editorial cover is still pending.

## Primary sources checked

- [July 28 release](https://blog.modelcontextprotocol.io/posts/2026-07-28/): stateless core, SDK support, deprecation policy. The claim applies to this revision; older-client compatibility still matters.
- [Authorization specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization): optional protocol authorization, protected resource role, discovery, audience checks and scope challenges.
- [Transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports): stdio and Streamable HTTP bindings, body metadata and backward compatibility.
- [Server concepts](https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts): tools, resources and prompts.
- [Security guide](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices): token passthrough, confused deputy and authorization threats.
- [Official TypeScript SDK README](https://github.com/modelcontextprotocol/typescript-sdk): v2 server package and Standard Schema/Zod v4 support. Full application helpers were not executed or tested.
- [Anthropic release article](https://claude.com/resources/articles/bringing-mcp-2026-07-28-to-claude): the historical 400M monthly SDK downloads claim, attributed to the publisher and July 2026. It is not evidence of customer demand for a particular SaaS.
- [RFC 9728](https://datatracker.ietf.org/doc/html/rfc9728): retained as the protected resource metadata reference.

## Review and publication decisions

1. Review the article's positioning and recommendations. No personal result or effort estimate is required to publish an honestly framed architecture guide. If adding experience, confirm exact scope and permitted claims first.
2. Create and review the final branded social cover and illustration-only hero using `.agent/blog-cover-designer.md`; keep supplied draft preview PNG out of public assets.
3. Choose the actual publication date, refresh version-sensitive facts and verify the chosen SDK example against the pinned SDK before treating it as runnable code. The current example is explicitly illustrative.
4. Publish through the shared Post registry and article template, not the handoff's standalone schema. Reuse Person/Organization/WebSite IDs and visible breadcrumbs. No unconfirmed X handle or redundant HowTo/FAQ graph is imported.
5. Add the planned inbound Bedrock link only when the destination post is published, together with blog index, homepage, RSS, sitemap and crawler text updates. This avoids a live broken link during review.
6. After deployment, validate the real public URL and then request discovery as appropriate. No release sync, push, deployment, account action or IndexNow submission was performed during this review.

## Verification

Production build, TypeScript, export metadata and hardening checks pass; the two published articles remain the only public posts. Dedicated draft validation checks placeholders, IDs, links, images, six FAQs, eight references, shared entity IDs and production isolation. Browser checks at 375px and 1280px found no document overflow, missing images, broken contents anchors or browser errors. Three comparison tables use horizontal scroll containers. The local preview is intentionally noindex; a Google SEO score or external Rich Results Test on this private URL is not represented as a publication validation.

Local Lighthouse mobile run: performance 100 and accessibility 100. The preview logo accessible-name mismatch and empty comparison-table header found in the first run were corrected and passed on the repeat. Raw report: `/tmp/mcp-draft-lighthouse.json`. These are local lab results, not production or field Core Web Vitals. The draft's noindex policy is intentional.

## Next.js integration follow-up

The primary review URL is now http://127.0.0.1:4173/blog/mcp-server-for-saas/, linked from /blog/ in development mode. This uses the actual shared Next.js article route and interactive navigation, not the standalone root preview. The production registry still filters draft=true, and static build checks confirm no draft HTML, RSS, sitemap or crawler-summary entries. The diagram SVG is staged as a public asset for that template; the private article body is excluded from production output. Optional seoTitle is now supported in the Post model, metadata and analytics map.
