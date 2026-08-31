import { useEffect, useState } from "react";

import { fetchShowtimes, type Movie, type Showtime } from "../api";

const DAY = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});
const TIME = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

export default function MovieDetail({
  movieId,
  onBack,
  onPickShowtime,
}: {
  movieId: string;
  onBack: () => void;
  onPickShowtime: (movie: Movie, showtime: Showtime) => void;
}) {
  const [data, setData] = useState<{
    movie: Movie;
    showtimes: Showtime[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchShowtimes(movieId)
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [movieId]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading showtimes…</p>;

  const { movie, showtimes } = data;
  const byDay = new Map<string, Showtime[]>();
  for (const s of showtimes) {
    const key = DAY.format(new Date(s.startsAt));
    byDay.set(key, [...(byDay.get(key) ?? []), s]);
  }

  return (
    <section>
      <button className="back" onClick={onBack}>
        ← All films
      </button>
      <div className="detail-head">
        <span
          className="poster-art large"
          style={{ background: movie.accent }}
          aria-hidden
        >
          {movie.title
            .split(" ")
            .map((w) => w[0])
            .join("")}
        </span>
        <div>
          <h1>{movie.title}</h1>
          <p className="poster-meta">
            {movie.director} · {movie.runtimeMin} min · {movie.rating}
          </p>
          <p className="synopsis">{movie.synopsis}</p>
        </div>
      </div>

      <h2>Showtimes</h2>
      {[...byDay.entries()].map(([day, shows]) => (
        <div className="day-row" key={day}>
          <h3>{day}</h3>
          <div className="chips">
            {shows.map((s) => (
              <button
                key={s.id}
                className="chip"
                disabled={s.seatsLeft === 0}
                onClick={() => onPickShowtime(movie, s)}
              >
                {TIME.format(new Date(s.startsAt))}
                <small>
                  {s.seatsLeft === 0
                    ? "sold out"
                    : s.seatsLeft <= 8
                      ? `${s.seatsLeft} left`
                      : `screen ${s.screen}`}
                </small>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
