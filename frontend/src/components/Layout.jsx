import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Scale, Menu, X, ShieldCheck, LogOut, CalendarPlus, LayoutDashboard } from "lucide-react";
import { api } from "../api";

export default function Layout({ children, firmData, session, onSessionChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const firm = firmData?.firm || {};
  const chambers = firm.chambers || [];

  const navLinks = [
    { to: "/", label: "Overview" },
    { to: "/practice-areas", label: "Practice Areas" },
    { to: "/about", label: "Chambers" },
    { to: "/book", label: "Book Consultation" },
    { to: "/track", label: "Track & Reply" },
  ];

  const handleLogout = async () => {
    try {
      await api.portalLogout();
    } finally {
      if (onSessionChange) onSessionChange(null);
      navigate("/");
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-primary)", color: "var(--text-main)" }}
    >
      <header
        className="sticky top-0 z-40 backdrop-blur border-b text-white"
        style={{ backgroundColor: "var(--bg-dark)", borderColor: "rgba(255,255,255,0.12)" }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div
              className="w-10 h-10 rounded-lg border flex items-center justify-center transition"
              style={{
                backgroundColor: "rgba(255,255,255,0.06)",
                borderColor: "var(--accent)",
                color: "var(--accent)",
              }}
            >
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="font-serif-display text-xl font-bold tracking-wide text-white leading-none uppercase">
                {firm.name || "DROPPER"}
              </div>
              <div className="text-[10px] tracking-[0.2em] uppercase mt-1" style={{ color: "var(--accent)" }}>
                {firm.subtitle || "Advocates & Solicitors • India"}
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="transition font-medium"
                style={{ color: isActive(l.to) ? "var(--accent)" : "#E2E8F0" }}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {session?.logged_in && session?.has_portal_access ? (
              <>
                <Link
                  to="/portal"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition"
                  style={{ backgroundColor: "var(--accent)", color: "var(--accent-text)" }}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Counsel Workbench
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/25 text-slate-200 hover:border-white/50 text-sm cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/portal-login"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-sm font-medium transition"
                  style={{ borderColor: "var(--accent)", color: "#F1F5F9" }}
                >
                  <ShieldCheck className="w-4 h-4" style={{ color: "var(--accent)" }} />
                  Counsel Login
                </Link>
                <Link
                  to="/book"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold text-sm transition"
                  style={{ backgroundColor: "var(--accent)", color: "var(--accent-text)" }}
                >
                  <CalendarPlus className="w-4 h-4" />
                  Consult Now
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 text-slate-200 hover:text-white"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-white/10 px-4 py-4 space-y-3" style={{ backgroundColor: "var(--bg-dark)" }}>
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-sm font-medium text-slate-200"
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              {session?.logged_in && session?.has_portal_access ? (
                <>
                  <Link
                    to="/portal"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg font-semibold text-sm"
                    style={{ backgroundColor: "var(--accent)", color: "var(--accent-text)" }}
                  >
                    Counsel Workbench
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-center py-2 rounded-lg border border-white/25 text-slate-200 text-sm"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  to="/portal-login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg border text-slate-100 font-medium text-sm"
                  style={{ borderColor: "var(--accent)" }}
                >
                  Counsel Login
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="text-slate-300 border-t" style={{ backgroundColor: "var(--bg-dark)", borderColor: "rgba(255,255,255,0.12)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 text-white font-serif-display text-lg font-bold">
              <Scale className="w-5 h-5" style={{ color: "var(--accent)" }} />
              {firm.name || "DROPPER"} — {firm.subtitle || "Advocates & Solicitors"}
            </div>
            <p className="mt-3 text-sm text-slate-400 max-w-md leading-relaxed">
              {firm.description || firm.tagline}
            </p>
            {(firm.email || firm.phone) && (
              <p className="mt-3 text-xs text-slate-400">
                {firm.phone ? `${firm.phone}` : ""} {firm.phone && firm.email ? "•" : ""} {firm.email || ""}
              </p>
            )}
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
              Chambers
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              {chambers.map((ch) => (
                <li key={ch.name}>{ch.branch_name || ch.city}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
              Client Services
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/book" className="hover:text-white">Book Consultation (No Login)</Link></li>
              <li><Link to="/track" className="hover:text-white">Track Status &amp; Email Replies</Link></li>
              <li><Link to="/practice-areas" className="hover:text-white">Indian Practice Areas</Link></li>
              <li><Link to="/portal-login" className="hover:text-white text-slate-400">Counsel Workbench Sign In</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500 px-4">
          © {new Date().getFullYear()} {firm.name || "Dropper"} ({firm.country || "India"}). Informational website compliant with Bar Council of India guidelines.
        </div>
      </footer>
    </div>
  );
}
