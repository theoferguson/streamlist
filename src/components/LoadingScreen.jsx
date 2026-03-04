import React, { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/redux";
import { setLoadingStep } from "../store/slices/userSlice";

const STEPS = [
  "Parsing your watchlist...",
  "Identifying films...",
  "Checking streaming availability...",
  "Building your library...",
  "Ready.",
];

export default function LoadingScreen() {
  const dispatch = useAppDispatch();
  const loadingStep = useAppSelector((s) => s.user.loadingStep);

  useEffect(() => {
    let step = 0;
    const iv = setInterval(() => {
      step = Math.min(step + 1, STEPS.length - 1);
      dispatch(setLoadingStep(step));
    }, 600);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      flexDirection: "column", gap: 8,
    }}>
      <p style={{ fontSize: 11, color: "var(--gold)", letterSpacing: "6px", marginBottom: 24 }}>◈ STREAMLIST</p>
      {STEPS.map((step, i) => (
        <div key={i} style={{
          fontSize: 12, letterSpacing: "1px", display: "flex", alignItems: "center", gap: 10,
          color: i < loadingStep ? "var(--gold)" : i === loadingStep ? "var(--text-dim)" : "var(--text-faint)",
          animation: i === loadingStep ? "pulse 1s ease infinite" : "none",
          transition: "color 0.3s",
        }}>
          <span style={{ width: 10, textAlign: "center" }}>
            {i < loadingStep ? "✓" : i === loadingStep ? "›" : "·"}
          </span>
          {step}
        </div>
      ))}
    </div>
  );
}
