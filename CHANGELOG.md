# Changelog

## V1.2 Competitive Edition — 29 November 2026

- Extended V1.1 with nine distinct result flows, rematch, game instructions, point/rival stats and WIB leaderboards.
- Added 1,050 question and mission entries, categories, non-flirty mixed selection, custom questions and pair rotation history.
- Added in-app realtime notifications, preferences, unread markers and reconnect cleanup.
- Preserved the corrected registration root reference, existing authentication format and legacy session data.
- Release review fixes: retained permanent receipt IDs for duplicate prevention; populated all-time head-to-head recent results; kept unqueued finished sessions visible; added fallback expiration of V1.1 inactive sessions; enabled tappable notifications and compact result styling; added achievement notification records; added logic and bank tests.
- Rules JSON structure and expressions were inspected locally; Firebase Rules compiler, end-to-end concurrency, live project and physical Safari tests were unavailable. Follow migration gates before publishing Rules or application to production.
- Question Lab now awards the Author achievement for saved personal/community questions and keeps its notification in the in-app center.
