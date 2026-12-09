# Optional visit statistics

Build-time measurement ID is optional. With no valid ID there is no consent UI
or Google tag. A production bundle activates the tag only on its canonical
origin. Each origin stores its own preference, off by default.

Before setting the ID for production, use an Analytics-only web stream with
Enhanced Measurement (including history-based page views), Google Signals, Ads
destinations, and user-provided data disabled. The app only queues explicit
public page views. A known path and title come from the local route allowlist;
the URL search, raw hash, and preceding referrer are not passed.

Check with a clean browser: there is no Google request before allowing,
rejection survives reload, public navigation tracks a single normalized view
without search or freeform segments, and revoking consent stops further events.
Google Analytics may additionally generate its built-in session-level
measurement, independently of explicit page view events.
