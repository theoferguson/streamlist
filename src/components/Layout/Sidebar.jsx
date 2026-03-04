import React from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/redux";
import { toggleService, selectServicesWithCounts } from "../../store/slices/servicesSlice";
import { selectWatchlistStats } from "../../store/slices/watchlistSlice";

export default function Sidebar() {
  const dispatch = useAppDispatch();
  const services = useAppSelector(selectServicesWithCounts);
  const stats = useAppSelector(selectWatchlistStats);

  return (
    <aside style={{
      width: 220, borderRight: "1px solid var(--border)", padding: "20px 16px",
      flexShrink: 0, overflowY: "auto", display: "flex", flexDirection: "column", gap: 24,
    }}>
      {/* Services */}
      <section>
        <p style={{ fontSize: 9, color: "var(--text-faint)", letterSpacing: "3px", textTransform: "uppercase", marginBottom: 12 }}>
          Your Services
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {services.map((svc) => (
            <button
              key={svc.id}
              onClick={() => dispatch(toggleService(svc.id))}
              style={{
                display: "flex", alignItems: "center", gap: 10, width: "100%",
                background: svc.owned ? "var(--bg-3)" : "transparent",
                border: `1px solid ${svc.owned ? "var(--border-2)" : "transparent"}`,
                borderRadius: 4, padding: "8px 10px", transition: "all 0.15s", textAlign: "left",
              }}
            >
              <span style={{
                width: 22, height: 22, borderRadius: 4, fontSize: 10, fontWeight: "bold",
                display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                background: svc.owned ? svc.color : "#1a1a1a",
                color: svc.owned ? (svc.color === "#e8e8e8" ? "#000" : "#fff") : "var(--text-faint)",
                border: `1px solid ${svc.owned ? svc.color : "var(--border)"}`,
                transition: "all 0.15s",
              }}>
                {svc.logo}
              </span>
              <span style={{ fontSize: 11, color: svc.owned ? "var(--text)" : "var(--text-muted)", flex: 1 }}>
                {svc.name}
              </span>
              <span style={{ fontSize: 9, color: svc.owned ? "var(--text-dim)" : "var(--text-faint)" }}>
                {svc.filmCount}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section>
        <p style={{ fontSize: 9, color: "var(--text-faint)", letterSpacing: "3px", textTransform: "uppercase", marginBottom: 12 }}>
          Watchlist Stats
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { label: "Total saved",        val: stats.total },
            { label: "On your services",   val: stats.onOwnedServices, accent: true },
            { label: "Streaming anywhere", val: stats.streamingAnywhere },
            { label: "Not streaming",      val: stats.notStreaming },
          ].map((row) => (
            <div key={row.label} style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{row.label}</span>
              <span style={{ fontSize: 10, fontWeight: row.accent ? 600 : 400, color: row.accent ? "var(--gold)" : "var(--text-dim)" }}>
                {row.val}
              </span>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
