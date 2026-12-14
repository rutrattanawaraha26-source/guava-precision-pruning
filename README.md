# Guava Precision Pruning System

## Local development

1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your Blynk token locally (never commit `.env`).
4. Run `npm run dev` for the Vite development server, or `npm run build` then `npm start` for the local Express server.

## Deploy to Vercel

- Import this repository into Vercel.
- Root Directory: `./`
- Framework Preset: `Other` is acceptable.
- Build Command and Output Directory are defined in `vercel.json` (`npm run build`, `public`).
- Add these Environment Variables in Vercel Project Settings → Environment Variables:
  - `BLYNK_AUTH_TOKEN` = your private Blynk device token
  - `BLYNK_BASE_URL` = `https://blynk.cloud` (optional)
  - `BLYNK_VPIN_OUTSIDE` = `V0` (optional; default V0)
  - `BLYNK_VPIN_INSIDE` = `V1` (optional; default V1)
- Redeploy after adding or changing Environment Variables.

The Express app is exported for Vercel. `app.listen()` and Express static serving are used only for local `npm start`; Vercel serves the built frontend from `public`.

## Sensor units

BH1750 readings are in lux (lx), not PAR. RLA/RLI is calculated as `(Lux Inside / Lux Outside) × 100`.

## Important

Do not upload `.env` or expose `BLYNK_AUTH_TOKEN` in frontend code, screenshots, or public repositories.
