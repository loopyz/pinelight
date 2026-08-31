# Pinelight Cinema

Online tickets for a three-screen independent cinema. React single-page app (Vite) in `client/`, Express API in `server/` — the API owns pricing and seat inventory, the SPA never computes a price.

Pricing rules live in `server/src/pricing.ts`: matinee vs. evening tiers, the weekend surcharge, the per-order booking fee (waived at four tickets), and the snack-bundle offer shown at two or more tickets. `POST /api/orders` reprices every order server-side, enforces remaining seats, and returns the receipt the confirmation page renders.

## Run it

```
npm install
npm run dev
```

Client on http://localhost:5173, API on http://localhost:4600 (proxied under /api).
