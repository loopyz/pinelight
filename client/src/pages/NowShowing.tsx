import { useEffect, useState } from "react";

import { fetchMovies, type Movie } from "../api";

export default function NowShowing({
  onPick,
}: {
  onPick: (movieId: string) => void;
}) {
  const [movies, setMovies] = useState<Movie[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMovies()
      .then((d) => setMovies(d.movies))
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!movies) return <p className="muted">Loading this week…</p>;

  return (
    <section>
      <h1>Now showing</h1>
      <ul className="poster-grid">
        {movies.map((m) => (
          <li key={m.id}>
            <button className="poster" onClick={() => onPick(m.id)}>
              <span
                className="poster-art"
                style={{ background: m.accent }}
                aria-hidden
              >
                {m.title
                  .split(" ")
                  .map((w) => w[0])
                  .join("")}
              </span>
              <span className="poster-title">{m.title}</span>
              <span className="poster-meta">
                {m.director} · {m.runtimeMin} min · {m.rating}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
