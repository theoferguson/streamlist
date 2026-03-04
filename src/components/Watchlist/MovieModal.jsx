import React, { useEffect } from "react";
import ServiceBadge from "../ServiceBadge";
import { ALL_SERVICES } from "../../store/slices/servicesSlice";
import { useAppSelector } from "../../hooks/redux";
import { selectOwnedServiceIds } from "../../store/slices/servicesSlice";

export default function MovieModal({ film, onClose }) {
  const ownedIds = useAppSelector(selectOwnedServiceIds);

  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const streaming = film.streaming || [];

  return (
    <div
      onClick={onClose}
      className="animate-fadeIn"
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)",
        display: "flex", alignItems: "center", justifyContent: "center",
        zIndex: 200, padding: 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-fadeUp"
        style={{
          background: "var(--bg-2)", border: "1px solid var(--border-2)",
          borderRadius: 8, maxWidth: 440, width: "100%", overflow: "hidden",
        }}
      >
        {/* Poster header */}
        <div style={{
          height: 100, background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
          display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
        }}>
          {film.poster && (
            <img src={film.poster} alt={film.title}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          )}
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)" }} />
        </div>

        <div style={{ padding: 24 }}>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 22, color: "#f0f0f0", fontWeight: 400 }}>
            {film.title}
          </h2>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4, marginBottom: 16 }}>
            {film.year}
            {film.userRating && ` · ★ ${film.userRating} your rating`}
          </p>

          <p style={{ fontSize: 9, color: "var(--text-faint)", letterSpacing: "3px", textTransform: "uppercase", marginBottom: 10 }}>
            Where to Watch
          </p>

          {streaming.length === 0 ? (
            <p style={{ fontSize: 12, color: "var(--text-muted)", padding: "12px 0" }}>
              Not currently available for streaming.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {streaming.map((s) => {
                const svc = ALL_SERVICES.find((sv) => sv.id === s.serviceId);
                const owned = ownedIds.includes(s.serviceId);
                return (
                  <a
                    key={s.serviceId}
                    href={s.link || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex", alignItems: "center", gap: 12, textDecoration: "none",
                      background: "var(--bg-3)", border: `1px solid ${owned ? "var(--gold-dim)" : "var(--border)"}`,
                      padding: "10px 14px", borderRadius: 4, transition: "border-color 0.15s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = owned ? "var(--gold)" : "var(--border-2)")}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = owned ? "var(--gold-dim)" : "var(--border)")}
                  >
                    <ServiceBadge serviceId={s.serviceId} owned={owned} size="lg" />
                    <div>
                      <p style={{ fontSize: 12, color: owned ? "var(--gold)" : "var(--text-dim)" }}>
                        {svc?.name || s.serviceName}
                      </p>
                      <p style={{ fontSize: 9, color: "var(--text-faint)", marginTop: 2 }}>
                        {owned ? "included in your plan · " : ""}{s.type}
                        {s.link ? " · watch now ↗" : ""}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          )}

          <button
            onClick={onClose}
            style={{
              marginTop: 20, width: "100%", background: "transparent",
              border: "1px solid var(--border)", borderRadius: 3, color: "var(--text-muted)",
              padding: 10, fontSize: 10, letterSpacing: "2px", textTransform: "uppercase",
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
