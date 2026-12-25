import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    movieId: { type: Number, required: true, unique: true, index: true },
    title: { type: String, required: true },
    poster_path: { type: String, default: null },
    backdrop_path: { type: String, default: null },
    vote_average: { type: Number, default: 0 },
    vote_count: { type: Number, default: 0 },
    release_date: { type: String, default: "" },
    overview: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Favorite", favoriteSchema);
