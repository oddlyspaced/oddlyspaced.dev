# Blog post design: Pareto's principle in the world of engineering with AI

Date: 2026-12-22
Size: small change (one new post, no code changes)

## Intent

An opinion piece. AI has removed most of the cost of building. Engineers can now
solve problems they skipped before because of time or effort, and can one-shot a
finished-looking product. That is exciting, but not every problem is worth
solving in v0. The author's rule is the 80/20 rule: start with the least effort
in code, logic and systems that proves the hypothesis and sets up a base.

## Central point

If AI makes the last 20% cheap to write, why not build it? Because the cost is
not writing the code. The cost is owning it:

- A minimal base is easy to review and iterate on. It gives a solid base that
  you know and understand.
- A system built all at once is hard to review, often not readable, and you end
  up not knowing what is going on.
- Every extra fallback path must be maintained and tested.
- You do not know which edge cases are real until users hit them.

## Structure (chosen: story first)

1. **Opening story: delivery instructions.** Four codebases: consumer app,
   consumer backend, rider app, rider backend. AI could build polished UIs and
   wire everything in one shot. Instead the author asked: what is the least
   change to save a customer's preference and see it on the rider app? They
   proved that base flow first (local, simple orchestration APIs), then built
   the UI in both apps and tested the use cases.
2. **The shift.** AI removed the bar for building. Anyone can build anything.
   The hard part is now deciding what to build.
3. **The 80/20 rule.** 20% effort for 80% outcome. The numbers are not
   measurable; the working question is "what is the least effort that proves my
   hypothesis and sets up a base?"
4. **Central point** (above): understanding and review, not typing, is the cost.
5. **Second example: DigiLocker rider onboarding.** Replaced OCR onboarding
   (scan physical Aadhaar and PAN). Everyone needed new KYC; payouts and shift
   management were affected. Many riders may not have DigiLocker linked. Option
   not taken: multi-tier fallbacks, error back-off counters, a handler per
   failure case. Option taken: if anything breaks, alert the team and show the
   old OCR flow. Ops-heavy business, so riders reach out and the team solves
   their case. The system stays simple, and real cases show up before anyone
   builds for them.
6. **Close.** The excitement is real; spend it after the base is proven.

## Voice and format

- First person, plain and direct, same voice as the first post.
- About 1,000–1,300 words.
- File: `src/content/blog/paretos-principle-engineering-with-ai.mdx`,
  `draft: true` until the author approves publishing.
- Tags: `opinion`, `ai`, `engineering`, `mvp`.

## Constraints

- Public post: describe systems in general terms. No repo names, ticket IDs,
  storage buckets, internal service names, or private data.
- Do not invent numbers, dates or outcomes that the author did not give.

## Non-goals

- No charts or custom components.
- No claims about AI tools or models by name unless the author adds them.

## Left to the writer

Exact wording, headings, the description line, and the order of sentences
inside each section.
