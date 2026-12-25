# CineVerse

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) movie discovery web application powered by [The Movie Database (TMDB)](https://www.themoviedb.org/) API.

## Features

- **Discover Popular Movies:** Loads trending popular films (`discover/movie`) via an Express API proxy.
- **Live Search:** Debounced search bar (400 ms) and form submission querying TMDB's `/search/movie` endpoint.
- **Sort & Filter:**
  - Sort movies by **Popularity**, **Top rated** (`vote_count > 50`), or **Newest** release date.
  - Bookmark favorite movies with `♥` — persisted in **MongoDB** — and toggle the **♥ Favorites** view.
- **Interactive UI:**
  - Responsive CSS Grid layout with poster cards, rating badges, and hover overview previews.
  - 3D cursor-tilt and glare effect on cards, with `prefers-reduced-motion` accessibility support.
  - Detail modal displaying each film's backdrop, rating, release date, and full overview (closable via `×`, backdrop click, or `Escape`).

## Tech Stack

- **Frontend:** React 18, Vite, CSS3 (`client/`)
- **Backend:** Node.js, Express.js (`server/`)
- **Database:** MongoDB with Mongoose (`server/models/Favorite.js`)
- **External API:** TMDB API v3

## Project Structure

```text
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── MovieCard.jsx
│   │   │   └── MovieModal.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                  # Node.js + Express.js backend
│   ├── models/
│   │   └── Favorite.js
│   ├── routes/
│   │   ├── favorites.js
│   │   └── movies.js
│   └── index.js
├── .env.example
├── package.json
└── README.md
```

## Environment Variables

Create a `.env` file in the root directory (or configure these in Render):

| Variable | Description |
| --- | --- |
| `TMDB_API_KEY` | Your TMDB v3 API key |
| `MONGODB_URI` | MongoDB connection string (e.g. MongoDB Atlas URI) |
| `PORT` | Server port (defaults to `5000` locally; provided automatically by Render) |

## Local Development

1. **Install dependencies and build:**
   ```bash
   npm install
   npm run build
   ```
2. **Run in production mode:**
   ```bash
   npm start
   ```
3. **Or run backend & frontend dev servers separately:**
   ```bash
   npm run dev:server
   npm run dev:client
   ```

## Deploying on Render (Web Service)

- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `TMDB_API_KEY`
  - `MONGODB_URI`

## Acknowledgments

- Movie data and imagery provided by [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
