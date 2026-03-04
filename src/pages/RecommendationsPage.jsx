import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/redux";
import {
  fetchRecommendations,
  selectRecommendationItems,
  selectRecommendationStatus,
  selectRecommendations,
} from "../store/slices/recommendationsSlice";
import RecommendationCard from "../components/Recommendations/RecommendationCard";

export default function RecommendationsPage() {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector(selectRecommendations);
  const items = useAppSelector(selectRecommendationItems);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchRecommendations());
    }
  }, [status]);

  return (
    <div className="animate-fadeUp">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 26, color: "#f0f0f0", fontWeight: 400 }}>
            Recommended For You
          </h2>
          <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
            Based on your Letterboxd taste · filtered to your streaming services
          </p>
        </div>
        <button
          onClick={() => dispatch(fetchRecommendations())}
          disabled={status === "loading"}
          style={{
            background: "transparent", border: "1px solid var(--border-2)", borderRadius: 3,
            color: status === "loading" ? "var(--text-faint)" : "var(--text-muted)",
            padding: "8px 14px", fontSize: 9, letterSpacing: "2px", textTransform: "uppercase",
            cursor: status === "loading" ? "not-allowed" : "pointer",
          }}
        >
          {status === "loading" ? "···" : "↻ Refresh"}
        </button>
      </div>

      {/* Loading */}
      {status === "loading" && (
        <div style={{ textAlign: "center", padding: "80px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div className="spinner" />
          <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Analysing your taste profile...</p>
        </div>
      )}

      {/* Error */}
      {status === "error" && (
        <div style={{
          color: "#c94c4c", fontSize: 12, padding: 16,
          border: "1px solid #2a1111", borderRadius: 4, background: "#110808",
        }}>
          {error}
        </div>
      )}

      {/* Results */}
      {status === "done" && (
        <div className="rec-grid">
          {items.map((rec, i) => (
            <div key={`${rec.title}-${i}`} style={{ animation: `fadeUp 0.3s ease ${i * 0.07}s both` }}>
              <RecommendationCard rec={rec} />
            </div>
          ))}
          {items.length === 0 && (
            <p style={{ color: "var(--text-muted)", fontSize: 12 }}>No recommendations returned. Try refreshing.</p>
          )}
        </div>
      )}
    </div>
  );
}
