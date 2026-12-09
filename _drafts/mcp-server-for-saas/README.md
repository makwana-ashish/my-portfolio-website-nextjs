# MCP Server for SaaS — publication candidate

Review: **http://127.0.0.1:4173/blog/mcp-server-for-saas/**. Blog index: **http://127.0.0.1:4173/blog/**.

The local Next.js export now contains all three articles. The MCP article is publication-enabled, dated December 9, 2026, and no longer shows draft markers or noindex. Nothing has been pushed, copied to the GitHub Pages release checkout, deployed or submitted to IndexNow by this change.

## Source of truth

Edit `content/mcp-server-for-saas.json`. The files here are synchronized review copies:

- `article.json`, `article.md`, `mcp-server-for-saas.md`: final article content.
- `mcp-server-for-saas.seo.json`: proposed metadata that matches the rendered page.
- `mcp-server-for-saas.schema.json`: the exact shared graph rendered by `lib/article-schema.ts`.
- `source-review.md`: changes made, planning assumptions and validation.
- `publication-plan.json`: current release state.

Earlier draft text, placeholders and the original sidecars are preserved in Git history. The original supplied diagram remains at this directory's root; the larger vertical version in `assets/` matches the public article asset. The preview PNG supplied in the handoff is not published.

```sh
node scripts/sync-article-metadata.mjs mcp-server-for-saas
npm run build
npm run typecheck
npm run check:export
node scripts/audit/check-hardening.mjs
node scripts/check-mcp-article.mjs
python3 -m http.server 4173 --bind 127.0.0.1 --directory out
```

The former standalone port 4180 draft workflow is superseded for this article. Use the actual blog URL above.
