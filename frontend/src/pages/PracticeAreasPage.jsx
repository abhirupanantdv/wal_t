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
        <span className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
          {firmData?.firm?.name || "Dropper"} Practice Groups
        </span>
        <h1 className="mt-2 text-4xl font-bold" style={{ color: "var(--bg-dark)" }}>
          Indian Practice Areas &amp; Forums
        </h1>
        <p className="mt-3 leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Combining transactional depth, statutory regulatory counsel, and courtroom advocacy across High Courts, the Supreme Court of India, NCLT, and arbitration tribunals.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className="px-4 py-2 rounded-full text-sm font-medium transition cursor-pointer border"
            style={
              category === cat
                ? { backgroundColor: "var(--bg-dark)", color: "#FFFFFF", borderColor: "var(--bg-dark)" }
                : { backgroundColor: "var(--bg-surface)", color: "var(--text-main)", borderColor: "var(--border-color)" }
            }
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((pa) => (
          <div
            key={pa.name}
            className="border rounded-xl p-6 flex flex-col justify-between transition"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded"
                  style={{ backgroundColor: "var(--bg-muted)", color: "var(--accent-muted)" }}
                >
                  {pa.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  <Clock className="w-3.5 h-3.5" /> {pa.duration_minutes} mins
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-bold" style={{ color: "var(--bg-dark)" }}>{pa.title}</h2>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{pa.short_summary}</p>
              {pa.key_statutes && (
                <div
                  className="mt-4 flex items-start gap-2 text-xs p-3 rounded-lg border"
                  style={{ backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)", color: "var(--text-main)" }}
                >
                  <BookOpen className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--accent-muted)" }} />
                  <span>
                    <strong>Key Indian Statutes / Forums:</strong> {pa.key_statutes}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t flex items-center justify-between" style={{ borderColor: "var(--border-color)" }}>
              <div className="flex items-center gap-1 text-sm font-bold" style={{ color: "var(--bg-dark)" }}>
                <IndianRupee className="w-4 h-4" style={{ color: "var(--accent-muted)" }} />
                {Number(pa.consultation_fee_inr || 0).toLocaleString("en-IN")}
                <span className="font-normal text-xs ml-1" style={{ color: "var(--text-muted)" }}>initial consultation</span>
              </div>
              <Link
                to={`/book?practice=${encodeURIComponent(pa.name)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-sm font-medium transition"
                style={{ backgroundColor: "var(--bg-dark)" }}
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
