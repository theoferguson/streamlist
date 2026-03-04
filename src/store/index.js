import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slices/userSlice";
import watchlistReducer from "./slices/watchlistSlice";
import servicesReducer from "./slices/servicesSlice";
import recommendationsReducer from "./slices/recommendationsSlice";

export const store = configureStore({
  reducer: {
    user: userReducer,
    watchlist: watchlistReducer,
    services: servicesReducer,
    recommendations: recommendationsReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

/** @typedef {ReturnType<typeof store.getState>} RootState */
/** @typedef {typeof store.dispatch} AppDispatch */
