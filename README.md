# Paalvaan

Mobile-first prototype for Indian dairy farmers: paid calls with experienced farmers, a buffalo and cow marketplace with a **Pashu Passport** score, a farm planner and a fee calculator. English, Telugu, Hindi and Punjabi, with read-aloud. Sample data only. No real payments.

Built with TanStack Start, React 19, Tailwind CSS 4, Radix UI and Nitro. First generated in Lovable, then made standalone.

## Run locally

```sh
npm install --legacy-peer-deps
npm run dev        # http://localhost:3000
npm test           # 14 unit tests for scoring, prices, fees, planner
npm run build      # production build (Nitro picks the target; on Vercel it builds for Vercel)
```

`--legacy-peer-deps` is needed because the Radix and TanStack versions pinned here have overlapping peer ranges.

## Where things are

- `src/lib/bazaar.ts` rules: Passport weights (30/25/15/15/15), suggested price formula, three fee models, planner, experts, sample animals, translations
- `src/routes/` home, buy, sell, experts, join (expert application), farm (milk ledger + herd reminders), review
- `src/components/` shared UI, app state (saved in the browser), animal detail sheet
- `public/sw.js` offline fallback service worker, `public/manifest.webmanifest` install settings

## Known limits

- Everything is saved in the visitor's browser (localStorage). There is no database, login or payment.
- Listings and photos are not shared between users.
- The suggested price is a transparent formula, not a trained model. Defaults in the planner are rough examples.
- Cow movement and payment-holding rules need a lawyer's check before real use.

## Name and icon
The app is called Paalvaan (a coined word: *paal* is milk in Telugu and Tamil). It is a working name: no trademark, app-store or domain search has been done beyond a quick web check. Change it in one place per file: search the repo for `Paalvaan`.
