import React from "react";
import ServiceBadge from "../ServiceBadge";
import { useAppSelector } from "../../hooks/redux";
import { selectOwnedServiceIds } from "../../store/slices/servicesSlice";

export default function RecommendationCard({ rec }) {
  const ownedIds = useAppSelector(selectOwnedServiceIds);

  return (
    <div
      style={{
        background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: 8,
        padding: 16, display: "flex", flexDirection: "column", gap: 10,
        transition: "border-color 0.2s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--gold-dim)")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <p style={{ fontFamily: "var(--font-serif)", fontSize: 15, color: "#f0f0f0", lineHeight: 1.3 }}>
            {rec.title}
          </p>
          <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>
            {rec.year} · {rec.director}
          </p>
        </div>
        <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
          {(rec.streaming || []).map((id) => (
            <ServiceBadge key={id} serviceId={id} owned={ownedIds.includes(id)} />
          ))}
        </div>
      </div>

      <p style={{ fontSize: 12, color: "var(--text-dim)", lineHeight: 1.6 }}>{rec.reason}</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {(rec.tags || []).map((tag) => (
          <span key={tag} style={{
            fontSize: 9, color: "#c9a84c88", border: "1px solid #c9a84c22",
            padding: "2px 7px", borderRadius: 2, textTransform: "uppercase", letterSpacing: "0.5px",
          }}>
            {tag}
          </span>
        ))}
        {(rec.genres || []).map((g) => (
          <span key={g} style={{
            fontSize: 9, color: "var(--text-faint)", border: "1px solid var(--border)",
            padding: "2px 7px", borderRadius: 2, textTransform: "uppercase", letterSpacing: "0.5px",
          }}>
            {g}
          </span>
        ))}
      </div>
    </div>
  );
}
