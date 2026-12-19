# oddlyspaced.dev

Source for [oddlyspaced.dev](https://oddlyspaced.dev): Hardik Srivastava's portfolio and blog. Built with [Astro](https://astro.build).

## Write a post

1. Add a Markdown or MDX file to `src/content/blog/` (subfolders are fine). The path becomes the URL, in lowercase: `pruning-qwen3.md` → `/blog/pruning-qwen3/`, `notes/idea.md` → `/blog/notes/idea/`.
2. Start the file with this frontmatter:

   ```yaml
   ---
   title: Pruning Qwen3 for one domain
   description: One-line summary for lists and RSS.
   date: 2026-12-20
   tags: [pruning, distillation]
   draft: true        # optional; drafts show in `pnpm dev` only
   ---
   ```

3. Write the post. Math uses `$inline$` and `$$block$$` (KaTeX). Code blocks get syntax highlighting.
4. Set `draft: false` (or remove it) and push to `main`. Cloudflare Pages deploys the site.

Do not put raw Swish complaint data, complaint examples, or business figures in a post. Use methods and aggregate model results only.

## Commands

| Command | Action |
| --- | --- |
| `pnpm install` | Install dependencies. |
| `pnpm dev` | Start the dev server at `localhost:4321` (drafts visible). |
| `pnpm build` | Build the production site to `dist/`. |
| `pnpm preview` | Serve `dist/` locally. |
| `pnpm test` | Build with the posts in `tests/fixtures/blog/` and run the checks in `tests/`. This overwrites `dist/`; run `pnpm build` again before `pnpm preview`. |

## Layout

- `src/content/blog/` — posts.
- `src/pages/` — routes: `/`, `/blog/`, `/blog/<slug>/`, `/tags/<tag>/`, `/about/`, `/rss.xml`.
- `src/layouts/Base.astro` — shared page shell.
- `src/styles/global.css` — all styles; colors are CSS variables at the top.
- `tests/` — build checks; fixture posts never ship.

## Deploy (Cloudflare Pages)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repo.
2. Framework preset: Astro. Build command: `pnpm build`. Build output directory: `dist`.
3. Environment variables: `NODE_VERSION` = `22.23.4` or newer (local builds use Node 26), and `PNPM_VERSION` = `11.17.0` (matches `packageManager` in `package.json`). Check the first deploy log for the versions it used.
4. After the first deploy: project → Custom domains → add `oddlyspaced.dev` (and `www.oddlyspaced.dev` if wanted).
