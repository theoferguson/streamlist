import React, { useState, useRef, useCallback, useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/redux";
import { connectFromCSV, selectUser, clearError } from "../store/slices/userSlice";
import { setFilms, fetchStreamingAvailability } from "../store/slices/watchlistSlice";

function parseLetterboxdCSV(text) {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];

  const header = parseCSVLine(lines[0]).map((h) => h.trim().toLowerCase());
  const nameIdx = header.findIndex((h) => h === "name");
  const yearIdx = header.findIndex((h) => h === "year");
  const uriIdx = header.findIndex((h) => h === "letterboxd uri");
  const ratingIdx = header.findIndex((h) => h === "rating");
  const dateIdx = header.findIndex((h) => h === "date");

  if (nameIdx === -1) {
    throw new Error('Could not find a "Name" column. Make sure you\'re uploading watchlist.csv.');
  }

  const films = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const cols = parseCSVLine(line);
    const title = cols[nameIdx]?.trim();
    if (!title) continue;
    const uri = uriIdx >= 0 ? cols[uriIdx]?.trim() : null;
    films.push({
      id: uri || `film-${i}`,
      title,
      year: yearIdx >= 0 ? parseInt(cols[yearIdx]) || null : null,
      letterboxdUrl: uri || null,
      slug: extractSlug(uri),
      userRating: ratingIdx >= 0 ? parseFloat(cols[ratingIdx]) || null : null,
      dateAdded: dateIdx >= 0 ? cols[dateIdx]?.trim() : null,
      poster: null,
    });
  }
  return films;
}

function parseCSVLine(line) {
  const cols = [];
  let cur = "", inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      cols.push(cur); cur = "";
    } else { cur += ch; }
  }
  cols.push(cur);
  return cols;
}

function extractSlug(uri) {
  if (!uri) return null;
  const match = uri.match(/\/film\/([^/]+)\/?$/);
  return match ? match[1] : null;
}

const STEPS = [
  { n: "01", label: "Log in to Letterboxd", detail: "Open letterboxd.com in your browser." },
  { n: "02", label: "Go to Settings → Data", detail: 'Click your avatar → Settings → scroll to "Data" → Export Your Data.' },
  { n: "03", label: "Download & unzip", detail: "Extract the ZIP — you'll find several .csv files inside." },
  { n: "04", label: "Upload watchlist.csv", detail: "Drag the file below, or click to browse." },
];

export default function ConnectScreen() {
  const dispatch = useAppDispatch();
  const { error } = useAppSelector(selectUser);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState(null);
  const [parseError, setParseError] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => () => dispatch(clearError()), []);

  const processFile = useCallback(async (file) => {
    setParseError(null);
    if (!file.name.endsWith(".csv")) {
      setParseError("Please upload a .csv file.");
      return;
    }
    setFileName(file.name);
    const text = await file.text();
    let films;
    try {
      films = parseLetterboxdCSV(text);
    } catch (e) {
      setParseError(e.message);
      setFileName(null);
      return;
    }
    if (films.length === 0) {
      setParseError("No films found. Make sure this is your watchlist.csv file.");
      setFileName(null);
      return;
    }
    const result = await dispatch(connectFromCSV({ films, displayName: "your watchlist" }));
    if (connectFromCSV.fulfilled.match(result)) {
      dispatch(setFilms(films));
      dispatch(fetchStreamingAvailability({ films }));
    }
  }, [dispatch]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const displayError = parseError || error;

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      backgroundImage: "radial-gradient(ellipse at 50% 0%, #1a1000 0%, transparent 55%)",
      padding: "40px 24px",
    }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        .dropzone-wrap:hover { border-color: #c9a84c44 !important; background: #0f0f0f !important; }
        a { color: var(--gold); text-decoration: none; }
        a:hover { text-decoration: underline; }
      `}</style>

      <div style={{ maxWidth: 540, width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: 48, animation: "fadeUp 0.5s ease both" }}>
          <p style={{ fontSize: 11, color: "var(--gold)", letterSpacing: "6px", textTransform: "uppercase", marginBottom: 14 }}>◈ StreamList</p>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(30px, 5vw, 46px)", color: "#f0f0f0", fontWeight: 400, lineHeight: 1.15 }}>
            Your watchlist,<br /><em style={{ color: "var(--gold)" }}>finally streamable.</em>
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 14, lineHeight: 1.7, maxWidth: 420, margin: "14px auto 0" }}>
            See which films on your Letterboxd watchlist are streaming right now — filtered to your services, with AI-powered recommendations.
          </p>
        </div>

        <div style={{ marginBottom: 28 }}>
          {STEPS.map((step, i) => (
            <div key={step.n} style={{
              display: "flex", gap: 16, padding: "13px 0",
              borderBottom: "1px solid var(--border)",
              animation: `fadeUp 0.4s ease ${0.1 + i * 0.07}s both`,
            }}>
              <span style={{ fontSize: 9, color: "var(--gold)", letterSpacing: "2px", paddingTop: 3, flexShrink: 0, width: 18, fontWeight: 600 }}>{step.n}</span>
              <div>
                <p style={{ fontSize: 13, color: "var(--text)", marginBottom: 3, fontWeight: 500 }}>{step.label}</p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.5 }}>{step.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div
          className="dropzone-wrap"
          style={{
            border: `1px dashed ${dragging ? "var(--gold)" : "var(--border-2)"}`,
            borderRadius: 6, padding: "36px 24px", textAlign: "center", cursor: "pointer",
            transition: "all 0.2s", background: dragging ? "#111" : "transparent",
            animation: "fadeUp 0.4s ease 0.38s both",
          }}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <input ref={inputRef} type="file" accept=".csv" style={{ display: "none" }}
            onChange={(e) => e.target.files[0] && processFile(e.target.files[0])} />

          <div style={{ fontSize: 24, marginBottom: 10, color: fileName ? "var(--gold)" : "var(--text-faint)" }}>
            {fileName ? "✓" : dragging ? "⬇" : "↑"}
          </div>

          {fileName ? (
            <>
              <p style={{ fontSize: 13, color: "var(--gold)", marginBottom: 4 }}>{fileName}</p>
              <p style={{ fontSize: 11, color: "var(--text-muted)" }}>Parsing your watchlist...</p>
            </>
          ) : (
            <>
              <p style={{ fontSize: 14, color: dragging ? "var(--gold)" : "var(--text-dim)", marginBottom: 6, transition: "color 0.15s" }}>
                {dragging ? "Drop it!" : "Drop watchlist.csv here"}
              </p>
              <p style={{ fontSize: 11, color: "var(--text-faint)" }}>or click to browse</p>
            </>
          )}
        </div>

        {displayError && (
          <div style={{
            marginTop: 12, padding: "10px 14px", background: "#110808",
            border: "1px solid #2a1111", borderRadius: 4,
            fontSize: 12, color: "#c94c4c", lineHeight: 1.5,
          }}>
            ✕ {displayError}
          </div>
        )}

        <p style={{ textAlign: "center", marginTop: 28, fontSize: 10, color: "var(--text-faint)", lineHeight: 1.8 }}>
          Parsed locally in the browser — nothing is uploaded to a server.<br />
          <a href="https://letterboxd.com/settings/data/" target="_blank" rel="noopener noreferrer">
            letterboxd.com/settings/data ↗
          </a>
        </p>
      </div>
    </div>
  );
}