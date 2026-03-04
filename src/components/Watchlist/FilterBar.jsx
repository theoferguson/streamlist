import React from "react";
import { useAppDispatch, useAppSelector } from "../../hooks/redux";
import { setFilter, setSearchQuery, selectFilter, selectSearchQuery, selectFilteredFilms } from "../../store/slices/watchlistSlice";

const FILTERS = [
  { id: "all",         label: "All" },
  { id: "owned",       label: "My Services" },
  { id: "streaming",   label: "Streaming" },
  { id: "unavailable", label: "Not Streaming" },
];

export default function FilterBar() {
  const dispatch = useAppDispatch();
  const filter = useAppSelector(selectFilter);
  const searchQuery = useAppSelector(selectSearchQuery);
  const filtered = useAppSelector(selectFilteredFilms);

  return (
    <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
      <input
        value={searchQuery}
        onChange={(e) => dispatch(setSearchQuery(e.target.value))}
        placeholder="search films..."
        style={{
          background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: 3,
          color: "var(--text)", padding: "8px 12px", fontSize: 12, outline: "none", width: 200,
        }}
        onFocus={(e) => (e.target.style.borderColor = "var(--gold-dim)")}
        onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
      />
      <div style={{ display: "flex", gap: 4 }}>
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => dispatch(setFilter(f.id))}
            style={{
              background: filter === f.id ? "#161616" : "transparent",
              color: filter === f.id ? "var(--gold)" : "var(--text-muted)",
              border: `1px solid ${filter === f.id ? "var(--border-2)" : "transparent"}`,
              borderRadius: 3, padding: "6px 10px", fontSize: 9,
              letterSpacing: "2px", textTransform: "uppercase",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>
      <span style={{ fontSize: 10, color: "var(--text-faint)", marginLeft: "auto" }}>
        {filtered.length} films
      </span>
    </div>
  );
}
