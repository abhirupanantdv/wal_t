import React from "react";
import { Link } from "react-router-dom";
import { Building2, Landmark, ShieldCheck, MapPin, ArrowRight, Phone, Mail, Clock } from "lucide-react";

export default function AboutPage({ firmData }) {
  const firm = firmData?.firm || {};
  const chambers = firm.chambers || [];
  const isLight = Boolean(firmData?.settings?.theme?.is_light);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <section
        className="rounded-2xl p-8 sm:p-12 border"
        style={{
          backgroundColor: "var(--hero-bg)",
          color: "var(--hero-text)",
          borderColor: "var(--border-color)",
        }}
      >
        <span className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
          About the Firm
        </span>
        <h1 className="mt-3 text-3xl sm:text-5xl font-bold" style={{ color: "var(--hero-text)" }}>
          {firm.name || "Dropper"} — {firm.subtitle || "Advocates & Solicitors"}
        </h1>
        <p className="mt-5 max-w-3xl leading-relaxed" style={{ color: "var(--hero-subtext)" }}>
          {firm.description || firm.tagline}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm"
            style={{ backgroundColor: "var(--btn-bg)", color: "var(--btn-text)" }}
          >
            Schedule a Consultation <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/track"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border text-sm font-medium"
            style={{
              borderColor: isLight ? "var(--border-color)" : "rgba(255,255,255,0.28)",
              backgroundColor: isLight ? "var(--bg-surface)" : "transparent",
              color: "var(--hero-text)",
            }}
          >
            Track Consultation &amp; Replies
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="border rounded-xl p-6" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
          <Landmark className="w-7 h-7" style={{ color: "var(--accent)" }} />
          <h2 className="mt-4 text-xl font-bold" style={{ color: "var(--text-main)" }}>Forums &amp; Tribunals</h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Appearances before the Supreme Court of India, Delhi/Bombay/Karnataka/Madras High Courts, NCLT &amp; NCLAT, CCI, SAT, ITAT, and RERA authorities.
          </p>
        </div>
        <div className="border rounded-xl p-6" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
          <Building2 className="w-7 h-7" style={{ color: "var(--accent)" }} />
          <h2 className="mt-4 text-xl font-bold" style={{ color: "var(--text-main)" }}>Corporate &amp; Startup Desk</h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Incorporations, SHA/SSA negotiations, ESOP policies, DPIIT startup structuring, RBI/FEMA filings, and commercial contract lifecycle advisory.
          </p>
        </div>
        <div className="border rounded-xl p-6" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
          <ShieldCheck className="w-7 h-7" style={{ color: "var(--accent)" }} />
          <h2 className="mt-4 text-xl font-bold" style={{ color: "var(--text-main)" }}>Direct Client Intake</h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Book consultations directly without creating an account, receive confirmation emails with connection links, and track replies via Reference Code.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6" style={{ color: "var(--text-main)" }}>
          Pan-India Chambers ({chambers.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {chambers.map((ch) => (
            <div
              key={ch.name}
              className="border rounded-xl p-6 space-y-2.5"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
            >
              <div className="flex items-center gap-2 font-semibold text-base" style={{ color: "var(--text-main)" }}>
                <MapPin className="w-4 h-4" style={{ color: "var(--accent)" }} />
                {ch.branch_name}
              </div>
              {ch.managing_partner && (
                <div className="text-xs font-medium" style={{ color: "var(--accent-muted)" }}>
                  Resident Partner: {ch.managing_partner}
                </div>
              )}
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {ch.address}
              </p>
              <div className="pt-2 border-t text-xs space-y-1" style={{ borderColor: "var(--border-color)", color: "var(--text-muted)" }}>
                {ch.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> {ch.phone}
                  </div>
                )}
                {ch.email && (
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> {ch.email}
                  </div>
                )}
                {ch.timings && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> {ch.timings}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
