import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Clock, IndianRupee } from "lucide-react";

const CATEGORIES = ["All", "Transactional", "Litigation & ADR", "Regulatory & Tax", "Advisory"];

export default function PracticeAreasPage({ firmData }) {
  const [category, setCategory] = useState("All");
  const areas = firmData?.practice_areas || [];
  const filtered = category === "All" ? areas : areas.filter((a) => a.category === category);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7426]">
          Dropper Legal Practice Groups
        </span>
        <h1 className="mt-2 text-4xl font-bold text-[#0B162C]">Indian Practice Areas &amp; Forums</h1>
        <p className="mt-3 text-slate-600 leading-relaxed">
          Modeled on India&apos;s premier full-service law firms, Dropper combines transactional depth, statutory regulatory counsel, and courtroom advocacy across High Courts, the Supreme Court, NCLT, and arbitration tribunals.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
              category === cat
                ? "bg-[#0B162C] text-white"
                : "bg-white border border-stone-200 text-slate-700 hover:border-[#C59B43]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((pa) => (
          <div
            key={pa.name}
            className="bg-white border border-stone-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#C59B43] transition"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded bg-[#C59B43]/15 text-[#8A661B]">
                  {pa.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="w-3.5 h-3.5" /> {pa.duration_minutes} mins
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#0B162C]">{pa.title}</h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">{pa.short_summary}</p>
              {pa.key_statutes && (
                <div className="mt-4 flex items-start gap-2 text-xs text-slate-700 bg-stone-50 p-3 rounded-lg border border-stone-100">
                  <BookOpen className="w-4 h-4 text-[#9A7426] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0B162C]">Key Indian Statutes / Forums:</strong> {pa.key_statutes}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
              <div className="flex items-center gap-1 text-sm font-bold text-[#0B162C]">
                <IndianRupee className="w-4 h-4 text-[#9A7426]" />
                {Number(pa.consultation_fee_inr || 0).toLocaleString("en-IN")}
                <span className="font-normal text-xs text-slate-500 ml-1">initial consultation</span>
              </div>
              <Link
                to={`/book?practice=${encodeURIComponent(pa.name)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B162C] text-white text-sm font-medium hover:bg-[#17284a] transition"
              >
                Book Consultation <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
