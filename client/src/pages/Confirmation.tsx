import { dollars, type Movie, type Order, type Showtime } from "../api";

const WHEN = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default function Confirmation({
  movie,
  showtime,
  order,
  onDone,
}: {
  movie: Movie;
  showtime: Showtime;
  order: Order;
  onDone: () => void;
}) {
  return (
    <section className="confirm">
      <p className="ticket-no">{order.id}</p>
      <h1>You&rsquo;re in.</h1>
      <p>
        {order.tickets} ticket{order.tickets === 1 ? "" : "s"} for{" "}
        <strong>{movie.title}</strong>
        <br />
        {WHEN.format(new Date(showtime.startsAt))} · screen {showtime.screen}
      </p>
      {order.snackBundle && <p>Snack bundle: pick it up at the counter.</p>}
      <p className="total-line">Paid {dollars(order.totalCents)}</p>
      <button className="primary" onClick={onDone}>
        Back to films
      </button>
    </section>
  );
}
