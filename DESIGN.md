# Dayfern conversion review

[Open the site](http://127.0.0.1:4179/) · [Before and after](output/dayfern-conversion-review.html) · [Scroll recording](output/Dayfern-features.mp4) · [Mobile review](output/playwright/dayfern-phone-scroll.jpg)

The goal is a new address with permission for one invitation. Dayfern is a productivity app for anyone managing work, study, or personal projects. A visitor should be able to tell what it does, see an example, and join without needing to scroll through an introduction.

## Where the earlier build lost clarity

| Observation | Why it mattered | What changed |
| --- | --- | --- |
| The previous hero led with a device and a diagnosis. | People who could use Dayfern for everyday work could reasonably conclude the product was built for someone else. | The first screen explains tasks, notes, habits, the focus timer, suggested work, and resuming. Platform availability sits beside the form. |
| In the 1440 × 900 review the first section occupied 4,500 pixels. A half-scroll could leave the caption nearly invisible. | A visitor had to finish an animation to evaluate the software. Reusing the portrait in a mock headphone campaign made the page look like an ad for a different product. | The headphone portrait returns in the hero with a working checklist and timer below the email field. A feature index follows the hero. Text stays opaque, the page scrolls normally, and the motion respects reduced-motion settings. |
| The product overview replayed the same example, and the controls looked similar across tools. | A visitor following a product link had little new information to justify the click. | Dedicated demos cover eight capabilities. Three use cases explain how to combine them. Guides, search, and pricing answer separate questions. |
| The main call to action was clear, but the visitor had to infer what happened next. | Early access can imply immediate use, a newsletter, or a payment. | The form asks for one email and names the platform and invitation promise. Pricing is identified as provisional. A follow-up question appears only after a successful save. |

[Original scroll frames](output/playwright/dayfern-before.jpg) · [Revised desktop frames](output/playwright/dayfern-scroll.jpg)

## What the reference sites do well

[Superhuman](https://superhuman.com/) puts the names of the tools directly below its broad promise. The type, quiet part of the photograph, and product fragments lead your eye toward the main action. Farther down, individual product sections give visitors a reason to keep exploring. Dayfern now gives its form the same visual priority. The task preview has a purpose. Checking a step changes the selected task and timer.

[ClickUp Brain MAX](https://clickup.com/brain/max) pairs short capability claims with concrete examples of dictation, search, and actions. Its high-contrast download button and platform information answer the immediate next-step question. Dayfern is pre-launch, so its equivalent is a single invitation, backed by examples visitors can manipulate. Neither competitor’s public page reveals its private conversion rate.

## What still needs proof

1. **The headline is broad.** “Get things done.” is easy to understand but could belong to almost any productivity app. The supporting sentence and live controls currently carry the differentiation. Test “Know what fits. Resume where you paused.” against the existing headline, with the same form and traffic mix.
2. **The previews use prepared examples.** They explain behavior, but they cannot demonstrate that the product helps a real person finish work. After private testing, add one consented, specific result near the most relevant feature. Leave out borrowed logos, unverified counters, and invented scarcity.
3. **The six homepage sections share a rhythm.** Someone who already knows what they need can jump directly to it. Before adding more sections, watch new visitors try to find Quick capture and explain the difference between tasks and habits. Remove repeated copy if they scan past it.
4. **The proposed price is a significant decision.** Before sending paid traffic, confirm whether US$34.99 monthly or US$349.90 yearly still represents the intended offer. Keep the terms visible. List size alone cannot establish willingness to pay.
5. **A saved email does not establish inbox ownership.** Verify delivery with a controlled live address after deployment. Provide a monitored contact for people who lose the browser removal key.

## How to measure improvement

Start with a production baseline. The [aggregate report](scripts/waitlist-summary.sql) compares recorded visits, form starts, failed saves, and new addresses by source and broad screen size. Use new addresses per 100 measured browser-days to compare broad trends. A browser-day can cover multiple visits. A single person may use more than one browser.

- If people visit but rarely edit the field, prioritize message clarity and an example that shows why the app is different.
- If they start and abandon, check failures, input visibility with mobile keyboards, and the promise beside the button. Count retries separately.
- If signups grow but few people accept invitations, review the audience, platform expectations, and proposed price before optimizing for volume again.

For a headline experiment, hold every other element steady. Assign each visitor a stable, randomly chosen version and record aggregate impressions and new, deduplicated signups by version. Establish the baseline, minimum useful improvement, and stopping rule before running it. The current measurement system reports aggregate traffic and form locations. It does not assign variants or report experiment results.
