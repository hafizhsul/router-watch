# Router Watch

A directory of AI API gateways that hand out free signup credit.

Each entry states what you actually receive and how to claim it, which models
the gateway serves, and what the evidence for the claim is. Ratings favour
offers that can be verified over offers that simply look large.

Static site. No backend, no API keys, no database. Referral codes are disclosed
in the footer, and they never change a rating.

## Features

- **80 gateways**: 10 with a signup bonus (cards and audit table), 70 synced
  from the aigratis.my.id directory as monitored rows. Searchable, filterable by
  type and model family, ordered by rating by default
- **Grid or audit-table view** over the same data; the table is the dense
  comparison layout, the grid the browsing one
- **Model lists** sourced from each gateway's live `/v1/models` endpoint and
  baked into the data, so a card shows the models you can actually call, not
  the marketing claim. Cards list the first four and state how many more exist
- **Each gateway's favicon** bundled locally and shown on its card; a gateway
  whose icon is unavailable (bot-blocked) falls back to initials
- **7 languages** with automatic detection from the browser: English, Bahasa
  Indonesia, 日本語, 简体中文, Español, Português, Français
- Descriptions, tags and category labels are translated as well. Gateway names,
  credit amounts, model names and brand names are **not** translated, so a card
  never claims something different depending on the language
- Search matches the language on screen plus the English source and the gateway
  name, so a query works whichever language the visitor is reading in
- Light and dark theme tokens, manually toggled and persisted; dark is the
  default
- Referral codes live in one place. Each signup URL is built at render time
  using the query parameter that service expects (`aff`, `ref`, `invite_code`)
- Cards are fully clickable, keyboard reachable, and open with
  `rel="noopener noreferrer"`
- Scroll reveal through `IntersectionObserver`, disabled under
  `prefers-reduced-motion`
- 44px touch targets under `pointer: coarse`; the desktop bar stays compact
- WCAG AA contrast verified in both themes

## Stack

| | |
|---|---|
| UI | React 18.3 |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 |
| Icons | Phosphor 2.1 |
| Fonts | Plus Jakarta Sans + Inter, self-hosted via Fontsource |

Fonts are bundled rather than loaded from a CDN, so the site works offline and
sends no third-party requests.

## Getting started

Requires Node 20 or newer (CI builds on 22).

```bash
npm install
npm run dev      # dev server with HMR
npm run build    # production build into dist/
npm run preview  # serve the built output locally
npm test         # node:test smoke checks, no dependencies
```

The build is a folder of static files, so it deploys to any static host. CI
builds and verifies that every asset referenced by `dist/index.html` exists and
carries a content hash.

## Project structure

```
src/
  data/providers.js        gateway data + REFERRAL_CODES + buildSignupUrl()
  i18n/
    locales.js             UI strings per language
    providerCopy.js        translated descriptions, tags, category labels
    index.jsx              I18nProvider, useI18n, t()
  components/
    Header.jsx             sticky brand bar, theme toggle, language, CTA
    Hero.jsx               headline + ledger stats, all numbers from the data
    QuickFilters.jsx       verified toggle + model shortcuts
    ControlDeck.jsx        search, type/model filter, ordering
    ViewSwitcher.jsx       grid / audit-table toggle
    ProviderCard.jsx       one bonus gateway card
    AuditTable.jsx         dense table view of the same rows
    MonitoredRow.jsx       one row for a gateway with no recorded bonus
    LanguageSwitcher.jsx   language select
    ThemeToggle.jsx        dark/light switch
    Footer.jsx
    Reveal.jsx             scroll reveal
  App.jsx                  layout, filter/sort/view state
  main.jsx                 entry, wraps app in ThemeProvider + I18nProvider
  index.css                theme tokens, light/dark, touch targets, reduced motion
public/
  favicons/                gateway icons, bundled locally
  ...                      PWA icons, web manifest
tests/
  smoke.test.js            data and i18n invariants (npm test)
  legacy/                  retired Playwright script, kept for reference
```

## Referral codes

All codes are in `REFERRAL_CODES` at the top of `src/data/providers.js`. That is
the only file you need to touch.

```js
export const REFERRAL_CODES = {
  "Agent Router": "XxLa",
  // ...
};
```

Each gateway also carries a `baseUrl` and a `codeParam`, so the full URL is
assembled as `baseUrl?codeParam=code`:

| Gateway | codeParam | Result |
|---|---|---|
| Agent Router, TaBiAi, GoRouter, JustDoWork, Bluesminds, Hcnsec, See Kai | `aff` | `.../sign-up?aff=XxLa` |
| Xiaomi Mimo | `ref` | `...?ref=LDN2RK` |
| Bai | `invite_code` | `.../chat?invite_code=KHCGPQ` |

