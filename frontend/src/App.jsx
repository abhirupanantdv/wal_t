import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import DisclaimerGate from "./components/DisclaimerGate";
import HomePage from "./pages/HomePage";
import PracticeAreasPage from "./pages/PracticeAreasPage";
import AboutPage from "./pages/AboutPage";
import BookConsultationPage from "./pages/BookConsultationPage";
import TrackConsultationPage from "./pages/TrackConsultationPage";
import PortalLoginPage from "./pages/PortalLoginPage";
import PortalDashboardPage from "./pages/PortalDashboardPage";
import { api } from "./api";

export default function App() {
  const [firmData, setFirmData] = useState(null);
  const [session, setSession] = useState(null);

  useEffect(() => {
    api
      .getPublicFirmData()
      .then((res) => {
        setFirmData(res);
        setSession(res.session || null);
      })
      .catch(() => {});
  }, []);

  // Apply dynamic theme from Law Portal Settings across entire UI
  useEffect(() => {
    const theme = firmData?.settings?.theme;
    if (!theme) return;
    const root = document.documentElement;
    root.style.setProperty("--bg-primary", theme.bg_primary);
    root.style.setProperty("--bg-surface", theme.bg_surface);
    root.style.setProperty("--bg-muted", theme.bg_muted);
    root.style.setProperty("--bg-dark", theme.bg_dark);
    root.style.setProperty("--bg-dark-alt", theme.bg_dark_alt);
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--accent-hover", theme.accent_hover);
    root.style.setProperty("--accent-text", theme.accent_text);
    root.style.setProperty("--accent-muted", theme.accent_muted);
    root.style.setProperty("--text-main", theme.text_main);
    root.style.setProperty("--text-muted", theme.text_muted);
    root.style.setProperty("--border-color", theme.border_color);
  }, [firmData?.settings?.theme]);

  return (
    <BrowserRouter>
      <DisclaimerGate firmData={firmData} session={session} />
      <Layout firmData={firmData} session={session} onSessionChange={setSession}>
        <Routes>
          <Route path="/" element={<HomePage firmData={firmData} />} />
          <Route path="/practice-areas" element={<PracticeAreasPage firmData={firmData} />} />
          <Route path="/about" element={<AboutPage firmData={firmData} />} />
          <Route path="/book" element={<BookConsultationPage firmData={firmData} />} />
          <Route path="/track" element={<TrackConsultationPage />} />
          <Route
            path="/portal-login"
            element={<PortalLoginPage firmData={firmData} session={session} onSessionChange={setSession} />}
          />
          <Route
            path="/portal/*"
            element={<PortalDashboardPage firmData={firmData} onSessionChange={setSession} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
