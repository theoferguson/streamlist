import React from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import WatchlistPage from "../../pages/WatchlistPage";
import RecommendationsPage from "../../pages/RecommendationsPage";
import { useAppSelector } from "../../hooks/redux";
import { selectActiveTab } from "../../store/slices/watchlistSlice";

export default function Layout() {
  const activeTab = useAppSelector(selectActiveTab);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
      <Header />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <Sidebar />
        <main style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
          {activeTab === "watchlist" ? <WatchlistPage /> : <RecommendationsPage />}
        </main>
      </div>
    </div>
  );
}
