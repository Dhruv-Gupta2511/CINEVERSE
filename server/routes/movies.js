import { Router } from "express";

const router = Router();
const TMDB_BASE = "https://api.themoviedb.org/3";

router.get("/", async (req, res) => {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "TMDB_API_KEY is not configured on the server." });
  }

  const query = typeof req.query.query === "string" ? req.query.query.trim() : "";
  const requestedPages = Number.parseInt(req.query.pages, 10);
  const pages = Number.isFinite(requestedPages) ? Math.min(Math.max(requestedPages, 1), 5) : 2;

  const baseUrl = query
    ? `${TMDB_BASE}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}`
    : `${TMDB_BASE}/discover/movie?sort_by=popularity.desc&include_adult=false&api_key=${apiKey}`;

  try {
    const requests = [];
    for (let p = 1; p <= pages; p++) {
      requests.push(
        fetch(`${baseUrl}&page=${p}`).then(async (r) => {
          const data = await r.json().catch(() => ({}));
          if (!r.ok) {
            const err = new Error(data.status_message || `TMDB request failed (${r.status})`);
            err.status = r.status;
            throw err;
          }
          return data;
        })
      );
    }

    const responses = await Promise.all(requests);
    const results = responses.flatMap((d) => d.results || []);
    return res.json({ results });
  } catch (err) {
    const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 502;
    return res.status(status).json({ error: err.message || "Failed to fetch movies from TMDB." });
  }
});

export default router;
