# Dayfern redesign handoff

**Concept:** The Return Line. The visitor sees a task, the interruption, and the same unfinished step waiting afterward. It is a product demonstration, not a promise that Dayfern outperforms every planner. The site remains a standalone local project; this work does not publish it or modify the desktop app.

## Architecture map

| Boundary | Location | Keep stable |
| --- | --- | --- |
| Page assembly / shell | `app/layout.tsx`, `app/navigation.tsx`, `app/marketing.tsx` | One shared shell. Marketing also renders pricing: scope homepage-specific rules carefully. Preserve join, tour, privacy, deep links, skip target, and mobile menu. |
| Opening and sample narrative | `app/desk.tsx`, `app/launch.tsx`, `app/example.json` | One sample task is the connective tissue. Avoid multiple sources of copy for the same step. |
| Product proof | `app/story.tsx`, `app/interruption.tsx`, `app/features.tsx`, `app/closing.tsx` | Keep the focus example, selected tool, authentic screen detail and user-controlled film. |
| Educational / support pages | `app/features/`, `app/guides/`, `app/method/`, `app/help/` | Retain normal route links, feature/guide slugs, working worksheet and method inputs, help search. |
| Styling | `app/redesign/`; legacy styles imported by layout | Shared material tokens in `system.css`; chapter styles scoped to their own components. Check actual import order and specificity before touching a broad selector. |
| Signup / storage | `app/access.tsx`, `app/api/early-access/`, `db/`, `drizzle/` | Local-only test entries on this Mac. Do not rewrite the schema, connect live invitations, accept payment, or publish as a side effect of visual work. |
| Art / real product evidence | `public/studio/`, `public/images/`, `public/launch/`, `public/film/` | Keep originals, dimensions, licenses and sample-state honesty. Reuse the existing Blender recipe in DESIGN.md. |

## Evidence behind the design

These references informed the sprint. They are observations and craft references, not benchmarks, endorsements, or claims about conversion.

- [Tiimo](https://www.tiimoapp.com/) pairs a benefit with an ordinary recognizable task; [Routinery](https://www.routinery.app/) visibly distinguishes the current and next action. For Dayfern: one named task, one visible unfinished step.
- [Unstuck](https://unstucknow.io/how-it-works/) already describes pausing and returning to work. Avoid claiming re-entry is unique. Show the quality of this implementation instead.
- [Sunsama Focus](https://www.sunsama.com/product/focus), [Linear](https://linear.app/) and [Things](https://culturedcode.com/things/features/) illustrate progressive product proof: reveal an instrument when the visitor can interpret it. A close-up is more useful than six tiny simultaneous screenshots.
- [Locomotive’s Editorial New](https://locomotive.ca/en/work/editorial-new) treats the subject as the interaction; [Lightship](https://locomotive.ca/en/work/lightship-1) uses space and progressive disclosure. [Pentagram’s TED Data Portraits](https://www.pentagram.com/work/ted-data-portraits) informed the principle that a mark should mean something. No borrowed artworks or layouts.

### GitHub craft references

| Source | Applied principle |
| --- | --- |
| [Taste](https://github.com/Leonxlnx/taste-skill), [MIT license](https://github.com/Leonxlnx/taste-skill/blob/main/LICENSE) | One identifiable focal object; compose a phone view independently rather than shrinking desktop. |
| [Impeccable](https://github.com/pbakaus/impeccable), [Apache-2.0 license](https://github.com/pbakaus/impeccable/blob/main/LICENSE) | One visual world, different reading/interaction priorities for marketing and utility routes; critique the weakest rendered view. |
| [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design), [Apache-2.0 license](https://github.com/anthropics/skills/blob/main/skills/frontend-design/LICENSE.txt) | Choose a deliberate visual position and execute its details consistently rather than stacking generic patterns. |
| [Official GSAP skills](https://github.com/greensock/gsap-skills) | Scope motion to affected elements, clean up listeners/timelines and respect motion preferences. Don't add pinning just because it is possible. |
| [Emil Kowalski’s design engineering skill](https://github.com/emilkowalski/skills/blob/main/skills/emil-design-eng/SKILL.md) | Anchor interaction movement to the control that caused it; show a useful response even without the flourish. |
| [Vercel Web Interface Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) | Review semantic links/actions, keyboard focus, image geometry, and form feedback. |

These are source links and original application notes. They do not relicense the site, local media, or typefaces. Check each upstream license before redistributing any source.

## Local review protocol

This is a checklist, not an assertion that a test passed. Use the sprint's actual build/test output for results.

1. In this folder run `npm run build`. Open the local site through **Preview Dayfern.command**; its ordinary start/stop instructions remain in README. If a preview is already open, make sure it serves this rebuild. Never use a deployment as a substitute for local QA.
2. At desktop, 390 px and 320 px, inspect the first viewport, breakpoint transitions, and a lower story beat. One clear heading, offer, visible CTA and target task. No cropped controls, sideways document overflow or minuscule screenshot-dependent instructions.
3. Trigger the interruption; identify the current task and unfinished action without replay. Try the focus example, restart choices, six tool tabs and full captures. With reduced motion and a keyboard, reach the same result.
4. Visit the 16 public route destinations: home; pricing; features index + six details; guides index + four worksheets; method; help. Check unknown destinations give a meaningful not-found state.
5. Exercise open/dismiss/focus return for tour, privacy, navigation and early access. On the offer toggle, verify both periods and actual savings. Do not submit a real address or send anything to a hosted provider. Any write-path test must be local with synthetic data and consent.
6. Select a guide, edit the worksheet, and inspect its print layout. Search help with and without matches. Inspect browser errors and failed resource loads; diagnose failing tests before describing release readiness.
7. Retain the existing database/hosting configuration and original assets. Optional recording and older browser checks were written around the previous parent-repo layout; do not treat missing development-only dependencies as a production build failure.

## What is deliberately unchanged

No public launch, checkout, invitations, app download, therapeutic claims, fabricated outcomes or analytics collection. The color/action system should help a visitor understand the product without demanding access to their data or time.

## Verified local redesign result (December 27, 2026)

- TypeScript and production build succeeded from this standalone folder.
- Final browser QA: 76/76 functional and layout checks passed, including all 16 routes at 1440, 390, and 320 px, plus the return-line interaction, planning controls, tour, pricing, module examples, help, worksheets and mocked early-access flow. No browser errors or unexpected network requests were detected.
- Targeted automated axe: 10/10 route/viewport checks passed (home, pricing, Focus, return-after-a-call guide, help at 320 and 390 px). This is not a comprehensive accessibility certification.
- Reviewed actual rendered desktop and phone screens and refined typography, texture and narrow-screen navigation; final screenshots are under tests/artifacts.
- No live signup, deployment, subscription, or desktop app change.
