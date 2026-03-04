import React, { useState } from "react";
import { useAppSelector } from "../hooks/redux";
import { selectFilteredFilms, selectStreamingStatus } from "../store/slices/watchlistSlice";
import FilterBar from "../components/Watchlist/FilterBar";
import MovieCard from "../components/Watchlist/MovieCard";
import MovieModal from "../components/Watchlist/MovieModal";

export default function WatchlistPage() {
  const films = useAppSelector(selectFilteredFilms);
  const streamingStatus = useAppSelector(selectStreamingStatus);
  const [selectedFilm, setSelectedFilm] = useState(null);

  return (
    <div className="animate-fadeUp">
      <FilterBar />

      {streamingStatus === "loading" && (
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <span className="spinner" style={{ width: 12, height: 12, borderWidth: 1 }} />
          Checking streaming availability...
        </div>
      )}

      {films.length === 0 ? (
        <div style={{ textAlign: "center", color: "var(--text-faint)", padding: "80px 0", fontSize: 12 }}>
          No films match this filter.
        </div>
      ) : (
        <div className="movie-grid">
          {films.map((film, i) => (
            <div key={film.id || film.title} style={{ animation: `fadeUp 0.3s ease ${i * 0.025}s both` }}>
              <MovieCard film={film} onClick={setSelectedFilm} />
            </div>
          ))}
        </div>
      )}

      {selectedFilm && (
        <MovieModal film={selectedFilm} onClose={() => setSelectedFilm(null)} />
      )}
    </div>
  );
}
