import React from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/redux";
import { selectDisplayName, disconnect } from "../../store/slices/userSlice";
import { setActiveTab, selectActiveTab, clearWatchlist } from "../../store/slices/watchlistSlice";
import { clearRecommendations } from "../../store/slices/recommendationsSlice";

const TABS = [
  { id: "watchlist", label: "Watchlist" },
  { id: "recommendations", label: "For You" },
];

export default function Header() {
  const dispatch = useAppDispatch();
  const displayName = useAppSelector(selectDisplayName);
  const activeTab = useAppSelector(selectActiveTab);

  const handleDisconnect = () => {
    dispatch(clearWatchlist());
    dispatch(clearRecommendations());
    dispatch(disconnect());
  };

  return (
    <header style={{
      borderBottom: "1px solid var(--border)", padding: "14px 24px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      flexShrink: 0, background: "var(--bg)",
      position: "sticky", top: 0, zIndex: 100,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 11, color: "var(--gold)", letterSpacing: "4px" }}>◈ STREAMLIST</span>
        <span style={{ color: "var(--text-faint)" }}>|</span>
        <span style={{ color: "var(--text)", fontWeight: 500 }}>{displayName}</span>
      </div>

      <div style={{ display: "flex", gap: 6 }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => dispatch(setActiveTab(tab.id))}
            style={{
              background: activeTab === tab.id ? "var(--gold)" : "transparent",
              color: activeTab === tab.id ? "#000" : "var(--text-muted)",
              border: `1px solid ${activeTab === tab.id ? "var(--gold)" : "var(--border-2)"}`,
              borderRadius: 3, padding: "6px 14px", fontSize: 10,
              letterSpacing: "2px", textTransform: "uppercase", transition: "all 0.15s",
            }}
          >
            {tab.label}
          </button>
        ))}
        <button
          onClick={handleDisconnect}
          title="Disconnect account"
          style={{
            background: "transparent", border: "1px solid var(--border)", color: "var(--text-faint)",
            borderRadius: 3, padding: "6px 10px", fontSize: 10, letterSpacing: "1px",
            marginLeft: 4, transition: "all 0.15s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-dim)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-faint)"; }}
        >
          ⏏
        </button>
      </div>
    </header>
  );
}
