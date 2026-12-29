import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, AlertCircle, Scale } from "lucide-react";
import { api } from "../api";

export default function PortalLoginPage({ firmData, session, onSessionChange }) {
  const [usr, setUsr] = useState("");
  const [pwd, setPwd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (session?.logged_in && session?.has_portal_access) {
      navigate("/portal", { replace: true });
    }
  }, [session, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.portalLogin(usr, pwd);
      if (onSessionChange) onSessionChange(res.session);
      navigate("/portal", { replace: true });
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-14">
      <div
        className="w-full max-w-md border rounded-2xl p-8 shadow-sm"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
      >
        <div className="text-center">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto"
            style={{ backgroundColor: "var(--bg-dark)", color: "var(--accent)" }}
          >
            <Scale className="w-6 h-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold" style={{ color: "var(--bg-dark)" }}>
            {firmData?.firm?.name || "Dropper"} Counsel Workbench
          </h1>
          <p className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
            Restricted to authorized firm advocates and partners. Clients do not require login to book or track consultations.
          </p>
        </div>

        {session?.logged_in && !session?.has_portal_access && (
          <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Signed-in account <strong>{session.user}</strong> is not authorized for Counsel Workbench access.
            </span>
          </div>
        )}

        {error && (
          <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Counsel Email or Username</label>
            <input
              type="text"
              required
              autoComplete="username"
              value={usr}
              onChange={(e) => setUsr(e.target.value)}
              placeholder="counsel@dropper.in"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: "var(--bg-dark)" }}
          >
            <Lock className="w-4 h-4" style={{ color: "var(--accent)" }} />
            {loading ? "Verifying Credentials..." : "Sign In to Workbench"}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t text-center text-[11px]" style={{ borderColor: "var(--border-color)", color: "var(--text-muted)" }}>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" style={{ color: "var(--accent-muted)" }} />
            Protected by Role-Based Access Control
          </span>
        </div>
      </div>
    </div>
  );
}
