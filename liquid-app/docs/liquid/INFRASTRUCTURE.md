# Liquid infrastructure plan

Liquid is a client (iOS, Android, Web) built on the Bluesky social-app and the
AT Protocol. The client is open and configurable; the backend is a set of
separate services. This document lists every service the app talks to, where
that address lives in the code, and what it takes to run it independently.

Status: the app builds with **defaults pointing at the public AT Protocol
network**, so it works today without any Liquid server. Every endpoint below
can be redirected at build time. No Liquid backend has been deployed yet.

## 1. Services the client uses

| Role | What it does | Build-time variable | Default |
| --- | --- | --- | --- |
| PDS (account host) | Stores each user's repo and blobs, handles login and sign-up | `EXPO_PUBLIC_LIQUID_PDS_URL`, `EXPO_PUBLIC_LIQUID_PDS_DID` | `https://bsky.social` |
| AppView | Indexes the network, serves feeds, profiles, notifications, search (`app.bsky.*`) | `EXPO_PUBLIC_LIQUID_APPVIEW_URL`, `EXPO_PUBLIC_LIQUID_APPVIEW_DID`, `EXPO_PUBLIC_BLUESKY_PROXY_DID` | `https://api.bsky.app` |
| Public read API | Signed-out browsing | `EXPO_PUBLIC_LIQUID_PUBLIC_API_URL` | `https://public.api.bsky.app` |
| Chat | Direct and group messages | `EXPO_PUBLIC_LIQUID_CHAT_URL`, `EXPO_PUBLIC_CHAT_PROXY_DID` | `https://api.bsky.chat` |
| Video service | Upload, transcoding and HLS delivery for videos and Reels | `EXPO_PUBLIC_LIQUID_VIDEO_URL`, `EXPO_PUBLIC_LIQUID_VIDEO_DID` | `https://video.bsky.app` |
| Link cards | Fetches previews for links in posts | `EXPO_PUBLIC_LIQUID_LINK_META_URL` | `https://cardyb.bsky.app` |
| GIF search | GIF picker in the composer | `EXPO_PUBLIC_LIQUID_GIF_URL` | `https://gifs.bsky.app` |
| Embeds | Post embed script | `EXPO_PUBLIC_LIQUID_EMBED_URL` | `https://embed.bsky.app` |
| Legal pages | Terms, privacy, community guidelines | `EXPO_PUBLIC_LIQUID_LEGAL_URL` | `https://bsky.social/about/support` |
| Analytics | Usage events and feature gates | `EXPO_PUBLIC_METRICS_API_HOST`, `EXPO_PUBLIC_GROWTHBOOK_API_HOST` | **disabled** (empty) |
| Deep links | Universal links for the web host | `LIQUID_WEB_HOST` (`app.config.js`) | none |
| OTA updates | Over-the-air JS updates | `LIQUID_UPDATES_URL` (`app.config.js`) | none |

The addresses are defined in `src/lib/constants.ts` and `src/env/common.ts`.

Liquid does not send analytics to Bluesky. The metrics client drops events
unless `EXPO_PUBLIC_METRICS_API_HOST` is set.

## 2. What running independently requires

Following the AT Protocol reference implementations (`bluesky-social/atproto`):

1. **PDS** - the reference `bluesky-social/pds` container. Gives Liquid its own
   account namespace (handles such as `name.liquid.example`) and its own signup
   and login. Needs a domain with wildcard DNS and TLS, persistent disk for
   repos and blobs, and an SMTP provider for email.
2. **DID directory** - either keep using the public `plc.directory`, or run a
   PLC replica. Users keep a portable identity either way.
3. **Relay and AppView** - the AppView is the largest component (Postgres,
   Redis, a firehose consumer, image CDN). Two realistic options:
   - *Federated start*: keep the Bluesky AppView and relay for reads. Liquid
     users appear on the wider network. Cheapest, and the current default.
   - *Own AppView*: run `atproto/packages/bsky` against a relay that only
     carries Liquid PDSs. Liquid becomes a closed network with its own
     timeline, search and notifications.
4. **Video service** - needed for Reels uploads at scale (transcode to HLS,
   thumbnails). Can be replaced by any service speaking the same upload
   lexicons; until then videos use the default service.
5. **Moderation** - `atproto/services/ozone` for labels, reports and takedowns.
   Required before opening sign-ups to the public.
6. **Push notifications** - the app registers device tokens with the
   notification service named by `NOTIF_SERVICE`. Liquid needs its own
   FCM project (`google-services.json`) and APNs key, and a notification
   service that consumes the firehose. Until then push is not delivered for
   Liquid builds.
7. **Web hosting** - the web build is a static single-page app
   (`npx expo export --platform web`); `vercel.json` is included.

Suggested order: PDS and legal pages first (own accounts), then moderation,
then push, then video, and the AppView last.

## 3. Native app identity

- Android application id and iOS bundle id: `app.liquid.social`
  (`app.config.js`). Change both before publishing to a store.
- Release signing keys are not in the repository. Debug builds use the
  Android debug keystore.
- Push needs a real `google-services.json` for that application id. The
  repository ships only `google-services.json.example`; the example is used
  for local builds and cannot deliver push.

## 4. Security notes

- No secret belongs in the app bundle: `EXPO_PUBLIC_*` values are public.
- The AT Protocol keeps credentials on the PDS; the app stores session tokens
  in platform secure storage.
- Reports of abuse should flow to a Liquid-operated Ozone instance once one
  exists; until then reports go to the labeler the user selects.
