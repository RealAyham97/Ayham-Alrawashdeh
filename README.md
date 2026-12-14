# Aiham AlRawashdeh — Portfolio

Next.js portfolio. Every page is static; the only server code is the contact form action, which sends mail through Resend.

## Stack

Next.js 15 · React 19 · TypeScript · Tailwind v4 · Motion · Resend · Biome · Vitest.

## Develop

```bash
pnpm install
cp .env.example .env.local # fill in to send real contact mail
pnpm dev
```

## Test

```bash
pnpm test
```

## Build

```bash
pnpm build && pnpm start
```

## Deploy

Push to GitHub. Connect the repo on https://vercel.com → import → add the keys from `.env.example`. Set custom domain in Vercel project settings.

## Content

All content lives in `/content/*.ts` as typed modules. Update profile, projects, KPIs there; no other code changes needed.
