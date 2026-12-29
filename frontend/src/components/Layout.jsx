import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Scale, Menu, X, ShieldCheck, LogOut, CalendarPlus, LayoutDashboard } from "lucide-react";
import { api } from "../api";

export default function Layout({ children, session, onSessionChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bciDismissed, setBciDismissed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { to: "/", label: "Overview" },
    { to: "/practice-areas", label: "Practice Areas" },
    { to: "/about", label: "Firm & Chambers" },
    { to: "/book", label: "Book Consultation" },
    { to: "/track", label: "Track & Email" },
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#111827]">
      {!bciDismissed && (
        <div className="bg-[#081020] text-[#E5DFD2] text-xs px-4 py-2 border-b border-[#C59B43]/30">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <p className="leading-snug">
              <span className="text-[#C59B43] font-semibold">Bar Council of India Notice:</span>{" "}
              This portal provides general information about Dropper and does not constitute solicitation or advertisement under Rule 36 of the BCI Rules.
            </p>
            <button
              onClick={() => setBciDismissed(true)}
              className="shrink-0 text-[#C59B43] hover:text-white font-medium underline cursor-pointer"
            >
              Acknowledge
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#0B162C]/95 backdrop-blur border-b border-[#C59B43]/25 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-lg bg-[#C59B43]/15 border border-[#C59B43]/50 flex items-center justify-center text-[#C59B43] group-hover:bg-[#C59B43] group-hover:text-[#0B162C] transition">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="font-serif-display text-xl font-bold tracking-wide text-white leading-none">
                DROPPER
              </div>
              <div className="text-[10px] tracking-[0.22em] uppercase text-[#C59B43] mt-1">
                Advocates &amp; Solicitors • India
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`transition font-medium ${
                  isActive(l.to) ? "text-[#C59B43]" : "text-slate-200 hover:text-[#C59B43]"
                }`}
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
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C59B43] text-[#0B162C] font-semibold text-sm hover:bg-[#d6ad55] transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  {session.is_advocate ? "Advocate Workbench" : "Client Portal"}
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-600 text-slate-200 hover:border-slate-400 text-sm cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#C59B43]/50 text-[#E8D5A7] hover:bg-[#C59B43]/10 text-sm font-medium transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Portal Login
                </Link>
                <Link
                  to="/book"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C59B43] text-[#0B162C] font-semibold text-sm hover:bg-[#d6ad55] transition"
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
          <div className="md:hidden border-t border-slate-800 bg-[#0B162C] px-4 py-4 space-y-3">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-sm font-medium text-slate-200 hover:text-[#C59B43]"
              >
                {l.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
              {session?.logged_in && session?.has_portal_access ? (
                <>
                  <Link
                    to="/portal"
                    onClick={() => setMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg bg-[#C59B43] text-[#0B162C] font-semibold text-sm"
                  >
                    Open Portal
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-center py-2 rounded-lg border border-slate-600 text-slate-200 text-sm"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  to="/portal-login"
                  onClick={() => setMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg border border-[#C59B43]/60 text-[#E8D5A7] font-medium text-sm"
                >
                  Role-Gated Portal Login
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#0B162C] text-slate-300 border-t border-[#C59B43]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 text-white font-serif-display text-lg font-bold">
              <Scale className="w-5 h-5 text-[#C59B43]" />
              DROPPER — Advocates &amp; Solicitors
            </div>
            <p className="mt-3 text-sm text-slate-400 max-w-md leading-relaxed">
              Full-service Indian legal practice advising corporates, startups, financial institutions, and individuals across New Delhi, Mumbai, and Bengaluru. Powered by Dropper ERPNext (India FY Apr–Mar).
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#C59B43]">Chambers</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>New Delhi — Connaught Place</li>
              <li>Mumbai — Bandra Kurla Complex</li>
              <li>Bengaluru — Palace Road</li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#C59B43]">Access</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/book" className="hover:text-white">Book Consultation (Guest)</Link></li>
              <li><Link to="/track" className="hover:text-white">Track &amp; Email Thread</Link></li>
              <li><Link to="/portal-login" className="hover:text-white">Client &amp; Advocate Portal</Link></li>
              <li><a href="/app" className="hover:text-white text-slate-400">ERPNext Desk (/app)</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500 px-4">
          © {new Date().getFullYear()} Dropper Legal (India). Informational website compliant with Bar Council of India guidelines.
        </div>
      </footer>
    </div>
  );
}
