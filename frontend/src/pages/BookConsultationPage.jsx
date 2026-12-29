import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Calendar, CheckCircle2, AlertCircle, IndianRupee, ArrowRight, Clock, Mail } from "lucide-react";
import { api } from "../api";

export default function BookConsultationPage({ firmData, session }) {
  const [searchParams] = useSearchParams();
  const practiceAreas = firmData?.practice_areas || [];
  const options = firmData?.options || {};

  const defaultPractice = searchParams.get("practice") || practiceAreas[0]?.name || "";
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const [form, setForm] = useState({
    client_name: session?.full_name && session.user !== "Guest" ? session.full_name : "",
    client_email: session?.email && session.user !== "Guest" ? session.email : "",
    client_phone: "",
    organization: "",
    client_type: "Individual / NRI",
    practice_area: defaultPractice,
    jurisdiction: "Supreme Court / Delhi NCR",
    consultation_mode: "Video Conference",
    preferred_date: tomorrow,
    preferred_slot: "10:30 AM IST",
    urgency: "Standard (3-5 days)",
    matter_title: "",
    matter_summary: "",
  });

  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    const qp = searchParams.get("practice");
    if (qp) {
      setForm((f) => ({ ...f, practice_area: qp }));
    } else if (!form.practice_area && practiceAreas.length > 0) {
      setForm((f) => ({ ...f, practice_area: practiceAreas[0].name }));
    }
  }, [searchParams, practiceAreas.length]);

  useEffect(() => {
    if (!form.preferred_date) return;
    setLoadingSlots(true);
    api
      .getSlotAvailability(form.preferred_date)
      .then((res) => {
        const list = res?.slots || [];
        setSlots(list);
        const current = list.find((s) => s.slot === form.preferred_slot);
        if (!current || !current.available) {
          const firstAvail = list.find((s) => s.available);
          if (firstAvail) {
            setForm((f) => ({ ...f, preferred_slot: firstAvail.slot }));
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoadingSlots(false));
  }, [form.preferred_date]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const selectedArea = practiceAreas.find((p) => p.name === form.practice_area);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await api.bookConsultation(form);
      setReceipt(res);
    } catch (err) {
      setError(err.message || "Could not submit consultation request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    const trackUrl = `/track?ref=${encodeURIComponent(receipt.reference_code)}&email=${encodeURIComponent(
      receipt.client_email || form.client_email
    )}`;

    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="mt-5 text-3xl font-bold text-[#0B162C]">Consultation Request Recorded</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your request has been logged with Dropper Chambers and an email thread has been initiated for date confirmation &amp; connection details.
          </p>
          <div className="mt-6 bg-[#FAF8F4] border border-stone-200 rounded-xl p-5 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Reference Code</span>
              <span className="font-mono font-bold text-[#0B162C]">{receipt.reference_code}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Current Status</span>
              <span className="font-semibold text-amber-700">{receipt.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Estimated Fee</span>
              <span className="font-semibold text-[#0B162C]">
                ₹{Number(receipt.fee_inr || 0).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email Notification</span>
              <span className="font-medium text-slate-700 text-xs">{receipt.email_delivery || "Logged"}</span>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to={trackUrl}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C59B43] text-[#0B162C] text-sm font-semibold hover:bg-[#d6ad55]"
            >
              <Mail className="w-4 h-4" />
              Track Status &amp; Email Thread
            </Link>
            <button
              onClick={() => {
                setReceipt(null);
                setForm((f) => ({ ...f, matter_title: "", matter_summary: "" }));
              }}
              className="px-5 py-2.5 rounded-lg border border-stone-300 text-sm font-medium text-slate-700 hover:bg-stone-50 cursor-pointer"
            >
              Book Another
            </button>
            {session?.has_portal_access && (
              <Link
                to="/portal"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B162C] text-white text-sm font-semibold hover:bg-[#17284a]"
              >
                View in Portal <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7426]">
          Guest &amp; Client Intake
        </span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold text-[#0B162C]">
          Book a Legal Consultation
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-2xl">
          Book directly without logging in. Choose an available IST slot below; once submitted, all date updates, replies, and connection details flow via email and your Reference ID.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm"
        >
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
              <input
                type="text"
                required
                value={form.client_name}
                onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                placeholder="e.g. Ananya Sharma"
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
              <input
                type="email"
                required
                value={form.client_email}
                onChange={(e) => setForm({ ...form, client_email: e.target.value })}
                placeholder="ananya@company.in"
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Phone / WhatsApp *</label>
              <input
                type="tel"
                required
                value={form.client_phone}
                onChange={(e) => setForm({ ...form, client_phone: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Organization / Entity</label>
              <input
                type="text"
                value={form.organization}
                onChange={(e) => setForm({ ...form, organization: e.target.value })}
                placeholder="Optional (Company / Startup / Individual)"
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Practice Area *</label>
              <select
                required
                value={form.practice_area}
                onChange={(e) => setForm({ ...form, practice_area: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B162C]"
              >
                {practiceAreas.map((pa) => (
                  <option key={pa.name} value={pa.name}>
                    {pa.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Client Type</label>
              <select
                value={form.client_type}
                onChange={(e) => setForm({ ...form, client_type: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B162C]"
              >
                {(options.client_types || []).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Jurisdiction / Forum</label>
              <select
                value={form.jurisdiction}
                onChange={(e) => setForm({ ...form, jurisdiction: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B162C]"
              >
                {(options.jurisdictions || []).map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Consultation Mode</label>
              <select
                value={form.consultation_mode}
                onChange={(e) => setForm({ ...form, consultation_mode: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B162C]"
              >
                {(options.modes || []).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preferred Date *</label>
              <input
                type="date"
                required
                min={new Date().toISOString().split("T")[0]}
                value={form.preferred_date}
                onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Urgency</label>
              <select
                value={form.urgency}
                onChange={(e) => setForm({ ...form, urgency: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0B162C]"
              >
                {(options.urgencies || []).map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-stone-100">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-700">
                Available IST Slots for {form.preferred_date} *
              </label>
              {loadingSlots && <span className="text-[11px] text-slate-400">Checking availability...</span>}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(slots.length > 0
                ? slots
                : (options.time_slots || []).map((s) => ({ slot: s, available: true, status: "Available" }))
              ).map((item) => {
                const selected = form.preferred_slot === item.slot && item.available;
                return (
                  <button
                    key={item.slot}
                    type="button"
                    disabled={!item.available}
                    onClick={() => setForm({ ...form, preferred_slot: item.slot })}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-medium transition ${
                      !item.available
                        ? "bg-stone-100 border-stone-200 text-stone-400 cursor-not-allowed line-through"
                        : selected
                        ? "bg-[#0B162C] border-[#0B162C] text-white cursor-pointer"
                        : "bg-white border-stone-300 text-[#0B162C] hover:border-[#C59B43] cursor-pointer"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {item.slot}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded ${
                        !item.available
                          ? "bg-red-50 text-red-600"
                          : selected
                          ? "bg-[#C59B43] text-[#0B162C] font-semibold"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 pt-2 border-t border-stone-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Matter Subject *</label>
              <input
                type="text"
                required
                value={form.matter_title}
                onChange={(e) => setForm({ ...form, matter_title: e.target.value })}
                placeholder="e.g. Founders Agreement / NCLT Section 7 Notice"
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Brief Facts / Legal Query *</label>
              <textarea
                required
                rows={4}
                value={form.matter_summary}
                onChange={(e) => setForm({ ...form, matter_summary: e.target.value })}
                placeholder="Summarize parties involved (for conflict check), key dates, and relief or advice sought..."
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || (slots.length > 0 && !slots.some((s) => s.available))}
            className="w-full py-3.5 rounded-lg bg-[#0B162C] text-white font-semibold text-sm hover:bg-[#17284a] disabled:opacity-60 transition cursor-pointer"
          >
            {submitting ? "Submitting Request..." : "Submit Consultation Request"}
          </button>
        </form>

        <aside className="space-y-5">
          {selectedArea && (
            <div className="bg-[#0B162C] text-white rounded-2xl p-6 border border-[#C59B43]/30">
              <div className="text-xs uppercase tracking-wider text-[#C59B43] font-semibold">
                Selected Practice
              </div>
              <h3 className="mt-2 text-xl font-bold">{selectedArea.title}</h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">{selectedArea.short_summary}</p>
              <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-sm">
                <span className="text-slate-400">Consultation Fee</span>
                <span className="inline-flex items-center font-bold text-[#C59B43]">
                  <IndianRupee className="w-4 h-4" />
                  {Number(selectedArea.consultation_fee_inr || 0).toLocaleString("en-IN")}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                <span>Session Duration</span>
                <span>{selectedArea.duration_minutes} minutes</span>
              </div>
            </div>
          )}

          <div className="bg-white border border-stone-200 rounded-2xl p-6 text-sm space-y-3">
            <div className="flex items-center gap-2 font-bold text-[#0B162C]">
              <Calendar className="w-4 h-4 text-[#9A7426]" />
              Email &amp; Conflict Check
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Confirmation, advocate acceptance, and video/chamber connection details are sent via the firm&apos;s ERPNext Email Account and available anytime on the <Link to="/track" className="text-[#0B162C] font-semibold underline">Track &amp; Email</Link> page.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