Set a code to `""` to link to the plain signup page with no code attached.

Two details worth knowing before you edit this file:

- `buildSignupUrl()` splices the encoded query onto the `baseUrl` string rather
  than rebuilding it with `new URL()`. Parsing normalises the path and appends a
  trailing slash to bare domains, which breaks gateways whose signup page sits
  at the root.
- The codes currently in the file belong to the site owner. If you fork this,
  replace them with your own, otherwise referral earnings go to someone else.

## Adding a gateway

1. Add an entry to `PROVIDERS` in `src/data/providers.js` with its `baseUrl` and
   `codeParam`.
2. Add a matching key to `REFERRAL_CODES`, or leave it out to link to the plain
   signup page. A code for a name that is not in `PROVIDERS` fails `npm test`.
3. Optionally add translated description and tags to `src/i18n/providerCopy.js`.
   English is the fallback, so a missing translation is safe.

### Models

Each entry can carry a `models` array, shown on the card. Pull it from the
gateway's live endpoint rather than guessing:

```bash
curl -s https://api.example.com/v1/models \
  -H "Authorization: Bearer YOUR_KEY"
```

New API gateways return a token-scoped list — some models may be gated by your
account's group. If the endpoint is login-gated or bot-blocked, leave the field
off rather than inventing ids. Leave a comment with the fetch date and any
allowlist caveat (see the existing entries).

### Favicon

Drop the gateway's icon into `public/favicons/` and add a `favicon:
"/favicons/<file>"` field to its entry in `src/data/providers.js`. A gateway
with no `favicon` (or a failing image) falls back to an initials badge, so
missing icons are safe.

## Adding a language

1. Add the code to `LANGUAGES` and the strings to `LOCALES` in
   `src/i18n/locales.js`. One object with every key English has; `npm test`
   fails on any key that is missing, extra, empty or not a string.
2. Optionally add gateway copy to `PROVIDER_COPY` and category labels to
   `CATEGORY_LABELS` in `src/i18n/providerCopy.js`.

Language resolution order is `localStorage`, then `navigator.languages`, then
English. Regional tags fall back to their base language, so `pt-BR` maps to
Portuguese and `zh-TW` to Simplified Chinese.

## Conventions

**Do not translate:** credit amounts (`$100`, `300k tokens`), model names
(`glm-5.3`), or brand names (`GitHub`, `Anthropic`, `Claude Code`, `Codex`,
`Cline`, `OpenAI`). Currency formatting may follow the locale: French writes
`100 $`, Japanese writes `30万`, Spanish and Portuguese write `300 000`. The
value stays identical.

**English is the source of truth.** It lives in `data/providers.js` and in
`locales.js`, and is the fallback for every other language. There is no second
English copy that can drift out of sync.

**Ratings** run 0 to 5 and weigh three things, in this order: whether the credit
can be verified by a non-affiliate source, how usable the gateway is, and
whether it will still exist in six months. A rating is not a measure of how big
the signup bonus is. When you change one, leave the source in a comment.

**Verification scope.** The `verification` field is one combined verdict, taken
from the inline evidence comment on each entry. For several entries that
evidence covers the model roster and vendor identity, not the credit amount, so
a `verified` badge does not mean the bonus figure itself is confirmed by a
non-affiliate source. The per-entry comment is the authoritative record; the
badge is a summary. Splitting the field into separate model and bonus verdicts
would need a re-audit of every entry, so it has not been done.

## Tests

```bash
npm test
```

`tests/smoke.test.js` runs on `node --test` with no dependencies and guards the
data contract: provider schema and enums, unique names and model ids, referral
codes resolving to real providers, signup URL shape, `totalCreditUsd`, locale
key parity across all 7 languages, and that translated copy only names
providers that exist.

`tests/legacy/browser-check.stale.js` is the retired Playwright walkthrough. It
targets the pre-revert UI (disclosures, `#theme-select`, `.skip-link`) and is
kept for reference only; it is not run by CI.

## Accessibility

Semantic landmarks, labels on every control, visible focus rings, WCAG AA
contrast in both themes, 44px touch targets under `pointer: coarse`, and
honouring of `prefers-reduced-motion`. Dark and light are both selectable and
the choice is persisted.

## License

MIT. See [LICENSE](LICENSE). The copyright covers the site code; the referral
codes in `REFERRAL_CODES` belong to the site owner and are separate.
