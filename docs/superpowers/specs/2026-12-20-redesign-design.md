# oddlyspaced.dev redesign: design

Date: 2026-12-20. Status: approved (font pair A).

## Intent
Make the site look professional, minimal and clean, in light and dark mode. The current look (cream background, orange accent, serif body, monospace labels, "→" links) reads as a generic template.

## Approaches
- **A. Inter + JetBrains Mono (picked by user).** All-sans. Inter for headings, body and UI. Mono only in code blocks.
- B. Inter + Newsreader. Serif body for long reads. Rejected: closer to the current look.

## Decisions
- Fonts: Inter Variable and JetBrains Mono Variable, self-hosted via @fontsource (no third-party requests).
- Color, light: bg #ffffff, text #18181b, secondary #71717a, rule #e4e4e7, accent #1d4ed8 (links only).
- Color, dark: bg #141416, text #ececef, secondary #8b8b93, rule #2a2a2e, accent #7aa2ff.
- Chart series colors: unchanged (validated palette).
- Theme: follows system by default; a header toggle overrides it and is stored in localStorage. No flash on load.
- Type: large, tight titles (the one bold element). Body 17px / 1.7, max ~68ch. Tabular numerals in tables and dates.
- Layout: one left-aligned 680px column. No cards, shadows or gradients.
- Home: name, one line "Senior Engineer at Swish. …", then "Writing" list (title left, date right).
- Post: title, then date and reading time in Inter; tags at the end of the post.
- Code blocks: Shiki dual theme (github-light / github-dark) that follows the site theme.
- Remove "→" from link text and all-caps labels.

## Non-goals
Projects page, search, comments, analytics.

## Revision 1 (user: "still looks very AI-esque"; picked direction C)
Direction C, pure typography: no nav bar, no rules or dividers. Hierarchy comes from size, weight and space only.
- Top of every page: the name only, as a small link home. Navigation (Blog, About, RSS, theme) moves to a plain text footer.
- Monochrome: links use the text color with a soft underline. No accent hue. Chart series colors stay.
- Inter with the optical-size axis (opsz). Titles: large, weight 500, not bold-and-tight.
- Home: no hero and no section label. One short paragraph, then posts as title + month and description.
- Post: date and reading time as plain text. Tags at the end as one sentence: "Filed under …".
- Tables: no lines; muted header, spacing, tabular numerals.
- Theme toggle: a text button in the footer ("Dark mode" / "Light mode"), hidden without JavaScript.
