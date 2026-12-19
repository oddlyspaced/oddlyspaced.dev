# oddlyspaced.dev Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static Astro portfolio site that leads with a blog, and publish its source to a public GitHub repo ready for Cloudflare Pages.

**Architecture:** Astro static output. Posts are an Astro content collection in `src/content/blog/`. One shared layout renders every page. Tests run `node:test` against the built `dist/` folder, because the site has no runtime logic.

**Tech Stack:** Astro (latest), `@astrojs/mdx`, `@astrojs/rss`, `@astrojs/sitemap`, `remark-math`, `rehype-katex`, `katex`, Shiki (built in), pnpm, Node 26.

**Spec:** `docs/superpowers/specs/2026-12-19-portfolio-site-design.md`

## Global Constraints

- Site URL: `https://oddlyspaced.dev`.
- Home page text: name "Hardik Srivastava", line "Senior Engineer at Swish", then latest posts.
- Post frontmatter: `title` (string), `description` (string), `date` (date), `tags` (string[], default `[]`), `draft` (boolean, default `false`).
- Drafts never appear in the production build (pages, lists, tags, RSS).
- Light and dark mode via `prefers-color-scheme`; one accent color; no theme template.
- No comments, analytics, newsletter, or project grid.
- No post contains raw Swish complaint data or business figures.
- Repo: public `oddlyspaced/oddlyspaced.dev`, branch `main`.

## Review Focus

1. A post with `draft: true` must not appear anywhere in `dist/` (page, list, tag page, RSS). Test: Task 2.
2. Inline and block math (`$x$`, `$$...$$`) must render as KaTeX HTML, and the KaTeX CSS must load. Test: Task 2.
3. A tag with spaces or capitals (for example `Model Pruning`) must produce a working, lowercase slug URL. Test: Task 3.
4. Posts must sort newest first on `/` and `/blog`. Test: Task 2.
5. The site must build with zero published posts (empty state, no crash). Test: Task 2 (`empty site builds`).

---

### Task 1: Scaffold Astro project and test harness

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `src/pages/index.astro` (temporary), `tests/build.test.mjs`

**Interfaces:**
- Produces: `pnpm build` writes `dist/`; `pnpm test` runs `pnpm build && node --test tests/`. Helper `read(path: string): string` in `tests/build.test.mjs` returns a `dist/` file's text.

- [ ] **Step 1:** Scaffold with `pnpm create astro@latest . -- --template minimal --typescript strict --no-install --no-git`, then `pnpm install`. Add integrations: `pnpm astro add mdx sitemap --yes`, then `pnpm add @astrojs/rss remark-math rehype-katex katex`.
- [ ] **Step 2:** Set `site: 'https://oddlyspaced.dev'` and `markdown: { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }` in `astro.config.mjs` (MDX inherits markdown config).
- [ ] **Step 3: Write the failing test** `home page shows name and role`: `read('index.html')` includes `Hardik Srivastava` and `Senior Engineer at Swish`.
- [ ] **Step 4:** Run `pnpm test`. Expected: FAIL (text not on page).
- [ ] **Step 5:** Put the two lines in `src/pages/index.astro`. Run `pnpm test`. Expected: PASS.
- [ ] **Step 6:** Commit `chore: scaffold Astro site with build tests`.

### Task 2: Blog collection, layout, home and blog pages

**Files:**
- Create: `src/content.config.ts`, `src/lib/posts.ts`, `src/layouts/Base.astro`, `src/components/PostList.astro`, `src/styles/global.css`, `src/pages/blog/index.astro`, `src/pages/blog/[slug].astro`, `tests/fixtures/blog/hello-world.md`, `tests/fixtures/blog/second-post.md`, `tests/fixtures/blog/draft-example.md`, `src/content/blog/.gitkeep`
- Modify: `src/pages/index.astro`, `tests/build.test.mjs`

