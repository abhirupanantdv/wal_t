import React from "react";
import { Link } from "react-router-dom";
import { Building2, Landmark, ShieldCheck, MapPin, ArrowRight } from "lucide-react";

export default function AboutPage({ firmData }) {
  const offices = firmData?.firm?.offices || [];
  const firm = firmData?.firm || { name: "Dropper", country: "India", currency: "INR" };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <section className="bg-[#0B162C] text-white rounded-2xl p-8 sm:p-12 border border-[#C59B43]/30">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C59B43]">
          About the Firm
        </span>
        <h1 className="mt-3 text-3xl sm:text-5xl font-bold">
          {firm.name} — Indian Legal Practice &amp; Client Portal
        </h1>
        <p className="mt-5 text-slate-300 max-w-3xl leading-relaxed">
          Established as an Indian full-service legal practice ({firm.country}, {firm.currency} / Indian Fiscal Year April–March), Dropper bridges traditional chamber advocacy with structured digital intake. Whether handling cross-border M&amp;A under FEMA/SEBI, NCLT insolvency mandates under IBC 2016, or commercial arbitration, every consultation is tracked transparently from initial booking to partner review.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#C59B43] text-[#0B162C] font-semibold text-sm hover:bg-[#d6ad55]"
          >
            Schedule a Consultation <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/portal-login"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-600 text-white hover:border-[#C59B43] text-sm font-medium"
          >
            <ShieldCheck className="w-4 h-4 text-[#C59B43]" /> Sign in to Portal
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <Landmark className="w-7 h-7 text-[#9A7426]" />
          <h2 className="mt-4 text-xl font-bold text-[#0B162C]">Forums &amp; Tribunals</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Appearances before the Supreme Court of India, Delhi/Bombay/Karnataka/Madras High Courts, NCLT &amp; NCLAT, CCI, SAT, ITAT, and RERA authorities.
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <Building2 className="w-7 h-7 text-[#9A7426]" />
          <h2 className="mt-4 text-xl font-bold text-[#0B162C]">Corporate &amp; Startup Desk</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Incorporations, SHA/SSA negotiations, ESOP policies, DPIIT startup structuring, RBI/FEMA filings, and commercial contract lifecycle advisory.
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <ShieldCheck className="w-7 h-7 text-[#9A7426]" />
          <h2 className="mt-4 text-xl font-bold text-[#0B162C]">Role-Secured Portal</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Integrated directly with Dropper&apos;s ERPNext backend. Only accounts granted the <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded">Law Portal User</code> role may authenticate into the client or advocate portal.
          </p>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-[#0B162C] mb-6">Pan-India Chambers</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offices.map((o) => (
            <div key={o.city} className="bg-white border border-stone-200 rounded-xl p-6">
              <div className="flex items-center gap-2 text-[#9A7426] font-semibold text-sm">
                <MapPin className="w-4 h-4" />
                {o.city}
              </div>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{o.address}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
