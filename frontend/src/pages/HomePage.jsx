import React, { useState } from "react";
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
  Briefcase,
  Award,
  Users,
  ChevronDown,
  ChevronUp,
  Layers,
} from "lucide-react";

const REPRESENTATIVE_MANDATES = [
  {
    sector: "Venture Capital & FEMA",
    title: "USD 18M Series B Financing & SHA Structuring",
    forum: "RBI • MCA • DPIIT",
    summary:
      "Advised a Bengaluru fintech enterprise on investor veto matrices, founder vesting, ESOP pool expansion, and RBI FC-GPR regulatory filings.",
  },
  {
    sector: "Arbitration & High Court",
    title: "Section 9 Interim Relief & EPC Arbitral Award",
    forum: "Delhi High Court • DIAC",
    summary:
      "Secured urgent interim injunction restraining bank guarantee invocation and represented claimant in a ₹140 Cr infrastructure arbitration.",
  },
  {
    sector: "Insolvency (IBC 2016)",
    title: "Corporate Insolvency Resolution & NCLT Defense",
    forum: "NCLT Mumbai • NCLAT",
    summary:
      "Represented financial creditors and Committee of Creditors in a ₹420 Cr CIRP restructuring under the Insolvency and Bankruptcy Code.",
  },
  {
    sector: "Privacy, IP & TMT",
    title: "Pan-India DPDP Act 2023 & Trademark Enforcement",
    forum: "Bombay High Court • Trade Marks Registry",
    summary:
      "Implemented Digital Personal Data Protection compliance frameworks and obtained ex-parte John Doe anti-infringement orders for a media group.",
  },
  {
    sector: "Real Estate & RERA",
    title: "Joint Development & Commercial Township Due Diligence",
    forum: "MahaRERA • Karnataka RERA",
    summary:
      "Conducted 30-year title verification, drafted JDA/escrow covenants, and resolved allottee regulatory proceedings across 1.2M sq. ft.",
  },
  {
    sector: "Taxation & Regulatory",
    title: "Cross-Border Transfer Pricing & GST Show-Cause Defense",
    forum: "ITAT • GST Appellate Authority",
    summary:
      "Successfully contested ₹28 Cr IGST classification demand and structured Indo-Singapore holding-subsidiary IP royalty agreements.",
  },
];

const INDUSTRY_SECTORS = [
  "Fintech, Banking & NBFCs",
  "Technology, SaaS & AI",
  "Media, Film & Entertainment",
  "Infrastructure, Energy & EPC",
  "Pharmaceuticals & Healthcare",
  "Real Estate & Urban Development",
  "Manufacturing & Automotive",
  "E-Commerce & Consumer Brands",
];

const COUNSEL_LEADERSHIP = [
  {
    name: "Adv. Arjun Mehta",
    designation: "Senior Partner — Litigation & Arbitration",
    chambers: "New Delhi Chambers",
    enrollment: "Supreme Court & Delhi High Court",
    focus: "Commercial Litigation, Sec. 9/11/34 Arbitration, Constitutional & Regulatory Writs.",
  },
  {
    name: "Adv. Nandini Deshmukh",
    designation: "Managing Partner — Corporate, M&A & IBC",
    chambers: "Mumbai BKC Chambers",
    enrollment: "Bombay High Court & NCLT",
    focus: "Private Equity, M&A, SEBI/FEMA Cross-Border Structuring, and IBC Restructuring.",
  },
  {
    name: "Adv. Karthik Rao",
    designation: "Partner — Technology, IPR & Taxation",
    chambers: "Bengaluru Chambers",
    enrollment: "Karnataka High Court & ITAT",
    focus: "Startup Venture Rounds, DPDP Data Privacy, SaaS Licensing, IP & GST Advisory.",
  },
];

const CLIENT_FAQS = [
  {
    q: "How does Dropper handle confidentiality and conflict-of-interest checks?",
    a: "Every consultation request undergoes an internal conflict check against active mandates across our New Delhi, Mumbai, and Bengaluru chambers before a counsel slot is confirmed. All shared summaries remain strictly confidential.",
  },
  {
    q: "Can NRIs or international businesses consult on Indian legal & FEMA matters?",
    a: "Yes. We regularly advise NRIs, overseas funds, and foreign parent companies on FEMA/RBI compliance, Indian subsidiary setup, property disputes, and cross-border arbitration via Video Conference.",
  },
  {
    q: "What happens immediately after I submit a consultation booking?",
    a: "You receive a unique Reference Code (DRP-CON-YYYY-#####) and email confirmation. Once a partner reviews and accepts your slot, you receive the confirmed IST date, assigned counsel details, and your video link or chamber address.",
  },
  {
    q: "Can I ask follow-up questions or share additional facts before the call?",
    a: "Yes. Reply directly to the confirmation email or open the Track & Reply page with your Reference Code and email address to message your assigned counsel.",
  },
];

