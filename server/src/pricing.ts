// Every price the customer sees is decided here, on the server. The SPA asks;
// it never computes.

export const MATINEE_CENTS = 1100; // shows starting before 5pm
export const EVENING_CENTS = 1650;

// Fri/Sat/Sun evening shows carry a surcharge — demand pricing, kept small so
// regulars don't feel punished.
export const WEEKEND_SURCHARGE_CENTS = 150;

// Flat per-order fee. Waived at four tickets so groups aren't nickel-and-dimed.
export const BOOKING_FEE_CENTS = 175;
export const BOOKING_FEE_WAIVER_MIN_TICKETS = 4;

// Popcorn + two sodas, offered at checkout once a party is two or more.
export const SNACK_BUNDLE_CENTS = 900;
export const SNACK_BUNDLE_MIN_TICKETS = 2;

export interface Showtime {
  id: string;
  movieId: string;
  startsAt: string; // ISO
  screen: number;
  seatsLeft: number;
}

export interface OrderQuote {
  ticketCents: number;
  perTicketCents: number;
  weekendSurchargeCents: number;
  bookingFeeCents: number;
  snackBundleCents: number;
  totalCents: number;
}

function isMatinee(startsAt: Date): boolean {
  return startsAt.getHours() < 17;
}

function isWeekend(startsAt: Date): boolean {
  const day = startsAt.getDay();
  return day === 0 || day === 5 || day === 6;
}

export function quoteOrder(
  showtime: Showtime,
  tickets: number,
  snackBundle: boolean,
): OrderQuote {
  const startsAt = new Date(showtime.startsAt);
  const base = isMatinee(startsAt) ? MATINEE_CENTS : EVENING_CENTS;
  const surchargePer =
    !isMatinee(startsAt) && isWeekend(startsAt) ? WEEKEND_SURCHARGE_CENTS : 0;

  const perTicketCents = base + surchargePer;
  const ticketCents = perTicketCents * tickets;
  const weekendSurchargeCents = surchargePer * tickets;
  const bookingFeeCents =
    tickets >= BOOKING_FEE_WAIVER_MIN_TICKETS ? 0 : BOOKING_FEE_CENTS;
  const snackBundleCents =
    snackBundle && tickets >= SNACK_BUNDLE_MIN_TICKETS ? SNACK_BUNDLE_CENTS : 0;

  return {
    ticketCents,
    perTicketCents,
    weekendSurchargeCents,
    bookingFeeCents,
    snackBundleCents,
    totalCents: ticketCents + bookingFeeCents + snackBundleCents,
  };
}
