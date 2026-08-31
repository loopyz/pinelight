import { useState } from "react";

import type { Movie, Order, Showtime } from "./api";
import Checkout from "./pages/Checkout";
import Confirmation from "./pages/Confirmation";
import MovieDetail from "./pages/MovieDetail";
import NowShowing from "./pages/NowShowing";

type View =
  | { name: "home" }
  | { name: "movie"; movieId: string }
  | { name: "checkout"; movie: Movie; showtime: Showtime }
  | { name: "confirmed"; movie: Movie; showtime: Showtime; order: Order };

export default function App() {
  const [view, setView] = useState<View>({ name: "home" });

  return (
    <div className="shell">
      <header className="masthead">
        <button className="wordmark" onClick={() => setView({ name: "home" })}>
          Pinelight <span>Cinema</span>
        </button>
        <p className="strap">Three screens. No ads before the trailers.</p>
      </header>

      <main>
        {view.name === "home" && (
          <NowShowing
            onPick={(movieId) => setView({ name: "movie", movieId })}
          />
        )}
        {view.name === "movie" && (
          <MovieDetail
            movieId={view.movieId}
            onBack={() => setView({ name: "home" })}
            onPickShowtime={(movie, showtime) =>
              setView({ name: "checkout", movie, showtime })
            }
          />
        )}
        {view.name === "checkout" && (
          <Checkout
            movie={view.movie}
            showtime={view.showtime}
            onBack={() => setView({ name: "movie", movieId: view.movie.id })}
            onConfirmed={(order) =>
              setView({
                name: "confirmed",
                movie: view.movie,
                showtime: view.showtime,
                order,
              })
            }
          />
        )}
        {view.name === "confirmed" && (
          <Confirmation
            movie={view.movie}
            showtime={view.showtime}
            order={view.order}
            onDone={() => setView({ name: "home" })}
          />
        )}
      </main>

      <footer className="foot">
        <p>14 Alder Street · box office opens 30 minutes before first show</p>
      </footer>
    </div>
  );
}
