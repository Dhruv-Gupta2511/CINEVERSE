import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MovieCard from "./components/MovieCard.jsx";
import MovieModal from "./components/MovieModal.jsx";

function sortedList(list, mode) {
  let copy = [...list];
  if (mode === "rating") {
    copy = copy.filter((m) => m.vote_count > 50).sort((a, b) => b.vote_average - a.vote_average);
  }
  if (mode === "newest") {
    copy.sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""));
  }
  return copy;
}

export default function App() {
  const [movies, setMovies] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [showFavsOnly, setShowFavsOnly] = useState(false);
  const [sortMode, setSortMode] = useState("popularity");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);

  const debounceRef = useRef(null);
  const isFirstRender = useRef(true);

  const fetchMovies = useCallback(async (searchQuery = "") => {
    setLoading(true);
    setError("");
    try {
      const endpoint = searchQuery
        ? `/api/movies?query=${encodeURIComponent(searchQuery)}`
        : "/api/movies";
      const res = await fetch(endpoint);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setMovies(data.results || []);
    } catch (err) {
      const msg =
        err?.message && err.message !== "Failed to fetch"
          ? `Couldn't load movies: ${err.message}`
          : "Couldn't load movies. Check your connection.";
      setError(msg);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFavorites = useCallback(async () => {
    try {
      const res = await fetch("/api/favorites");
      if (!res.ok) return;
      const data = await res.json();
      setFavorites(data.favorites || []);
    } catch {
      // Keep browsing functional if favorites DB is unavailable
    }
  }, []);

  useEffect(() => {
    fetchMovies("");
    fetchFavorites();
  }, [fetchMovies, fetchFavorites]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setShowFavsOnly(false);
      fetchMovies(query.trim());
    }, 400);

    return () => clearTimeout(debounceRef.current);
  }, [query, fetchMovies]);

  function handleSubmit(e) {
    e.preventDefault();
    clearTimeout(debounceRef.current);
    setShowFavsOnly(false);
    fetchMovies(query.trim());
  }

  const favIds = useMemo(() => new Set(favorites.map((m) => m.id)), [favorites]);

  async function handleToggleFav(movie) {
    const exists = favIds.has(movie.id);
    const previous = favorites;

    if (exists) {
      setFavorites((curr) => curr.filter((m) => m.id !== movie.id));
    } else {
      setFavorites((curr) => [movie, ...curr]);
    }

    try {
      const res = exists
        ? await fetch(`/api/favorites/${movie.id}`, { method: "DELETE" })
        : await fetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(movie),
          });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to update favorites");
      }
    } catch (err) {
      setFavorites(previous);
      if (showFavsOnly) {
        setError(err.message || "Couldn't update favorites.");
      }
    }
  }

  const visibleMovies = useMemo(() => {
    const source = showFavsOnly ? favorites : movies;
    return sortedList(source, sortMode);
  }, [showFavsOnly, favorites, movies, sortMode]);

  return (
    <>
      <header className="topnav">
        <a
          className="logo"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setShowFavsOnly(false);
            if (query) {
              setQuery("");
            } else {
              fetchMovies("");
            }
          }}
        >
          Cine<span>Verse</span>
        </a>
        <form id="form" role="search" onSubmit={handleSubmit}>
          <input
            type="search"
            id="query"
            placeholder="Search movies…"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
      </header>

      <section className="hero">
        <h1>
          Discover <span>what's trending</span>
        </h1>
        <p>Browse, search and save your favourite films.</p>
      </section>

      <div className="toolbar">
        <select
          id="sort"
          aria-label="Sort movies"
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value)}
        >
          <option value="popularity">Sort: Popularity</option>
          <option value="rating">Sort: Top rated</option>
          <option value="newest">Sort: Newest</option>
        </select>
        <button
          id="favToggle"
          className={`fav-toggle ${showFavsOnly ? "active" : ""}`}
          type="button"
          onClick={() => setShowFavsOnly((prev) => !prev)}
        >
          ♥ Favorites
        </button>
      </div>

      <main id="section" className="grid">
        {loading && !showFavsOnly ? (
          <p className="status">Loading…</p>
        ) : error && !showFavsOnly ? (
          <p className="status">{error}</p>
        ) : !visibleMovies.length ? (
          <p className="status">
            {showFavsOnly ? "No favorites yet. Hit ♥ on a movie." : "No movies found."}
          </p>
        ) : (
          visibleMovies.map((movie, index) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              index={index}
              isFav={favIds.has(movie.id)}
              onToggleFav={handleToggleFav}
              onOpen={setSelectedMovie}
            />
          ))
        )}
      </main>

      <MovieModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
    </>
  );
}
