# CineVerse

A sleek, responsive movie discovery web application built with **HTML**, **CSS**, and **vanilla JavaScript**, powered by [The Movie Database (TMDB)](https://www.themoviedb.org/) API.

## Features

- **Discover Popular Movies:** Loads trending popular films (`discover/movie`) on startup across multiple pages.
- **Live Search:** Debounced search bar (400 ms) and form submission querying TMDB's `/search/movie` endpoint.
- **Sort & Filter:**
  - Sort loaded movies by **Popularity**, **Top rated** (`vote_count > 50`), or **Newest** release date.
  - Bookmark favorite movies with the `♥` button (persisted in `localStorage`) and toggle **♥ Favorites** view.
- **Interactive UI:**
  - Responsive CSS Grid layout with poster cards, rating badges, and hover overview previews.
  - 3D cursor-tilt and glare effect on cards, with `prefers-reduced-motion` accessibility support.
  - Detail modal displaying each film's backdrop, rating, release date, and full overview (closable via `×`, backdrop click, or `Escape`).
- **Clear Error Handling:** Displays TMDB API error messages or connection issues cleanly in the grid instead of failing silently.

## Tech Stack

- **HTML5** (`index.html`)
- **CSS3** (`styles.css` — CSS Grid, custom properties, glassmorphism header, 3D transforms)
- **Vanilla JavaScript** (`script.js` — Fetch API, `Promise.all`, `localStorage`)
- **TMDB API v3** & Google Fonts (`Poppins`)

## Project Structure

```text
├── index.html   # Page markup, search header, toolbar, movie grid, and modal
├── styles.css   # Dark theme styling, responsive grid, tilt/glare & modal animations
├── script.js    # TMDB API fetching, search, sorting, favorites, tilt & modal logic
└── README.md
```

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```

2. **Configure your TMDB API key:**
   - Create a free account on [TMDB](https://www.themoviedb.org/) and generate a v3 API key in **Settings → API**.
   - Open `script.js` and set `API_KEY`:
     ```js
     const API_KEY = "YOUR_TMDB_API_KEY";
     ```
   > **Note:** Since this is a purely client-side app, any API key in `script.js` is visible in browser requests. Avoid committing private secrets or paid keys to public repositories.

3. **Run locally:**
   - Open `index.html` directly in your browser, **or** start a local static server:
     ```bash
     # Python 3
     python -m http.server 5500
     ```
     Then visit `http://localhost:5500`.

## Acknowledgments

- Movie data and imagery provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
