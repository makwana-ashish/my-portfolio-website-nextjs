# MCP Server for SaaS — private review

Review in the Next.js app at http://127.0.0.1:4173/blog/mcp-server-for-saas/. The standalone http://127.0.0.1:4180/ copy is optional. This is an unpublished, noindex review copy. It is registered as a draft for local development and excluded from the production blog, homepage, RSS, sitemap and crawler summaries. The original handoff package is preserved unchanged.

The review uses the current Ink & Clay CSS, article layout, author avatar, short answer, contents navigation, sidebar CTA, comparison tables, FAQs and references. The diagram is an editable palette-matched SVG derived from the supplied file, with a full-size link for mobile readers. Final editorial hero/social artwork is intentionally pending; the supplied diagram preview PNG is not treated as a finished social cover.

## Read these files

- `article.json`: editable normalized draft, following the existing Post structure; draft stays true and published is empty. `seoTitle` is proposed metadata for publication.
- `article.md`: generated reading copy and references.
- `source-review.md`: editorial changes, verified sources and remaining decisions.
- `publication-plan.json`: planned integration and approval gates.
- `publication-metadata.json`: generated proposed metadata using the existing entity IDs. Not injected as publication schema into the preview.
- `mcp-server-for-saas.md`, `.seo.json`, `.schema.json`, `CODEX-HANDOFF.md`: preserved original input, containing superseded dates/placeholders. Do not publish those files as-is.

## Regenerate and check

From the Next.js source folder:

```sh
node scripts/review-draft.mjs mcp-server-for-saas
node scripts/check-review-draft.mjs mcp-server-for-saas
python3 -m http.server 4180 --bind 127.0.0.1 --directory _drafts/mcp-server-for-saas
```

Review preparation does not publish the article. Set actual dates only after approval, create the final cover and integrate all public references in one release. Runtime active-section highlighting and reading progress are supplied by the production article component when published; the standalone preview keeps a static contents navigation.

## Primary review: actual Next.js app

Use **http://127.0.0.1:4173/blog/mcp-server-for-saas/**, or open **http://127.0.0.1:4173/blog/** and select the MCP article. Run `npm run dev -- --hostname 127.0.0.1 --port 4173` from the source folder when the server is not running.

The article is now registered with draft=true and is shown only by Next.js development mode. It uses the real shared article component, reading progress, active-section navigation, author card and related posts. A draft-only plain-text link downloads the reading copy locally. Static production builds exclude the article and its discovery entries until publication approval. The architecture SVG is staged in public assets for the real template; the draft article text remains excluded from production HTML and feeds. The old port 4180 standalone renderer is optional, not the primary review link.
