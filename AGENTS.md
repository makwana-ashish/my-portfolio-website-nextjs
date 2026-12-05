# Repository-specific guidance

For blog-cover generation or image updates, read `.agent/blog-cover-designer.md` and follow the approved portfolio brand references. Keep the author portrait, typography and Ink & Clay editorial system consistent across articles. Canonical palette tokens are in design/tokens.json; app/tokens.css is generated from them.

This folder contains the Next.js source. Its static export is `out/`. The parent repository root contains public static files; keep source, agent instructions and backups out of that public artifact. Refresh the parent static files or deploy only when requested. The parent `_backup/2026-12-05-before-nextjs-release/` preserves the old site and local drafts.

Keep image-generation credits and internal production notes in local provenance/prompt files, not in public page captions or metadata. Preserve useful source citations and clearly labeled illustrative examples.

For commits in the personal portfolio repositories, use author and committer name `Ashish Makwana` and email `12994759+makwana-ashish@users.noreply.github.com` (GitHub account `makwana-ashish`). Verify effective Git identity before committing. Do not use the work-account identity for these projects.
