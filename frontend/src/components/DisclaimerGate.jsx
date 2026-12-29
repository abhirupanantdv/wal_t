import React, { useState, useEffect } from "react";
import { Scale, ShieldCheck } from "lucide-react";

const STORAGE_KEY = "dropper_bci_disclaimer_accepted_v1";

export default function DisclaimerGate({ firmData, session }) {
  const [accepted, setAccepted] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (session?.logged_in) {
      setAccepted(true);
    }
  }, [session?.logged_in]);

  const settings = firmData?.settings;
  const firm = firmData?.firm;

  // Only show for unauthenticated guest visitors when enabled in Law Portal Settings
  if (!firmData || session?.logged_in || !settings?.enable_guest_disclaimer || accepted) {
    return null;
  }

  const handleProceed = () => {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage restrictions
    }
    setAccepted(true);
  };

  const points = settings?.bci_disclaimer_points || [];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bci-disclaimer-title"
    >
      <div
        className="w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
      >
        <div
          className="px-6 py-5 flex items-center gap-3 text-white border-b"
          style={{ backgroundColor: "var(--bg-dark)", borderColor: "var(--accent)" }}
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: "rgba(255,255,255,0.08)", color: "var(--accent)" }}
          >
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
              {firm?.name || "Dropper"} • {firm?.subtitle || "Advocates & Solicitors"}
            </div>
            <h2 id="bci-disclaimer-title" className="text-lg sm:text-xl font-bold text-white">
              {settings?.bci_disclaimer_title || "Bar Council of India — Disclaimer & Confirmation"}
            </h2>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-4 max-h-[65vh] overflow-y-auto text-sm leading-relaxed">
          <p className="font-medium" style={{ color: "var(--text-main)" }}>
            Before proceeding to the website of <strong>{firm?.name || "Dropper"}</strong>, please read and confirm the following terms required under Bar Council of India rules:
          </p>
          <ul className="space-y-2.5 text-xs sm:text-sm list-disc pl-5" style={{ color: "var(--text-muted)" }}>
            {points.map((pt, idx) => (
              <li key={idx}>{pt}</li>
            ))}
          </ul>
        </div>

        <div
          className="px-6 py-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)" }}
        >
          <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
            <ShieldCheck className="w-4 h-4" style={{ color: "var(--accent-muted)" }} />
            Applies to guest visitors only
          </span>
          <button
            type="button"
            onClick={handleProceed}
            className="px-6 py-2.5 rounded-lg font-semibold text-sm transition cursor-pointer shadow-sm"
            style={{ backgroundColor: "var(--bg-dark)", color: "#FFFFFF" }}
          >
            I Agree &amp; Proceed
          </button>
        </div>
      </div>
    </div>
  );
}
