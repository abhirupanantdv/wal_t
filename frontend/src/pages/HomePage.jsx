import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Scale, ShieldCheck, Building2, Gavel, Clock, CheckCircle2, MapPin } from "lucide-react";

export default function HomePage({ firmData }) {
  const practiceAreas = firmData?.practice_areas || [];
  const offices = firmData?.firm?.offices || [];

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-[#0B162C] text-white overflow-hidden border-b border-[#C59B43]/30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(197,155,67,0.16),transparent_48%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C59B43]/15 border border-[#C59B43]/40 text-[#E8D5A7] text-xs font-medium tracking-wider uppercase">
              <Scale className="w-3.5 h-3.5" />
              Indian Corporate, Litigation &amp; Regulatory Practice
            </span>
            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              Principled Counsel for Complex{" "}
              <span className="text-[#C59B43] italic font-medium">Indian Law</span> &amp; Commerce.
            </h1>
            <p className="mt-6 text-lg text-slate-300 leading-relaxed max-w-2xl">
              Dropper advises promoters, multinational enterprises, startups, and individuals across Corporate M&amp;A, Supreme Court &amp; High Court Litigation, IBC Insolvency, IPR, and GST/Taxation—with direct online consultation scheduling and a role-secured Client &amp; Advocate Portal.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#C59B43] text-[#0B162C] font-semibold text-sm hover:bg-[#d6ad55] transition shadow-lg shadow-[#C59B43]/15"
              >
                Book a Legal Consultation
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/practice-areas"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-slate-600 text-white hover:border-[#C59B43] hover:text-[#E8D5A7] font-medium text-sm transition"
              >
                Explore Practice Areas
              </Link>
              <Link
                to="/portal-login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 font-medium text-sm transition"
              >
                <ShieldCheck className="w-4 h-4 text-[#C59B43]" />
                Portal Sign In
              </Link>
            </div>
          </div>

          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-800 pt-8">
            {[
              { label: "Practice Verticals", value: `${practiceAreas.length || 8}+` },
              { label: "Pan-India Chambers", value: "3 Metros" },
              { label: "Courts & Tribunals", value: "SC • HC • NCLT" },
              { label: "Fiscal Alignment", value: "India (INR / FY)" },
            ].map((stat) => (
              <div key={stat.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                <div className="font-serif-display text-2xl font-bold text-[#C59B43]">{stat.value}</div>
                <div className="text-xs text-slate-300 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Practice Areas Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7426]">
              Multidisciplinary Expertise
            </div>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#0B162C]">
              Core Indian Practice Areas
            </h2>
          </div>
          <Link
            to="/practice-areas"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B162C] hover:text-[#9A7426]"
          >
            View all {practiceAreas.length} practices <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {practiceAreas.slice(0, 8).map((pa) => (
            <div
              key={pa.name}
              className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between hover:border-[#C59B43] hover:shadow-md transition"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#0B162C]/5 text-[#0B162C]">
                  {pa.category}
                </span>
                <h3 className="mt-3 text-lg font-bold text-[#0B162C] leading-snug">{pa.title}</h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {pa.short_summary}
                </p>
                {pa.key_statutes && (
                  <p className="mt-3 text-[11px] text-[#9A7426] font-medium">
                    Statutes: {pa.key_statutes}
                  </p>
                )}
              </div>
              <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#0B162C]">
                  ₹{Number(pa.consultation_fee_inr || 0).toLocaleString("en-IN")} • {pa.duration_minutes}m
                </span>
                <Link
                  to={`/book?practice=${encodeURIComponent(pa.name)}`}
                  className="font-semibold text-[#9A7426] hover:text-[#0B162C]"
                >
                  Book →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="bg-[#EFECE4] border-y border-stone-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7426]">
              Seamless Engagement
            </div>
            <h2 className="mt-2 text-3xl font-bold text-[#0B162C]">
              From Guest Consultation Request to Chamber Review
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                step: "01",
                title: "Submit Matter & Preferred IST Slot",
                desc: "Guests and clients choose a practice area, Indian forum/jurisdiction, mode (Video, Chambers, Phone), and preferred IST slot without barriers.",
              },
              {
                icon: Gavel,
                step: "02",
                title: "Partner & Advocate Acceptance",
                desc: "Authorized Dropper advocates sign into the role-gated Workbench, review conflict checks, assign counsel, and accept or reschedule your slot.",
              },
              {
                icon: CheckCircle2,
                step: "03",
                title: "Track Status in Client Portal",
                desc: "Users with the Law Portal User role track confirmed dates, chamber addresses or video links, and advocate remarks directly from the portal.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="bg-white rounded-xl p-6 border border-stone-200">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-lg bg-[#0B162C] text-[#C59B43] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-serif-display text-2xl font-bold text-stone-300">{item.step}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#0B162C]">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chambers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {offices.map((o) => (
            <div key={o.city} className="bg-white border border-stone-200 rounded-xl p-6 flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#C59B43]/15 text-[#9A7426] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-[#0B162C]">{o.city} Chambers</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{o.address}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
