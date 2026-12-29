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

  useEffect(() => {
    const theme = firmData?.settings?.theme;
    if (!theme) return;
    const root = document.documentElement;
    const vars = {
      "--bg-primary": theme.bg_primary,
      "--bg-surface": theme.bg_surface,
      "--bg-muted": theme.bg_muted,
      "--bg-dark": theme.bg_dark,
      "--bg-dark-alt": theme.bg_dark_alt,
      "--header-bg": theme.header_bg || theme.bg_dark,
      "--header-text": theme.header_text || "#FFFFFF",
      "--hero-bg": theme.hero_bg || theme.bg_dark,
      "--hero-text": theme.hero_text || "#FFFFFF",
      "--hero-subtext": theme.hero_subtext || "#CBD5E1",
      "--footer-bg": theme.footer_bg || theme.bg_dark,
      "--footer-text": theme.footer_text || "#CBD5E1",
      "--btn-bg": theme.btn_bg || theme.accent,
      "--btn-text": theme.btn_text || theme.accent_text,
      "--accent": theme.accent,
      "--accent-hover": theme.accent_hover,
      "--accent-text": theme.accent_text,
      "--accent-muted": theme.accent_muted,
      "--text-main": theme.text_main,
      "--text-muted": theme.text_muted,
      "--border-color": theme.border_color,
    };
    Object.entries(vars).forEach(([k, v]) => {
      if (v) root.style.setProperty(k, v);
    });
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
