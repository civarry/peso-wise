# PesoWise

PesoWise is a React web app for people sending money from Taiwan to the Philippines (TWD to PHP). It pulls a live exchange rate, shows how far it is from its 30-day average, models what different transfer providers would charge for the same amount, and asks an AI advisor whether now is a good time to send money or wait.

## Features

- **Live rate dashboard** — current TWD/PHP rate plus a 30-day historical chart (`RateChart`, `RateDisplay`) so you can see whether today's rate is above or below the recent average.
- **Provider comparison** — for a given transfer amount, estimates the payout across multiple providers (fee range, speed) so you can see how much choosing the best one saves versus the worst.
- **AI transfer advisor** — sends the current rate, trend, and provider comparison to Groq's `llama-3.3-70b-versatile` model, which returns a short, personalized recommendation on timing and provider choice. You bring your own free Groq API key (stored per-account via Supabase in Settings).
- **Transfer history** — logged-in users can save past transfers and review them later (`HistoryPage`).
- **Rate alerts** — configurable in Settings, backed by Supabase.
- **Auth** — Google sign-in via Supabase Auth; the app is unusable without logging in.

## Stack

- **React 18** + **Vite**, **Tailwind CSS**, **React Router**
- **Supabase** for auth, user preferences, transfer history, and rate-alert storage (schema in `supabase/migrations`)
- **Groq API** for the LLM-powered financial advisor
- Exchange rates from a live base-rate API, with per-provider fee/speed profiles modeled on top of it (`services/exchangeRateAPI.js`, `multiSourceRateAPI.js`)
- `recharts` for the rate history chart, `react-markdown` for rendering the advisor's response, `crypto-js` / `isomorphic-dompurify` for client-side data handling and sanitization

## Running locally

```bash
npm install
npm run dev
```

You'll need Supabase project credentials (URL + anon key) configured for auth and storage to work, and a Groq API key entered in-app under Settings to use the AI advisor.
