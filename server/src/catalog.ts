import type { Showtime } from "./pricing.js";

export interface Movie {
  id: string;
  title: string;
  director: string;
  runtimeMin: number;
  rating: string;
  synopsis: string;
  accent: string; // poster tint the client renders
}

export const MOVIES: Movie[] = [
  {
    id: "hollow-tide",
    title: "The Hollow Tide",
    director: "Mara Okonkwo",
    runtimeMin: 118,
    rating: "PG-13",
    synopsis:
      "A lighthouse keeper's daughter maps a coastline that refuses to stay put. Shot on 16mm along the Maine coast.",
    accent: "#2f6f6a",
  },
  {
    id: "night-grocer",
    title: "Night Grocer",
    director: "Felix Aranda",
    runtimeMin: 96,
    rating: "R",
    synopsis:
      "A corner-store clerk inherits his uncle's ledger of debts owed and favors kept. Comedy, mostly.",
    accent: "#8a4b2d",
  },
  {
    id: "sixteen-frames",
    title: "Sixteen Frames",
    director: "Ada Lindqvist",
    runtimeMin: 132,
    rating: "PG",
    synopsis:
      "A restoration technician finds a missing reel from a film everyone agrees was never finished.",
    accent: "#4a4e7c",
  },
];

// A rolling week of showtimes, generated at boot so the demo always has
// upcoming shows. Seat counts are the live inventory — orders decrement them.
function buildShowtimes(): Showtime[] {
  const out: Showtime[] = [];
  const now = new Date();
  const slots = [13, 16, 19, 21]; // start hours
  for (let day = 0; day < 7; day++) {
    MOVIES.forEach((movie, mi) => {
      slots.forEach((hour, si) => {
        // Stagger so not every movie fills every slot every day.
        if ((day + mi + si) % 3 === 0) return;
        const startsAt = new Date(now);
        startsAt.setDate(now.getDate() + day);
        startsAt.setHours(hour, [0, 15, 30, 45][(mi + si) % 4], 0, 0);
        if (startsAt <= now) return;
        out.push({
          id: `${movie.id}-${day}-${hour}`,
          movieId: movie.id,
          startsAt: startsAt.toISOString(),
          screen: ((mi + si) % 3) + 1,
          seatsLeft: 48 - ((day * 7 + hour) % 23),
        });
      });
    });
  }
  return out;
}

export const SHOWTIMES: Showtime[] = buildShowtimes();
