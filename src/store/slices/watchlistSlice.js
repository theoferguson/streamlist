import { createSlice, createAsyncThunk, createSelector } from "@reduxjs/toolkit";
import api from "../../utils/api";
import { selectOwnedServiceIds } from "./servicesSlice";

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/**
 * Fetches streaming availability for all watchlist films in one batched request.
 * Called automatically after the watchlist loads.
 */
export const fetchStreamingAvailability = createAsyncThunk(
  "watchlist/fetchStreaming",
  async ({ films, country = "us" }, { rejectWithValue }) => {
    try {
      const data = await api.post("/streaming/batch", { films, country });
      return data.results;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Failed to fetch streaming data.");
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const watchlistSlice = createSlice({
  name: "watchlist",
  initialState: {
    films: [],               // Raw film list from Letterboxd
    streamingMap: {},        // { filmSlug: [{ serviceId, serviceName, type, link }] }
    streamingStatus: "idle", // idle | loading | done | error
    streamingError: null,
    filter: "all",           // all | owned | streaming | unavailable
    searchQuery: "",
    activeTab: "watchlist",  // watchlist | recommendations
  },
  reducers: {
    setFilms(state, action) {
      state.films = action.payload;
    },
    setFilter(state, action) {
      state.filter = action.payload;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setActiveTab(state, action) {
      state.activeTab = action.payload;
    },
    clearWatchlist(state) {
      state.films = [];
      state.streamingMap = {};
      state.streamingStatus = "idle";
      state.filter = "all";
      state.searchQuery = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStreamingAvailability.pending, (state) => {
        state.streamingStatus = "loading";
        state.streamingError = null;
      })
      .addCase(fetchStreamingAvailability.fulfilled, (state, action) => {
        state.streamingStatus = "done";
        // Build a lookup map: title (lowercased) → streaming array
        action.payload.forEach((result) => {
          const key = result.slug || result.title?.toLowerCase();
          if (key) {
            state.streamingMap[key] = result.streaming || [];
          }
        });
      })
      .addCase(fetchStreamingAvailability.rejected, (state, action) => {
        state.streamingStatus = "error";
        state.streamingError = action.payload;
      });
  },
});

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectWatchlist = (state) => state.watchlist;
export const selectFilms = (state) => state.watchlist.films;
export const selectStreamingMap = (state) => state.watchlist.streamingMap;
export const selectFilter = (state) => state.watchlist.filter;
export const selectSearchQuery = (state) => state.watchlist.searchQuery;
export const selectActiveTab = (state) => state.watchlist.activeTab;
export const selectStreamingStatus = (state) => state.watchlist.streamingStatus;

/** Returns films with streaming data merged in, filtered and searched */
export const selectFilteredFilms = createSelector(
  [selectFilms, selectStreamingMap, selectFilter, selectSearchQuery, selectOwnedServiceIds],
  (films, streamingMap, filter, searchQuery, ownedIds) => {
    return films
      .map((film) => {
        const key = film.slug || film.title?.toLowerCase();
        const streaming = streamingMap[key] || [];
        return { ...film, streaming };
      })
      .filter((film) => {
        // Search
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const matchTitle = film.title?.toLowerCase().includes(q);
          const matchYear = String(film.year).includes(q);
          if (!matchTitle && !matchYear) return false;
        }

        // Filter tab
        switch (filter) {
          case "owned":
            return film.streaming.some((s) => ownedIds.includes(s.serviceId));
          case "streaming":
            return film.streaming.length > 0;
          case "unavailable":
            return film.streaming.length === 0;
          default:
            return true;
        }
      });
  }
);

/** Stats for the sidebar */
export const selectWatchlistStats = createSelector(
  [selectFilms, selectStreamingMap, selectOwnedServiceIds],
  (films, streamingMap, ownedIds) => {
    const withStreaming = films.map((f) => ({
      ...f,
      streaming: streamingMap[f.slug || f.title?.toLowerCase()] || [],
    }));

    return {
      total: films.length,
      onOwnedServices: withStreaming.filter((f) =>
        f.streaming.some((s) => ownedIds.includes(s.serviceId))
      ).length,
      streamingAnywhere: withStreaming.filter((f) => f.streaming.length > 0).length,
      notStreaming: withStreaming.filter((f) => f.streaming.length === 0).length,
    };
  }
);

export const {
  setFilms, setFilter, setSearchQuery, setActiveTab, clearWatchlist,
} = watchlistSlice.actions;

export default watchlistSlice.reducer;
