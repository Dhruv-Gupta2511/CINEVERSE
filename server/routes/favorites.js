import { Router } from "express";
import mongoose from "mongoose";
import Favorite from "../models/Favorite.js";

const router = Router();

function toMovieDto(doc) {
  return {
    id: doc.movieId,
    title: doc.title,
    poster_path: doc.poster_path,
    backdrop_path: doc.backdrop_path,
    vote_average: doc.vote_average,
    vote_count: doc.vote_count,
    release_date: doc.release_date,
    overview: doc.overview,
  };
}

function requireDb(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      error: "Database not connected. Set MONGODB_URI to enable persistent favorites.",
    });
  }
  return next();
}

router.use(requireDb);

router.get("/", async (_req, res) => {
  try {
    const docs = await Favorite.find().sort({ createdAt: -1 }).lean();
    return res.json({ favorites: docs.map(toMovieDto) });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to load favorites." });
  }
});

router.post("/", async (req, res) => {
  const movieId = Number(req.body?.id ?? req.body?.movieId);
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";

  if (!Number.isFinite(movieId) || !title) {
    return res.status(400).json({ error: "Valid movie id and title are required." });
  }

  try {
    const doc = await Favorite.findOneAndUpdate(
      { movieId },
      {
        movieId,
        title,
        poster_path: req.body.poster_path ?? null,
        backdrop_path: req.body.backdrop_path ?? null,
        vote_average: Number(req.body.vote_average) || 0,
        vote_count: Number(req.body.vote_count) || 0,
        release_date: req.body.release_date || "",
        overview: req.body.overview || "",
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    return res.status(201).json({ favorite: toMovieDto(doc) });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to save favorite." });
  }
});

router.delete("/:movieId", async (req, res) => {
  const movieId = Number(req.params.movieId);
  if (!Number.isFinite(movieId)) {
    return res.status(400).json({ error: "Invalid movieId." });
  }

  try {
    await Favorite.deleteOne({ movieId });
    return res.json({ deleted: true, movieId });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to remove favorite." });
  }
});

export default router;
