import React from "react";
import { ALL_SERVICES } from "../store/slices/servicesSlice";

export default function ServiceBadge({ serviceId, owned = false, size = "sm" }) {
  const svc = ALL_SERVICES.find((s) => s.id === serviceId);
  if (!svc) return null;

  const dim = size === "sm" ? 22 : 30;
  const fs = size === "sm" ? 10 : 13;

  return (
    <span
      title={svc.name}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        width: dim, height: dim, borderRadius: 4, flexShrink: 0,
        background: owned ? svc.color : "#1a1a1a",
        color: owned ? (svc.color === "#e8e8e8" ? "#000" : "#fff") : "var(--text-faint)",
        fontSize: fs, fontWeight: "bold",
        border: `1px solid ${owned ? svc.color : "var(--border)"}`,
        transition: "all 0.15s",
      }}
    >
      {svc.logo}
    </span>
  );
}
