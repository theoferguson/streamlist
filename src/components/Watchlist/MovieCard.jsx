import React from "react";
import ServiceBadge from "../ServiceBadge";
import { useAppSelector } from "../../hooks/redux";
import { selectOwnedServiceIds } from "../../store/slices/servicesSlice";

const POSTER_BG = [
  "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
  "linear-gradient(135deg, #0f3460 0%, #533483 100%)",
  "linear-gradient(135deg, #2d1b33 0%, #11001c 100%)",
  "linear-gradient(135deg, #1b4332 0%, #081c15 100%)",
  "linear-gradient(135deg, #3d0000 0%, #1a0000 100%)",
];

function hashTitle(title = "") {
  return title.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
}

export default function MovieCard({ film, onClick }) {
  const ownedIds = useAppSelector(selectOwnedServiceIds);
  const streaming = film.streaming || [];
  const ownedStreaming = streaming.filter((s) => ownedIds.includes(s.serviceId));
  const otherStreaming = streaming.filter((s) => !ownedIds.includes(s.serviceId));
  const isAvailable = streaming.length > 0;
  const bg = POSTER_BG[hashTitle(film.title) % POSTER_BG.length];

  return (
    <div
      onClick={() => onClick(film)}
      style={{
        background: "var(--bg-3)", border: "1px solid var(--border)", borderRadius: 8,
        overflow: "hidden", cursor: "pointer", transition: "all 0.2s",
        display: "flex", flexDirection: "column",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--gold-dim)";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.5)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      {/* Poster placeholder */}
      <div style={{ height: 140, background: bg, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        {film.poster
          ? <img src={film.poster} alt={film.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <span style={{ fontSize: 11, color: "#333", letterSpacing: "2px", textTransform: "uppercase" }}>
              {film.title?.slice(0, 2).toUpperCase()}
            </span>
        }
        {!isAvailable && (
          <div style={{
            position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{
              color: "#555", fontSize: 9, textTransform: "uppercase", letterSpacing: "2px",
              border: "1px solid #333", padding: "2px 8px", borderRadius: 2,
            }}>Not Streaming</span>
          </div>
        )}
        {ownedStreaming.length > 0 && (
          <div style={{
            position: "absolute", top: 8, right: 8, background: "var(--gold)", color: "#000",
            fontSize: 8, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px",
            padding: "2px 6px", borderRadius: 2,
          }}>
            YOUR SERVICES
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: "10px 12px 12px", flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#e8e8e8", lineHeight: 1.3, fontFamily: "var(--font-serif)" }}>
            {film.title}
          </p>
          <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>
            {film.year}
          </p>
        </div>
        {film.userRating && (
          <span style={{ color: "var(--gold)", fontSize: 11 }}>
            {"★".repeat(Math.round(film.userRating))} {film.userRating}
          </span>
        )}
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: "auto", paddingTop: 6 }}>
          {ownedStreaming.map((s) => <ServiceBadge key={s.serviceId} serviceId={s.serviceId} owned={true} />)}
          {otherStreaming.map((s) => <ServiceBadge key={s.serviceId} serviceId={s.serviceId} owned={false} />)}
          {!isAvailable && <span style={{ fontSize: 10, color: "var(--text-faint)" }}>—</span>}
        </div>
      </div>
    </div>
  );
}
