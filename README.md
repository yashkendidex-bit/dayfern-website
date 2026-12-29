# Dayfern waitlist

[Local preview](http://127.0.0.1:4179/) · [Product overview](http://127.0.0.1:4179/features) · [Design and reference analysis](DESIGN.md) · [Page inventory](PRODUCT.md) · [Scroll recording](output/Dayfern-features.mp4)

## Run the website

Double-click **Preview Dayfern.command** on this Mac. Keep the Terminal window open while viewing. Control-C stops it. To refresh after changes, stop the old server and run `./Preview\ Dayfern.command --rebuild`. Node 22.13 or newer is required. Dependencies, assets and build scripts belong to this directory.

The launcher checks the local schema, applies missing migrations to Wrangler’s local database and serves the production build at port 4179. A disposable example such as `alex@example.test` works. A focused local form indicates test mode and the confirmation identifies a test signup. Local records stay under `.wrangler/state`. The launcher has no deployment or invitation command.

## Before accepting real addresses

1. Use the hosting project's D1 binding `DB`. For a new database apply the migrations in `drizzle/` in numerical order. An existing database already at 0001 needs [0002_waitlist.sql](drizzle/0002_waitlist.sql) once. It adds an optional removal hash and an aggregate count table. Preserve existing consent records.
2. Use separate databases for preview and live traffic. Loopback and .local hosts use preview mode. For another staging hostname set `DAYFERN_MODE=preview`. Public hosts default to live. An email is a unique key across its entire database, so sharing a database between staging and production can prevent a later live signup.
3. Review the proposed plan at /pricing, the commitment to one invitation, the privacy copy and the supported platforms. Configure a monitored contact path for people who lose their browser removal key. An address for this purpose has yet to be supplied. Consider rate limits at the hosting edge before driving paid traffic.
4. Publish the website separately when approved. Verify a controlled signup, the consent value and removal on the target deployment. No production migration, deployment, newsletter, checkout, email verification or invitation dispatch was performed here.

## Signup and privacy

- The single signup field is an email address. The homepage offers inline forms in the hero and at the close. The prompt after the interactive examples opens an invitation dialog. The header opens the same dialog when an inline form is outside the viewport. A draft stays in the open page and transfers between forms. A successful response follows the database write or a normalized duplicate. The initial signup time and consent survive repeat submissions.
- `POST /api/early-access` accepts a bounded JSON body with a validated email. The two legacy platform flags remain false for new entries because the form asks for neither. Keep previous consent groups separate when preparing invitations. There is no public list or lookup endpoint.
- `DELETE /api/early-access` uses a random key whose hash is stored in D1. The original browser can remove the entries it first created on this site through /privacy. A repeat submission cannot replace the key. Private browsing, blocked storage or clearing site data can prevent self-service removal.
- The optional question appears after the signup is saved. `POST /api/interest` records predefined answer totals. It accepts no private worksheet text. The site uses first-party aggregate counts without analytics pixels or ad scripts.
- Platform availability, app features, examples and tentative pricing are informational. The desktop app is independent. The supplied logo is the only playbook material used on the site. The new editorial images live in `public/images`. The app does not serve the review files in `output`.

## Count live signups

Run [the aggregate report](scripts/waitlist-summary.sql) against the live D1 database for current list size, the last 28 UTC dates by source and device, form placements and anonymous answers. The report returns totals only. A read-only query for the list size follows.

```sql
SELECT COUNT(*) AS active_addresses
FROM early_access
WHERE consent = 'Dayfern waitlist · invitation only · v1';
```

For the funnel and optional answer counts, use the following query.

```sql
SELECT day, event, source, device, placement, SUM(total) AS n
FROM waitlist_counts
WHERE scope = 'live'
GROUP BY day, event, source, device, placement
ORDER BY day DESC, event;
```

| Event | Interpretation |
| --- | --- |
| visit | First measured page on a browser’s UTC day |
| form_start | First email edit on that browser-day |
| planner_try | First change to available time in the homepage example |
| tool_try | First interaction with the task preview or other homepage demos |
| copy_link | First successful copy of the site link after a live signup |
| save_error | Failed network or server confirmations, including retries |
| signup | Newly inserted normalized address, independent of optional answers |
| removed | Successful deletion |
| answer/… | Total for an optional choice, without source, device or placement |

The share action only appears after a live signup and only copies a link when asked. The URL consists of the site origin and a fixed referral campaign tag. It excludes the visitor’s email, invitation key, current path and previous query string. Names of example tools and the text of notes are never sent as analytics.

Browser-day markers are best effort. With storage disabled some counts can repeat. Do Not Track skips browser events and source tags. Signup and removal counts describe actual database activity and can include untagged totals. Aggregate measurement can fail independently of a saved entry. Counts describe trends. They cannot establish individual attribution, inbox ownership or a measured lift.

## Verify changes

```sh
node_modules/.bin/tsc --noEmit --incremental false
node_modules/.bin/eslint app db scripts/check-waitlist.mjs scripts/check-features.mjs
npm run build
```

Run the browser suite against a separate scratch database on port 4340. In a fresh terminal in the website directory, start a local server with the following commands.

```sh
test_dir="$(mktemp -d)"
for migration in drizzle/000*.sql
do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to "$test_dir/state" --file "$migration" || exit 1
done
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js dev --config dist/server/wrangler.json --local --persist-to "$test_dir/state" --ip 127.0.0.1 --inspector-port 0 --port 4340
```

From a second terminal, run `DAYFERN_QA_MODULES=../saas node scripts/check-waitlist.mjs` and `DAYFERN_QA_MODULES=../saas node scripts/check-features.mjs` on this Mac. The path supplies the existing Playwright and axe packages for read-only use. Another directory with those packages and installed Chromium also works. The production website runs independently.

The current check covers 23 routes, five widths from 320 to 1440 pixels, local link targets, automated WCAG A/AA rules, keyboard navigation, examples, survey, error recovery, duplicate signup and removal. It writes screenshots to `output/playwright`. The second suite checks forward and reverse scrolling, direct feature links, the dialog, reduced motion and link privacy using a simulated public confirmation and a test clipboard. Review [desktop](output/playwright/dayfern-scroll.jpg) and [mobile](output/playwright/dayfern-phone-scroll.jpg) frames. The automated checks are a Chromium sample. Physical-device and assistive technology testing remain useful.

Earlier design notes and root-level recording and check scripts refer to superseded layouts. This guide and `scripts/check-waitlist.mjs` describe the current build. The prior site is backed up in `.redesign-backup/feature-first/before.tgz`. It excludes signup data.
