import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Lock, AlertCircle, Scale } from "lucide-react";
import { api } from "../api";

export default function PortalLoginPage({ session, onSessionChange }) {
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
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-8 shadow-sm">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-[#0B162C] text-[#C59B43] flex items-center justify-center mx-auto">
            <Scale className="w-6 h-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#0B162C]">Dropper Legal Portal</h1>
          <p className="mt-1.5 text-xs text-slate-600">
            Role-gated ERPNext session sign-in. Requires the{" "}
            <span className="font-semibold text-[#0B162C]">Law Portal User</span> role.
          </p>
        </div>

        {session?.logged_in && !session?.has_portal_access && (
          <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              You are signed in as <strong>{session.user}</strong>, which lacks the{" "}
              <strong>Law Portal User</strong> role. Sign in with an authorized account.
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
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email or Username
            </label>
            <input
              type="text"
              required
              value={usr}
              onChange={(e) => setUsr(e.target.value)}
              placeholder="advocate@dropper.in or client@dropper.in"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#0B162C] text-white font-semibold text-sm hover:bg-[#17284a] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4 text-[#C59B43]" />
            {loading ? "Verifying Session & Role..." : "Sign In to Portal"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-stone-100">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9A7426]" />
            Demo Portal Accounts
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setUsr("advocate@dropper.in");
                setPwd("Dropper@Adv2026!");
              }}
              className="p-2.5 rounded-lg border border-stone-200 hover:border-[#C59B43] text-left bg-[#FAF8F4] cursor-pointer"
            >
              <div className="font-semibold text-[#0B162C]">Advocate</div>
              <div className="text-[11px] text-slate-500 truncate">advocate@dropper.in</div>
            </button>
            <button
              type="button"
              onClick={() => {
                setUsr("client@dropper.in");
                setPwd("Dropper@Cli2026!");
              }}
              className="p-2.5 rounded-lg border border-stone-200 hover:border-[#C59B43] text-left bg-[#FAF8F4] cursor-pointer"
            >
              <div className="font-semibold text-[#0B162C]">Client</div>
              <div className="text-[11px] text-slate-500 truncate">client@dropper.in</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
