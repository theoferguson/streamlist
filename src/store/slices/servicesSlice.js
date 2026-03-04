import { createSlice, createSelector } from "@reduxjs/toolkit";

export const ALL_SERVICES = [
  { id: "netflix",   name: "Netflix",     color: "#E50914", logo: "N" },
  { id: "hulu",      name: "Hulu",        color: "#1CE783", logo: "h" },
  { id: "hbo",       name: "Max",         color: "#5822B4", logo: "M" },
  { id: "prime",     name: "Prime Video", color: "#00A8E1", logo: "p" },
  { id: "apple",     name: "Apple TV+",   color: "#e8e8e8", logo: "✦" },
  { id: "disney",    name: "Disney+",     color: "#113CCF", logo: "D" },
  { id: "peacock",   name: "Peacock",     color: "#FF4800", logo: "P" },
  { id: "paramount", name: "Paramount+",  color: "#0064FF", logo: "+" },
];

const STORAGE_KEY = "streamlist_owned_services";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return ["netflix", "prime", "hulu"]; // sensible defaults
}

function saveToStorage(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {}
}

const servicesSlice = createSlice({
  name: "services",
  initialState: {
    ownedIds: loadFromStorage(),
  },
  reducers: {
    toggleService(state, action) {
      const id = action.payload;
      if (state.ownedIds.includes(id)) {
        state.ownedIds = state.ownedIds.filter((s) => s !== id);
      } else {
        state.ownedIds.push(id);
      }
      saveToStorage(state.ownedIds);
    },
    setServices(state, action) {
      state.ownedIds = action.payload;
      saveToStorage(state.ownedIds);
    },
  },
});

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectOwnedServiceIds = (state) => state.services.ownedIds;

export const selectServicesWithCounts = createSelector(
  [(state) => state.watchlist.streamingMap, selectOwnedServiceIds],
  (streamingMap, ownedIds) => {
    const countMap = {};
    Object.values(streamingMap).forEach((options) => {
      options.forEach((o) => {
        countMap[o.serviceId] = (countMap[o.serviceId] || 0) + 1;
      });
    });

    return ALL_SERVICES.map((svc) => ({
      ...svc,
      owned: ownedIds.includes(svc.id),
      filmCount: countMap[svc.id] || 0,
    }));
  }
);

export const { toggleService, setServices } = servicesSlice.actions;
export default servicesSlice.reducer;
