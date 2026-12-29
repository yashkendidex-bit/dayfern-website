-- Read-only aggregate report for the live invitation list. Never returns addresses.
SELECT COUNT(*) AS active_waitlist
FROM early_access
WHERE consent = 'Dayfern waitlist · invitation only · v1';

-- Source and device over the last 28 UTC dates. Count only tagged events
-- for the observed signup ratio. A browser-day can include multiple sessions.
WITH counts AS (
    SELECT source, device,
           SUM(CASE WHEN event = 'visit' THEN total ELSE 0 END) AS visits,
           SUM(CASE WHEN event = 'form_start' THEN total ELSE 0 END) AS starts,
           SUM(CASE WHEN event = 'save_error' THEN total ELSE 0 END) AS errors,
           SUM(CASE WHEN event = 'signup' THEN total ELSE 0 END) AS signups
    FROM waitlist_counts
    WHERE scope = 'live' AND day >= DATE('now', '-27 days') AND source <> '-'
    GROUP BY source, device
)
SELECT *, ROUND(100.0 * signups / NULLIF(visits,0), 2) AS signups_per_100_measured_browser_days
FROM counts
ORDER BY visits DESC;

-- Total new addresses by location. This is volume, not an impression-based rate.
SELECT placement, SUM(total) AS signups
FROM waitlist_counts
WHERE scope = 'live' AND day >= DATE('now', '-27 days') AND event = 'signup'
GROUP BY placement ORDER BY signups DESC;

-- Optional survey choices have no source, device or signup identifier.
SELECT SUBSTR(event,8) AS answer, SUM(total) AS responses
FROM waitlist_counts
WHERE scope = 'live' AND day >= DATE('now', '-27 days') AND event LIKE 'answer/%'
GROUP BY event ORDER BY responses DESC;
