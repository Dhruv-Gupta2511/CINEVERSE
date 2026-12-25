import { useEffect } from "react";

const IMG = "https://image.tmdb.org/t/p/";

export default function MovieModal({ movie, onClose }) {
  useEffect(() => {
    document.body.classList.toggle("no-scroll", Boolean(movie));
    return () => document.body.classList.remove("no-scroll");
  }, [movie]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const backdrop = movie?.backdrop_path ? `${IMG}w1280${movie.backdrop_path}` : "";

  return (
    <div
      id="modal"
      className="modal"
      hidden={!movie}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <button className="close" type="button" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <div id="modal-body">
          {movie && (
            <>
              <div
                className="modal-hero"
                style={backdrop ? { backgroundImage: `url('${backdrop}')` } : undefined}
              />
              <div className="modal-info">
                <h2>{movie.title}</h2>
                <p className="meta">
                  ★ {Number(movie.vote_average || 0).toFixed(1)} · {movie.release_date || "Unknown date"}
                </p>
                <p>{movie.overview || "No overview available."}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
