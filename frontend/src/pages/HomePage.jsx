import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Scale,
  Gavel,
  Clock,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Video,
  Building2,
  PhoneCall,
  BookOpen,
} from "lucide-react";

export default function HomePage({ firmData }) {
  const practiceAreas = firmData?.practice_areas || [];
  const firm = firmData?.firm || {};
  const chambers = firm.chambers || [];
  const settings = firmData?.settings || {};
  const insights = settings.legal_insights || [];
  const showFull = settings.show_all_sections_on_home !== false;
  const isLight = Boolean(settings?.theme?.is_light);

  return (
    <div>
      {/* Hero */}
      <section
        className="relative overflow-hidden border-b"
        style={{
          backgroundColor: "var(--hero-bg)",
          color: "var(--hero-text)",
          borderColor: "var(--border-color)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative">
          <div className="max-w-3xl">
            <span
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium tracking-wider uppercase"
              style={{
                backgroundColor: isLight ? "var(--bg-surface)" : "rgba(255,255,255,0.06)",
                borderColor: "var(--accent)",
                color: isLight ? "var(--accent)" : "var(--accent)",
              }}
            >
              <Scale className="w-3.5 h-3.5" />
              {settings.hero_badge || "Indian Corporate, Litigation & Regulatory Practice"}
            </span>
            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight" style={{ color: "var(--hero-text)" }}>
              {settings.hero_headline || "Principled Counsel for Complex Indian Law & Commerce."}
            </h1>
            <p className="mt-6 text-lg leading-relaxed max-w-2xl" style={{ color: "var(--hero-subtext)" }}>
              {settings.hero_subheadline || firm.description}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg font-semibold text-sm transition shadow-sm"
                style={{ backgroundColor: "var(--btn-bg)", color: "var(--btn-text)" }}
              >
                Book a Consultation (No Login)
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/practice-areas"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border font-medium text-sm transition"
                style={{
                  borderColor: isLight ? "var(--border-color)" : "rgba(255,255,255,0.28)",
                  backgroundColor: isLight ? "var(--bg-surface)" : "transparent",
                  color: "var(--hero-text)",
                }}
              >
                Explore Practice Areas
              </Link>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border font-medium text-sm transition"
                style={{
                  borderColor: isLight ? "var(--border-color)" : "rgba(255,255,255,0.18)",
                  backgroundColor: isLight ? "var(--bg-surface)" : "rgba(255,255,255,0.06)",
                  color: "var(--hero-text)",
                }}
              >
                <Mail className="w-4 h-4" style={{ color: "var(--accent)" }} />
                Track &amp; Reply
              </Link>
            </div>
          </div>

          <div
            className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 border-t pt-8"
            style={{ borderColor: isLight ? "var(--border-color)" : "rgba(255,255,255,0.12)" }}
          >
            {[
              { label: "Practice Verticals", value: `${practiceAreas.length || 8}+` },
              { label: "Chambers Network", value: `${chambers.length || 3} Branches` },
              { label: "Courts & Tribunals", value: "SC • HC • NCLT" },
              { label: "Jurisdiction", value: `${firm.country || "India"} (${firm.currency || "INR"})` },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border rounded-xl p-4"
                style={{
                  backgroundColor: isLight ? "var(--bg-surface)" : "rgba(255,255,255,0.05)",
                  borderColor: isLight ? "var(--border-color)" : "rgba(255,255,255,0.12)",
                }}
              >
                <div className="font-serif-display text-2xl font-bold" style={{ color: "var(--accent)" }}>
                  {stat.value}
                </div>
                <div className="text-xs mt-1" style={{ color: "var(--hero-subtext)" }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Practice Areas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
              Multidisciplinary Expertise
            </div>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold" style={{ color: "var(--text-main)" }}>
              Core Indian Practice Areas
            </h2>
          </div>
          <Link
            to="/practice-areas"
            className="inline-flex items-center gap-1.5 text-sm font-semibold"
            style={{ color: "var(--accent)" }}
          >
            Filter by Category ({practiceAreas.length}) <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {practiceAreas.slice(0, 8).map((pa) => (
            <div
              key={pa.name}
              className="rounded-xl p-5 flex flex-col justify-between border hover:shadow-md transition"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
            >
              <div>
                <span
                  className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded"
                  style={{ backgroundColor: "var(--bg-muted)", color: "var(--text-main)" }}
                >
                  {pa.category}
                </span>
                <h3 className="mt-3 text-lg font-bold leading-snug" style={{ color: "var(--text-main)" }}>
                  {pa.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed line-clamp-3" style={{ color: "var(--text-muted)" }}>
                  {pa.short_summary}
                </p>
                {pa.key_statutes && (
                  <p className="mt-3 text-[11px] font-medium" style={{ color: "var(--accent-muted)" }}>
                    Statutes: {pa.key_statutes}
                  </p>
                )}
              </div>
              <div className="mt-5 pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: "var(--border-color)" }}>
                <span className="font-semibold" style={{ color: "var(--text-main)" }}>
                  ₹{Number(pa.consultation_fee_inr || 0).toLocaleString("en-IN")} • {pa.duration_minutes}m
                </span>
                <Link
                  to={`/book?practice=${encodeURIComponent(pa.name)}`}
                  className="font-semibold"
                  style={{ color: "var(--accent)" }}
                >
                  Book →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Consultation Modes & Engagement Flow */}
      <section className="border-y py-16" style={{ backgroundColor: "var(--bg-muted)", borderColor: "var(--border-color)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
              Consultation Modes &amp; Process
            </div>
            <h2 className="mt-2 text-3xl font-bold" style={{ color: "var(--text-main)" }}>
              Direct Booking &amp; Email-Connected Chambers Review
            </h2>
          </div>

          {showFull && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Video,
                  title: "Video Conference",
                  desc: "Encrypted virtual chambers with instant video meeting links sent via email upon advocate acceptance.",
                },
                {
                  icon: Building2,
                  title: "In-Person (Chambers)",
                  desc: "Meet resident partners directly at our New Delhi (CP), Mumbai (BKC), or Bengaluru chambers.",
                },
                {
                  icon: PhoneCall,
                  title: "Telephone Call",
                  desc: "Priority IST telephone consultations for urgent injunctions, caveats, and time-sensitive queries.",
                },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <div
                    key={m.title}
                    className="rounded-xl p-5 border flex items-start gap-4"
                    style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: "var(--bg-muted)", color: "var(--accent)" }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base" style={{ color: "var(--text-main)" }}>{m.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{m.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                step: "01",
                title: "Book Without Account Login",
                desc: "Choose your practice area, chamber branch, mode, and live available IST slot directly—no registration needed.",
              },
              {
                icon: Gavel,
                step: "02",
                title: "Advocate Review & Acceptance",
                desc: "Firm counsel review conflict checks in the secured Workbench and accept or reschedule your slot.",
              },
              {
                icon: CheckCircle2,
                step: "03",
                title: "Email Thread & Live Connection",
                desc: "Receive automated emails containing confirmed dates and connection links, and reply anytime by email or Reference ID.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl p-6 border"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: "var(--btn-bg)", color: "var(--btn-text)" }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-serif-display text-2xl font-bold opacity-30">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold" style={{ color: "var(--text-main)" }}>
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Indian Legal Briefings & Insights */}
      {showFull && insights.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-8">
            <div className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
              Knowledge &amp; Regulatory Desk
            </div>
            <h2 className="mt-2 text-3xl font-bold" style={{ color: "var(--text-main)" }}>
              {settings.insights_heading || "Indian Legal Briefings & Regulatory Updates"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {insights.map((ins, i) => (
              <div
                key={i}
                className="border rounded-xl p-6 flex items-start gap-4"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "var(--bg-muted)", color: "var(--accent)" }}
                >
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--accent-muted)" }}>
                    {ins.category}
                  </span>
                  <h3 className="mt-1 text-lg font-bold" style={{ color: "var(--text-main)" }}>{ins.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {ins.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Chambers fetched dynamically from Company & Warehouse */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-4">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
              Chambers &amp; Branches
            </div>
            <h2 className="mt-2 text-3xl font-bold" style={{ color: "var(--text-main)" }}>
              {firm.name || "Dropper"} Chambers Across India
            </h2>
          </div>
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm"
            style={{ backgroundColor: "var(--btn-bg)", color: "var(--btn-text)" }}
          >
            Schedule a Slot <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {chambers.map((ch) => (
            <div
              key={ch.name}
              className="border rounded-xl p-6 space-y-2.5"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "var(--bg-muted)", color: "var(--accent)" }}
                >
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-lg" style={{ color: "var(--text-main)" }}>
                    {ch.branch_name}
                  </h3>
                  {ch.managing_partner && (
                    <div className="text-xs font-medium" style={{ color: "var(--accent-muted)" }}>
                      Head: {ch.managing_partner}
                    </div>
                  )}
                </div>
              </div>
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
                {ch.timings && <div>Timings: {ch.timings}</div>}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
