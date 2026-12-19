# oddlyspaced.dev — portfolio site with blog: design

Date: 2026-12-19. Status: approved.

## Intent

A public portfolio site at oddlyspaced.dev that leads with a research blog.
The blog publishes findings from the Res work (activation-guided pruning,
distillation, small "System 1" models) on a regular basis. The site grows into
a full portfolio later.

## Goals

- Publish a new post with low effort: add one Markdown/MDX file and push.
- Render math, code, and tables well.
- Keep the structure open for a projects section and an about page.

## Non-goals (for now)

- Comments, analytics, newsletter.
- Project grid and a detailed about page (stubs only).

## Anti-goals

- A post that contains raw Swish complaint data, complaint examples, or
  business figures (refund rates, policy shifts). Posts show methods and
  aggregate model results only.
- A heavy, template-like theme that is hard to restyle.

## Approaches considered

1. **Astro (picked).** Static site, Markdown/MDX content collections, KaTeX,
   Shiki, RSS. New collections (projects, talks) add without a rewrite.
2. Hugo. Fast single binary, but Go templates make a custom portfolio layout
   and interactive charts harder.
3. Next.js on Vercel. Most flexible, but a full app framework is more than a
   mostly static site needs.

Picked: Astro, because it fits "blog now, portfolio later" and hosts free.

## Decisions

- Stack: Astro, MDX, KaTeX (remark-math + rehype-katex), Shiki, RSS, sitemap.
  (User decision: Astro.)
- Hosting: code in a GitHub repo; Cloudflare Pages builds and deploys to
  oddlyspaced.dev (domain is on Cloudflare). (Claude's call.)
- Pages (Claude's call):
  - `/` — name, "Senior Engineer at Swish", latest posts. (User decision.)
  - `/blog`, `/blog/<slug>`, `/tags/<tag>`.
  - `/about` — stub.
  - `/rss.xml`, sitemap.
- Posts: `src/content/blog/*.md(x)` with frontmatter `title`, `description`,
  `date`, `tags`, `draft`. Drafts do not build in production. (Claude's call.)
- Look: minimal, text-first, light and dark mode, one accent color, no theme
  template. (Claude's call; iterate later.)

## Left to the builder

- Exact typography, colors, and component structure.
- Package manager (pnpm) and Astro integrations versions.
