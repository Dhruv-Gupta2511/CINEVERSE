import { useRef } from "react";

const IMG = "https://image.tmdb.org/t/p/";

export default function MovieCard({ movie, index, isFav, onToggleFav, onOpen }) {
  const cardRef = useRef(null);
  const posterRef = useRef(null);

  const poster = movie.poster_path ? `${IMG}w500${movie.poster_path}` : "";
  const rating = Number(movie.vote_average || 0).toFixed(1);
  const year = (movie.release_date || "").slice(0, 4) || "—";
  const overview = (movie.overview || "No overview available.").slice(0, 140);

  function handleMouseMove(e) {
    const card = cardRef.current;
    const posterEl = posterRef.current;
    if (!card || !posterEl) return;

    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateY(-6px)`;
    posterEl.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    posterEl.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  }

  function handleMouseLeave() {
    if (cardRef.current) {
      cardRef.current.style.transform = "";
    }
  }

  return (
    <article
      ref={cardRef}
      className="card"
      style={{ animationDelay: `${Math.min(index, 20) * 40}ms` }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={posterRef}
        className={`poster ${poster ? "" : "no-poster"}`}
        onClick={() => onOpen(movie)}
      >
        {poster ? (
          <img loading="lazy" src={poster} alt={movie.title} />
        ) : (
          <span>{movie.title}</span>
        )}
        <span className="rating">★ {rating}</span>
        <button
          className={`fav ${isFav ? "on" : ""}`}
          type="button"
          aria-label="Toggle favorite"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFav(movie);
          }}
        >
          ♥
        </button>
        <div className="overlay">{overview}…</div>
      </div>
      <h3>{movie.title}</h3>
      <small>{year}</small>
    </article>
  );
}
