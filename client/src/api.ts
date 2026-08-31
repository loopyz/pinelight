export interface Movie {
  id: string;
  title: string;
  director: string;
  runtimeMin: number;
  rating: string;
  synopsis: string;
  accent: string;
}

export interface Showtime {
  id: string;
  movieId: string;
  startsAt: string;
  screen: number;
  seatsLeft: number;
}

export interface Quote {
  ticketCents: number;
  perTicketCents: number;
  weekendSurchargeCents: number;
  bookingFeeCents: number;
  snackBundleCents: number;
  totalCents: number;
}

export interface Order {
  id: string;
  showtimeId: string;
  tickets: number;
  snackBundle: boolean;
  totalCents: number;
  createdAt: string;
}

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error ?? `request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function fetchMovies(): Promise<{ movies: Movie[] }> {
  return fetch("/api/movies").then((r) => json(r));
}

export function fetchShowtimes(
  movieId: string,
): Promise<{ movie: Movie; showtimes: Showtime[] }> {
  return fetch(`/api/movies/${movieId}/showtimes`).then((r) => json(r));
}

export function fetchQuote(body: {
  showtimeId: string;
  tickets: number;
  snackBundle: boolean;
}): Promise<{
  quote: Quote;
  snackBundleEligible: boolean;
  bookingFeeWaiverAt: number;
}> {
  return fetch("/api/quote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => json(r));
}

export function placeOrder(body: {
  showtimeId: string;
  tickets: number;
  snackBundle: boolean;
  email: string;
  idempotencyKey: string;
}): Promise<{ order: Order; quote: Quote }> {
  return fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).then((r) => json(r));
}

export function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
