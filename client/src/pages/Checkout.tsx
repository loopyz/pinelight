import { useEffect, useMemo, useState } from "react";

import {
  dollars,
  fetchQuote,
  placeOrder,
  type Movie,
  type Order,
  type Quote,
  type Showtime,
} from "../api";

const WHEN = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default function Checkout({
  movie,
  showtime,
  onBack,
  onConfirmed,
}: {
  movie: Movie;
  showtime: Showtime;
  onBack: () => void;
  onConfirmed: (order: Order) => void;
}) {
  const [tickets, setTickets] = useState(2);
  const [snackBundle, setSnackBundle] = useState(false);
  const [email, setEmail] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [waiverAt, setWaiverAt] = useState(4);
  const [snackEligible, setSnackEligible] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // One key per checkout visit: a double-click or retry can't double-charge.
  const idempotencyKey = useMemo(() => crypto.randomUUID(), []);

  useEffect(() => {
    let stale = false;
    fetchQuote({ showtimeId: showtime.id, tickets, snackBundle })
      .then((d) => {
        if (stale) return;
        setQuote(d.quote);
        setWaiverAt(d.bookingFeeWaiverAt);
        setSnackEligible(d.snackBundleEligible);
      })
      .catch((e: Error) => setError(e.message));
    return () => {
      stale = true;
    };
  }, [showtime.id, tickets, snackBundle]);

  async function submit() {
    setSubmitting(true);
    setError(null);
    try {
      const { order } = await placeOrder({
        showtimeId: showtime.id,
        tickets,
        snackBundle,
        email,
        idempotencyKey,
      });
      onConfirmed(order);
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
    }
  }

  return (
    <section className="checkout">
      <button className="back" onClick={onBack}>
        ← Showtimes
      </button>
      <h1>{movie.title}</h1>
      <p className="poster-meta">
        {WHEN.format(new Date(showtime.startsAt))} · screen {showtime.screen}
      </p>

      <label className="field">
        Tickets
        <div className="stepper">
          <button
            onClick={() => setTickets((t) => Math.max(1, t - 1))}
            aria-label="fewer tickets"
          >
            −
          </button>
          <span>{tickets}</span>
          <button
            onClick={() => setTickets((t) => Math.min(10, t + 1))}
            aria-label="more tickets"
          >
            +
          </button>
        </div>
      </label>

      {snackEligible && (
        <label className="field checkbox">
          <input
            type="checkbox"
            checked={snackBundle}
            onChange={(e) => setSnackBundle(e.target.checked)}
          />
          Add the snack bundle — large popcorn + two sodas, $9.00
        </label>
      )}

      <label className="field">
        Email for your tickets
        <input
          type="email"
          value={email}
          placeholder="you@example.com"
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      {quote && (
        <dl className="receipt">
          <div>
            <dt>
              {tickets} × {dollars(quote.perTicketCents)}
            </dt>
            <dd>{dollars(quote.ticketCents)}</dd>
          </div>
          {quote.weekendSurchargeCents > 0 && (
            <div className="fine">
              <dt>includes weekend surcharge</dt>
              <dd>{dollars(quote.weekendSurchargeCents)}</dd>
            </div>
          )}
          <div>
            <dt>
              Booking fee
              {quote.bookingFeeCents === 0 ? " (waived)" : ""}
            </dt>
            <dd>{dollars(quote.bookingFeeCents)}</dd>
          </div>
          {quote.bookingFeeCents > 0 && (
            <p className="nudge">
              Booking fee is waived at {waiverAt} tickets.
            </p>
          )}
          {quote.snackBundleCents > 0 && (
            <div>
              <dt>Snack bundle</dt>
              <dd>{dollars(quote.snackBundleCents)}</dd>
            </div>
          )}
          <div className="total">
            <dt>Total</dt>
            <dd>{dollars(quote.totalCents)}</dd>
          </div>
        </dl>
      )}

      {error && <p className="error">{error}</p>}

      <button
        className="primary"
        disabled={submitting || !email.includes("@")}
        onClick={submit}
      >
        {submitting ? "Placing order…" : "Buy tickets"}
      </button>
    </section>
  );
}