export default function HomePage({ firmData }) {
  const practiceAreas = firmData?.practice_areas || [];
  const firm = firmData?.firm || {};
  const chambers = firm.chambers || [];
  const settings = firmData?.settings || {};
  const insights = settings.legal_insights || [];
  const showFull = settings.show_all_sections_on_home !== false;
  const isLight = Boolean(settings?.theme?.is_light);
  const [openFaq, setOpenFaq] = useState(0);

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
                color: "var(--accent)",
              }}
            >
              <Scale className="w-3.5 h-3.5" />
              {settings.hero_badge || "Indian Corporate, Litigation & Regulatory Practice"}
            </span>
            <h1
              className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight"
              style={{ color: "var(--hero-text)" }}
            >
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
                Book a Consultation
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
              { label: "Chambers Network", value: `${chambers.length || 3} Metros` },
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

      {/* Representative Mandates & Industry Sectors */}
      {showFull && (
        <section className="border-t py-16" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
                  Track Record
                </div>
                <h2 className="mt-2 text-3xl font-bold" style={{ color: "var(--text-main)" }}>
                  Representative Indian Mandates
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                <Award className="w-4 h-4" style={{ color: "var(--accent)" }} />
                Illustrative sector mandates across Indian courts &amp; regulators
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {REPRESENTATIVE_MANDATES.map((m) => (
                <div
                  key={m.title}
                  className="border rounded-xl p-5 flex flex-col justify-between"
                  style={{ backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)" }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
                      <span style={{ color: "var(--accent-muted)" }}>{m.sector}</span>
                      <span style={{ color: "var(--text-muted)" }}>{m.forum}</span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold" style={{ color: "var(--text-main)" }}>
                      {m.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                      {m.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border rounded-2xl p-6 sm:p-8" style={{ backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)" }}>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
                <Layers className="w-4 h-4" />
                Industry Focus Across India
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {INDUSTRY_SECTORS.map((sec) => (
                  <span
                    key={sec}
                    className="px-3.5 py-2 rounded-lg border text-xs font-medium"
                    style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)", color: "var(--text-main)" }}
                  >
                    {sec}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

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
                title: "Submit Consultation Request",
                desc: "Choose your practice area, chamber branch, mode, and live available IST slot online.",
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

      {/* Senior Counsel & Practice Leadership */}
      {showFull && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
                Chambers Leadership
              </div>
              <h2 className="mt-2 text-3xl font-bold" style={{ color: "var(--text-main)" }}>
                Partners &amp; Practice Heads
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
              <Users className="w-4 h-4" style={{ color: "var(--accent)" }} />
              Bar Council Enrolled Counsel
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COUNSEL_LEADERSHIP.map((leader) => (
              <div
                key={leader.name}
                className="border rounded-xl p-6 space-y-2.5"
                style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center font-serif-display font-bold text-base shrink-0"
                    style={{ backgroundColor: "var(--bg-muted)", color: "var(--accent)" }}
                  >
                    {leader.name.replace("Adv. ", "").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-base" style={{ color: "var(--text-main)" }}>{leader.name}</h3>
                    <div className="text-xs font-medium" style={{ color: "var(--accent-muted)" }}>{leader.designation}</div>
                  </div>
                </div>
                <div className="pt-2 text-xs flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  <span>{leader.enrollment} • {leader.chambers}</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {leader.focus}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Indian Legal Briefings & Insights */}
      {showFull && insights.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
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

      {/* Client FAQs & Consultation CTA */}
      {showFull && (
        <section className="border-t py-16" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="text-center">
              <div className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
                Client Information
              </div>
              <h2 className="mt-2 text-3xl font-bold" style={{ color: "var(--text-main)" }}>
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {CLIENT_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="border rounded-xl overflow-hidden"
                    style={{ backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)" }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left font-semibold text-sm cursor-pointer"
                      style={{ color: "var(--text-main)" }}
                    >
                      <span>{item.q}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs sm:text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div
              className="rounded-2xl p-8 text-center border space-y-4"
              style={{ backgroundColor: "var(--bg-muted)", borderColor: "var(--border-color)" }}
            >
              <h3 className="text-2xl font-bold" style={{ color: "var(--text-main)" }}>
                Ready to Discuss Your Legal Matter?
              </h3>
              <p className="text-sm max-w-xl mx-auto" style={{ color: "var(--text-muted)" }}>
                Select a live IST slot with our New Delhi, Mumbai, or Bengaluru chambers and receive confirmation details directly via email.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm"
                  style={{ backgroundColor: "var(--btn-bg)", color: "var(--btn-text)" }}
                >
                  Book a Consultation <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border font-medium text-sm"
                  style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)", color: "var(--text-main)" }}
                >
                  Track Existing Request
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
