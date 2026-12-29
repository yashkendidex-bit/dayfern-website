# Dayfern / Daylight Optics

Design and evidence notes for the **local marketing website**, not the desktop application. This direction supersedes the cream paper, clock and return-ticket treatment documented in the earlier redesign notes. It is not an approval to publish or a claim of measured performance.

## The visual idea

A complicated surface folds into one continuous path. Lead with one machined optical study, a plain-language promise, and a way to join early access. Then show what the software actually does: one task, one first step, one place to return. The recognizability of that action, not an abstract sculpture, is the test of the opening. Reserve the stronger gradients, repeated lines and specular highlights for the art. Let the headings, working controls and reading pages stay quiet.

## Asset ledger

| Files | Origin and purpose |
| --- | --- |
| `public/visuals/prism-fold.webp`, `focus-lens.webp` | Original Blender studies, procedurally modeled and lit for Dayfern. The ribbon and concentric lens are art direction, not UI. Rebuild recipe: `examples/v2-visuals.py`. |
| `public/visuals/product-today.webp`, `product-focus.webp`, `product-memory.webp` | Locally composited plates of existing Dayfern product captures, including magnified regions of the same capture. Rebuild recipe: `examples/v2-product-visuals.mjs`. These are sample screens, not live customer data, interactive app controls, testimonials, or evidence of an outcome. |

## Craft references

The independent review used [Taste](https://github.com/Leonxlnx/taste-skill) to check a three-second offer, one dominant subject and a separately composed phone opening; [Impeccable](https://github.com/pbakaus/impeccable) to judge the rendered hierarchy and whether visual ambition gets out of the way on reading and utility pages. The earlier project reference ledger in `REDESIGN-NOTES.md` also links the original frontend-design, Vercel and motion skills. These are references, not visual assets or implied endorsements.

## Visual acceptance criteria

- **Opening:** A first visitor can tell what Dayfern is, who it serves, and what clicking the primary button does. An unrecognizable sliver of a sample window does not count as product proof.
- **Art and hierarchy:** The fold has visible depth, a readable silhouette and a restrained material palette. Copy, artwork and form controls have clear priority and do not cover each other.
- **Product evidence:** A real example names an actionable task and reads at normal zoom; explanatory text is not buried in fake dashboards or a paragraph of labels.
- **Phone:** At 390 px, title, CTA, artwork and proof form one deliberate sequence; art cropping must not cost the visitor a first action. Review actual pixels, not just overflow checks.
- **Route continuity:** A feature and pricing should feel like the same company without restaging the hero. Price and terms outrank decoration. Readable line lengths and visual groupings matter more than uniform cards.
- **Motion and restraint:** Required text and controls must remain visible without motion. No repeated autoplay treatment should compete for attention. Keep functional tests and tablet/device testing distinct from this visual review.

## Rendered review

Pending the integrated local preview; no screenshot verdict is implied by the acceptance criteria.
