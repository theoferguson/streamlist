import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const connectFromCSV = createAsyncThunk(
  "user/connectFromCSV",
  async ({ films, displayName }, { rejectWithValue }) => {
    if (!films || films.length === 0) {
      return rejectWithValue("No films found in this CSV. Make sure you exported watchlist.csv.");
    }
    await new Promise((r) => setTimeout(r, 600));
    return { films, displayName };
  }
);

const userSlice = createSlice({
  name: "user",
  initialState: {
    displayName: null,
    status: "idle",
    error: null,
    loadingStep: 0,
  },
  reducers: {
    setLoadingStep(state, action) { state.loadingStep = action.payload; },
    disconnect(state) {
      state.displayName = null;
      state.status = "idle";
      state.error = null;
      state.loadingStep = 0;
    },
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(connectFromCSV.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(connectFromCSV.fulfilled, (state, action) => {
        state.status = "connected";
        state.displayName = action.payload.displayName;
      })
      .addCase(connectFromCSV.rejected, (state, action) => {
        state.status = "error";
        state.error = action.payload;
      });
  },
});

export const selectUser = (state) => state.user;
export const selectIsConnected = (state) => state.user.status === "connected";
export const selectDisplayName = (state) => state.user.displayName;

export const { setLoadingStep, disconnect, clearError } = userSlice.actions;
export default userSlice.reducer;