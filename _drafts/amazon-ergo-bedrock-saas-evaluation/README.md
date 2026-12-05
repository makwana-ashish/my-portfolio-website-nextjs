> Integrated into the local production export on December 5, 2026. The draft files below are the preserved editorial snapshot; edit `content/amazon-ergo-bedrock-saas-evaluation.json` for the release version. Public deployment has not been performed.

# Amazon Ergo article — unpublished review bundle

Read `article.md`, or open the local review at http://127.0.0.1:4180/ while its server is running. The article JSON follows the existing `Post` format. This folder is outside public assets and the published post registry.

The review uses the current article typography, layout and color tokens. It is a standalone reading preview, with no analytics or publication schema injected. The production reading-progress and active-section behavior comes from the shared article component when published; the review does not duplicate that JavaScript.

Regenerate and validate from the Next.js project folder:

```sh
node scripts/review-draft.mjs amazon-ergo-bedrock-saas-evaluation
node scripts/check-draft.mjs amazon-ergo-bedrock-saas-evaluation
python3 -m http.server 4180 --bind 127.0.0.1 --directory _drafts/amazon-ergo-bedrock-saas-evaluation
```

Files:

- `article.json`: editable structured draft; `draft` stays true.
- `article.md`: generated readable article and references.
- `publication-metadata.json`: proposed canonical, title, description, social metadata and BlogPosting fields. Actual release dates are intentionally pending.
- `publication-review.json`: search intent, natural keyword focus and release checklist.
- `source-review.md`: fact-checking scope, caveats and checked arithmetic.
- `assets/`: original image masters, optimized hero/social files, 1200×630 social preview and exact generation prompts.

Before publishing, refresh launch-sensitive facts and set actual publication dates. Follow `publication-review.json` to integrate with the existing blog generator. The shared pipeline then creates the public article, RSS entry, sitemap entry, social card and plain-text/LLM exports. No public release folder has been changed for this draft.
