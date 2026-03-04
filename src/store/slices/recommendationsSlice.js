import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";

// ─── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchRecommendations = createAsyncThunk(
  "recommendations/fetch",
  async (_, { getState, rejectWithValue }) => {
    const state = getState();
    const watchlist = state.watchlist.films.slice(0, 30).map((f) => ({
      title: f.title,
      year: f.year,
      userRating: f.userRating,
    }));
    const ownedServices = state.services.ownedIds;

    if (!watchlist.length) {
      return rejectWithValue("No watchlist data to base recommendations on.");
    }

    try {
      const data = await api.post("/recommendations", {
        watchlist,
        ownedServices,
        country: "us",
      });
      return data.recommendations;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error || "Failed to generate recommendations. Please try again."
      );
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const recommendationsSlice = createSlice({
  name: "recommendations",
  initialState: {
    items: [],
    status: "idle", // idle | loading | done | error
    error: null,
  },
  reducers: {
    clearRecommendations(state) {
      state.items = [];
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRecommendations.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.items = [];
      })
      .addCase(fetchRecommendations.fulfilled, (state, action) => {
        state.status = "done";
        state.items = action.payload;
      })
      .addCase(fetchRecommendations.rejected, (state, action) => {
        state.status = "error";
        state.error = action.payload;
      });
  },
});

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectRecommendations = (state) => state.recommendations;
export const selectRecommendationItems = (state) => state.recommendations.items;
export const selectRecommendationStatus = (state) => state.recommendations.status;

export const { clearRecommendations } = recommendationsSlice.actions;
export default recommendationsSlice.reducer;