**Interfaces:**
- Consumes: `read()` from Task 1.
- Produces: collection `blog` with the Global Constraints schema (glob loader, base `tests/fixtures/blog` when `process.env.TEST_FIXTURES === '1'`, else `src/content/blog`; pattern `**/*.{md,mdx}`). The `test` script becomes `TEST_FIXTURES=1 astro build && node --test tests/`, so fixture posts never ship. `getPosts(): Promise<CollectionEntry<'blog'>[]>` in `src/lib/posts.ts` returns non-draft posts in production (all posts in `astro dev`), sorted by `date` descending. `Base.astro` props: `{ title: string; description?: string }`; it loads `katex/dist/katex.min.css` and `global.css`, renders header nav (`oddlyspaced` → `/`, `blog`, `about`). `PostList.astro` props: `{ posts: CollectionEntry<'blog'>[] }`; shows date, linked title, description; renders `No posts yet.` when empty.

- [ ] **Step 1: Write failing tests:**
  - `published post has a page`: `read('blog/hello-world/index.html')` includes the post title and `class="katex"`.
  - `drafts are excluded`: `dist/blog/draft-example/` does not exist; `read('blog/index.html')` and `read('index.html')` do not include the draft title.
  - `posts sort newest first`: in `read('blog/index.html')`, index of the newer fixture title < index of the older one (`second-post.md` has a later date than `hello-world.md`).
  - `pages load KaTeX css`: `read('blog/hello-world/index.html')` matches `/katex.*\.css/`.
  - `empty site builds`: spawn `pnpm astro build --outDir dist-empty` without `TEST_FIXTURES`; exit code 0 and `dist-empty/index.html` includes `No posts yet.`
- [ ] **Step 2:** Run `pnpm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the files above. Fixture `hello-world.md` contains inline `$E = mc^2$` and one `$$` block. `draft-example.md` has `draft: true`. Home page lists the 5 latest posts with a link to `/blog`. Style: system serif body or one self-hosted font, max width ~68ch, one accent CSS variable, dark mode via `prefers-color-scheme`.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: add blog collection, layout, and post pages`.

### Task 3: Tags, RSS, about stub

**Files:**
- Create: `src/lib/slug.ts`, `src/pages/tags/[tag].astro`, `src/pages/rss.xml.ts`, `src/pages/about.astro`
- Modify: `src/pages/blog/[slug].astro` (tag links), `tests/build.test.mjs`, `tests/fixtures/blog/hello-world.md` (add tag `Model Pruning`)

**Interfaces:**
- Consumes: `getPosts()`, `Base.astro`, `PostList.astro` from Task 2.
- Produces: `tagSlug(tag: string): string` (lowercase, non-alphanumerics → `-`, trim `-`).

- [ ] **Step 1: Write failing tests:**
  - `tag pages use slugs`: `read('tags/model-pruning/index.html')` includes the tagged post title.
  - `rss lists published posts only`: `read('rss.xml')` includes the published titles and not the draft title.
  - `about page exists`: `read('about/index.html')` includes `Senior Engineer at Swish`.
  - `sitemap exists`: `dist/sitemap-index.xml` exists.
- [ ] **Step 2:** Run `pnpm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. RSS title `oddlyspaced`, link `https://oddlyspaced.dev`. Add `<link rel="alternate" type="application/rss+xml">` in `Base.astro`.
- [ ] **Step 4:** Run `pnpm test`. Expected: PASS.
- [ ] **Step 5:** Commit `feat: add tags, RSS, and about page`.

### Task 4: README, cleanup, publish to GitHub

**Files:**
- Create: `README.md`
- Modify: `.gitignore` (add `dist-empty/`)

- [ ] **Step 1:** Run `pnpm test` (PASS) and `pnpm build` (PASS; `dist/index.html` includes `No posts yet.`).
- [ ] **Step 2:** Write `README.md`: how to add a post (frontmatter fields), `pnpm dev`, `pnpm test`, Cloudflare Pages settings (build `pnpm build`, output `dist`, env `NODE_VERSION=26`).
- [ ] **Step 3:** Commit `docs: add README`.
- [ ] **Step 4:** `gh repo create oddlyspaced/oddlyspaced.dev --public --source . --push`. Expected: repo URL printed; `gh repo view oddlyspaced/oddlyspaced.dev` shows `main`.
