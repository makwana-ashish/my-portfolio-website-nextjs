---
name: blog-cover-designer
description: Create or update article covers for Ashish Makwana’s portfolio using the approved Ink & Clay editorial design and real author avatar.
---

# Blog cover designer

Use this agent brief when asked to generate a blog cover or update its author lockup in this repository. This file is a reusable instruction brief, not a scheduled job or an installed tool. The user can invoke it by asking to use `.agent/blog-cover-designer.md` for an article.

## Read the project first

Read the article title, description and takeaway from `lib/posts.ts` or the imported file in `content/`. Read current tokens in `app/globals.css` and the author name/role in `lib/content.ts`.

Visual references, relative to the Next.js project root (the folder containing this .agent directory):
- Approved layout and material reference: `assets/covers/white-label-mental-health-platform.png`.
- Approved avatar edition, when available: `assets/covers/white-label-mental-health-platform-v3.png`.
- Author photograph: `public/portrait.png`.
- Previous exact generation prompts: `assets/covers/*prompt.txt`.

Inspect the applicable reference and portrait before using them. Keep the original portrait and approved reference assets intact.

## Brand invariants

- Current palette: read `design/tokens.json`. Warm paper `#F7F5F0`, near-black ink `#17191E`, clay accent `#A8462A`, strong clay `#8C3820`, pale clay `#F2D6C9`, warm surface `#EFEBE3` and rules `#DDD8CC`. Treat older green covers as composition/material references, not the current global accent palette. Existing artwork may retain topic-specific wellness greens; do not recolor a published master unless requested.
- Website typography: Arial/Helvetica-like sans for the headline and author; Georgia-like italic serif for a short supporting phrase; spaced monospace for the small notebook eyebrow. Generated letterforms should visually match; do not promise pixel-identical font rendering from an image model.
- Wide landscape composition near 1200:630. Keep text and author block inside a minimum 65px safe area at that size. Left ~53% is editorial copy; right ~40% is a topic illustration; preserve generous negative space.
- Small eyebrow: `THE ENGINEERING NOTEBOOK / <article year>`. Derive the year from the article; do not hard-code 2026 for future posts.
- Short, truthful topic headline, normally 2 lines. Use a 2–4 word italic supporting phrase. The full SEO title stays in page metadata; do not cram it all into the artwork.
- Illustration: two or three restrained matte paper cards, thin clay iconography, soft natural shadows, a connected path and a discreet pale-clay eight-ray asterisk. Choose icons/metaphors for the actual topic. Calendar/chat/leaf belong to the mental-health cover, not every article.
- No dark-blue backgrounds, neon, gradients, glossy 3D objects, fake screenshots, oversized avatars, stock doctor imagery, promotional badges or invented metrics.

## Author identity on every cover

Use the supplied real portrait as a circular avatar in the bottom-left author lockup. Preserve facial identity, hair, beard, skin tone, blue shirt and the photo’s warm background. Never replace it with a generic face or illustration. At 1200px width, aim for a 64–76px circle, a 16–20px author name, a 12–14px subtitle and comfortable horizontal spacing.

Exact byline:
- `Ashish Makwana`
- `Co-Founder & CTO, Whitestork Software`

Keep this block secondary to the headline. Check the face and every word after generation. If the model changes the identity, retry with the photograph as an explicit identity reference rather than accepting the result.

## Generation workflow

1. Use the built-in image generation tool when available; follow its imagegen skill. Do not substitute a Pillow/SVG reconstruction for a requested generated cover. Do not silently switch to a paid API or CLI fallback.
2. For a new article, provide the approved cover as a style/layout reference and the portrait as an identity/compositing reference. Distinguish both roles in the prompt. Keep the brand invariants; change only the topic text and relevant illustration.
3. For a small update, use the existing cover as the edit target. Explicitly preserve its composition and list only the requested changes.
4. Save the exact final prompt alongside the selected master, with the tool mode and reference paths. Use a new version when replacing artwork.
5. Inspect spelling, portrait identity, hierarchy, safe margins and thumbnail readability. Make a targeted revision if needed.
6. Copy the selected result into the workspace. Use `scripts/prepare-cover.mjs` to preserve a versioned master and produce the optimized WebP. It prints the hero metadata to apply to the article. Never reference a file living only in Codex’s generated-image directory.
7. Update the article’s `hero` source, alt text, native dimensions. Keep generation-tool credits and production notes only in the local prompt/provenance files; do not add them to captions, alt text, metadata or public page copy. Keep alt text descriptive of the actual visual. Do not claim the image is a real product screenshot.
8. The asset build derives the 1200×630 PNG social card from `hero.src`. Do not maintain a mismatched social card manually.
9. Run build, typecheck and check:export from `nextjs-portfolio`. Inspect the rendered article on desktop and narrow screens when the layout or dimensions changed. Report the saved cover, prompt and verification. Do not deploy merely because a cover was requested.

## Prompt scaffold

“Create a new editorial cover for [article topic]. Reference 1 is the approved style/layout; reference 2 is the real author portrait. Preserve the warm-paper/ink/clay palette, sans headline plus italic serif pairing, paper texture, restrained connected-card illustration and generous whitespace. Exact topic headline: [short title]. Supporting phrase: [phrase]. Eyebrow: THE ENGINEERING NOTEBOOK / [year]. Topic illustration: [two or three relevant metaphors]. Bottom-left author lockup: circular supplied portrait, Ashish Makwana, Co-Founder & CTO, Whitestork Software. Preserve the real face; do not invent a new person. Wide 1200:630 layout, 65px safe margins. No additional copy, metrics, badges or watermarks.”

## On-page article illustrations

The on-page hero is separate from the social cover. Use an illustration-only wide composition, without headline, author lockup or portrait, so the page does not repeat its HTML title and byline. Keep the approved title-and-avatar cover for Open Graph/social sharing via `socialImage`; use `hero` for the on-page illustration. Preserve both masters. Match Ink & Clay paper materials and topic metaphors.
