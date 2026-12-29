import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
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

  return (
    <BrowserRouter>
      <Layout session={session} onSessionChange={setSession}>
        <Routes>
          <Route path="/" element={<HomePage firmData={firmData} />} />
          <Route path="/practice-areas" element={<PracticeAreasPage firmData={firmData} />} />
          <Route path="/about" element={<AboutPage firmData={firmData} />} />
          <Route path="/book" element={<BookConsultationPage firmData={firmData} session={session} />} />
          <Route path="/track" element={<TrackConsultationPage />} />
          <Route
            path="/portal-login"
            element={<PortalLoginPage session={session} onSessionChange={setSession} />}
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
