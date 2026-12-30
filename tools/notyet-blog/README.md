# Not Yet blog queue

`topics.json` is the order Not Yet's weekly blog post takes topics in:
the first entry with `"status": "todo"` that is in season. Each topic
says which Search Console numbers it answers (`evidence`). After a post
goes live, set its `status` to `"published"` and add `"published":
"YYYY-MM-DD"`. When fewer than 3 todo topics are left, add new ones from
the latest Search Console queries (Performance > Queries and Pages,
last 3 months) for notyetcb.com.

Copy rules for every post: no em dashes, no exclamation points, plain
first-person writing, sentence-case headings. State only Not Yet
features that are in the app repo (avclock/not-yet-checkout-blocker,
CLAUDE.md and the code); no invented statistics, quotes, or studies.
Prices: Chrome Premium $4.99 once since 2026-12-30 (see js/sale.js for a running sale);
on Apple devices, Premium is bought in the Not Yet app. Use an existing
post (for example blog/block-shopping-sites-on-chrome.html) as the
template, add a row to blog/index.html and a URL to sitemap.xml, then
run python3 tools/indexnow.py blog/<slug>.html after it deploys.
