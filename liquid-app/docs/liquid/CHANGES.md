# Changes from upstream

Base: `bluesky-social/social-app` at commit `bdeb25e`.

## Identity
- Monochrome ALF palette (light, dark, dim), grayscale gradients.
- Liquid mark and wordmark as theme-aware SVG; all icons, splash screens,
  favicons and the social card regenerated from the supplied logo.
- App name, slug, URL scheme `liquid`, bundle/package id `app.liquid.social`.
- Bluesky references replaced with Liquid across 114 source files and the web
  templates. `LICENSE`, `NOTICE.md`, lexicons and protocol identifiers
  (`app.bsky.*`, `@bsky.app/*`) are intentionally untouched.
- Welcome screen redesigned in black and white with Liquid copy.

## Product
- **Reels**: a separate bottom tab and route (`/reels`) with its own
  full-screen vertical video interface (`src/screens/Reels`,
  `src/components/ReelsFeed`): one video per screen, paging scroll, autoplay of
  the visible video, mute, like, comment, repost, share, author and caption,
  content-warning handling and a single "For you" feed (Reels). Home has Following and For you tabs, a search bar with a compose button on top, and a bottom bar without Notifications (they live in Settings > Activity, with an unread badge on the profile tab).
- Posts remain the microblog home feed; the Home "Discover" tab is "For you".
- Both areas share accounts, profiles, notifications and the social graph.
- Navigation: Reels tab in the mobile bottom bar, web bottom bar, left rail
  and drawer; animated tab icons; fade route transitions on web.

## Independence
- Service endpoints are build-time configurable (`EXPO_PUBLIC_LIQUID_*`).
- Analytics and feature-gate requests to Bluesky are off by default.
- Deep links and OTA update URLs are opt-in through environment variables.
- Plan and gaps: [INFRASTRUCTURE.md](INFRASTRUCTURE.md).

## Build
- Web served from the site root; `vercel.json` added.
- `babel.config.js` keeps Lingui source messages in production.

## Known gaps
- No Liquid backend is deployed; the app uses the public AT Protocol network.
- Push notifications need a Liquid Firebase project and notification service.
- Translation catalogs were not regenerated (see BUILD.md).
- iOS was not built (no macOS toolchain here); the iOS config is updated.
