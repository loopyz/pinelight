import express from "express";
import { randomUUID } from "node:crypto";

import { MOVIES, SHOWTIMES } from "./catalog.js";
import {
  BOOKING_FEE_WAIVER_MIN_TICKETS,
  SNACK_BUNDLE_MIN_TICKETS,
  quoteOrder,
} from "./pricing.js";

const app = express();
app.use(express.json());

interface OrderRecord {
  id: string;
  showtimeId: string;
  tickets: number;
  snackBundle: boolean;
  totalCents: number;
  createdAt: string;
}

const orders = new Map<string, OrderRecord>();
// Client sends a key per checkout attempt so a double-submit charges once.
const ordersByIdempotencyKey = new Map<string, string>();

app.get("/api/movies", (_req, res) => {
  res.json({ movies: MOVIES });
});

app.get("/api/movies/:id/showtimes", (req, res) => {
  const movie = MOVIES.find((m) => m.id === req.params.id);
  if (!movie) return res.status(404).json({ error: "unknown movie" });
  const upcoming = SHOWTIMES.filter(
    (s) => s.movieId === movie.id && new Date(s.startsAt) > new Date(),
  ).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  res.json({ movie, showtimes: upcoming });
});

// Quote endpoint so the checkout page can show a server-priced total live.
app.post("/api/quote", (req, res) => {
  const { showtimeId, tickets, snackBundle } = req.body ?? {};
  const showtime = SHOWTIMES.find((s) => s.id === showtimeId);
  if (!showtime) return res.status(404).json({ error: "unknown showtime" });
  const count = clampTickets(tickets);
  res.json({
    quote: quoteOrder(showtime, count, Boolean(snackBundle)),
    snackBundleEligible: count >= SNACK_BUNDLE_MIN_TICKETS,
    bookingFeeWaiverAt: BOOKING_FEE_WAIVER_MIN_TICKETS,
  });
});

app.post("/api/orders", (req, res) => {
  const { showtimeId, tickets, snackBundle, email, idempotencyKey } =
    req.body ?? {};
  const showtime = SHOWTIMES.find((s) => s.id === showtimeId);
  if (!showtime) return res.status(404).json({ error: "unknown showtime" });
  if (typeof email !== "string" || !email.includes("@")) {
    return res.status(400).json({ error: "a valid email is required" });
  }

  if (typeof idempotencyKey === "string" && idempotencyKey.length > 0) {
    const existing = ordersByIdempotencyKey.get(idempotencyKey);
    if (existing) return res.json({ order: orders.get(existing) });
  }

  const count = clampTickets(tickets);
  if (showtime.seatsLeft < count) {
    return res
      .status(409)
      .json({ error: "not enough seats left", seatsLeft: showtime.seatsLeft });
  }

  const quote = quoteOrder(showtime, count, Boolean(snackBundle));
  showtime.seatsLeft -= count;

  const order: OrderRecord = {
    id: `PL-${randomUUID().slice(0, 8).toUpperCase()}`,
    showtimeId: showtime.id,
    tickets: count,
    snackBundle: Boolean(snackBundle) && count >= SNACK_BUNDLE_MIN_TICKETS,
    totalCents: quote.totalCents,
    createdAt: new Date().toISOString(),
  };
  orders.set(order.id, order);
  if (typeof idempotencyKey === "string" && idempotencyKey.length > 0) {
    ordersByIdempotencyKey.set(idempotencyKey, order.id);
  }

  res.status(201).json({ order, quote });
});

function clampTickets(raw: unknown): number {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, 10);
}

const port = Number(process.env.PORT ?? 4600);
app.listen(port, () => {
  console.log(`Pinelight API listening on :${port}`);
});
