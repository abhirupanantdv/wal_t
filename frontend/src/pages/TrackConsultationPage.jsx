import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, Mail, Send, Video, Calendar, UserCheck, AlertCircle, CheckCircle2 } from "lucide-react";
import { api } from "../api";

export default function TrackConsultationPage() {
  const [searchParams] = useSearchParams();
  const [refCode, setRefCode] = useState(searchParams.get("ref") || "");
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyNotice, setReplyNotice] = useState("");

  const fetchStatus = async (rCode, rEmail) => {
    if (!rCode || !rEmail) return;
    setLoading(true);
    setError("");
    try {
      const res = await api.trackConsultation(rCode, rEmail);
      setResult(res);
    } catch (err) {
      setResult(null);
      setError(err.message || "Consultation not found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const r = searchParams.get("ref");
    const e = searchParams.get("email");
    if (r && e) {
      setRefCode(r);
      setEmail(e);
      fetchStatus(r, e);
    }
  }, [searchParams]);

  const handleLookup = (e) => {
    e.preventDefault();
    fetchStatus(refCode, email);
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !result?.consultation) return;
    setSending(true);
    setReplyNotice("");
    setError("");
    try {
      const res = await api.guestReplyConsultation(
        result.consultation.name,
        result.consultation.client_email,
        replyText
      );
      setResult((prev) => ({ ...prev, thread: res.thread }));
      setReplyText("");
      setReplyNotice(`Reply sent (${res.email_delivery}).`);
    } catch (err) {
      setError(err.message || "Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  const c = result?.consultation;
  const thread = result?.thread || [];
  const emailSetup = result?.email_setup;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent-muted)" }}>
          Consultation Tracker &amp; Correspondence
        </span>
        <h1 className="mt-2 text-3xl font-bold" style={{ color: "var(--bg-dark)" }}>
          Track Consultation &amp; Email Thread
        </h1>
        <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
          Enter your Reference ID and Email Address to check confirmation status, connection link, and reply directly to our counsel email thread.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="border rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end shadow-xs"
        style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
      >
        <div>
          <label className="block text-xs font-semibold mb-1.5">Reference Code *</label>
          <input
            type="text"
            required
            value={refCode}
            onChange={(e) => setRefCode(e.target.value)}
            placeholder="DRP-CON-2026-00001"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">Email Address *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="client@example.in"
            className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg text-white font-semibold text-sm disabled:opacity-60 cursor-pointer"
          style={{ backgroundColor: "var(--bg-dark)" }}
        >
          <Search className="w-4 h-4" style={{ color: "var(--accent)" }} />
          {loading ? "Looking up..." : "View Consultation"}
        </button>
      </form>

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {c && (
        <div className="space-y-6">
          <div className="border rounded-2xl p-6 space-y-4" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border-color)" }}>
              <div>
                <div className="font-mono text-xs text-slate-500">{c.name}</div>
                <h2 className="text-xl font-bold" style={{ color: "var(--bg-dark)" }}>{c.matter_title}</h2>
              </div>
              <span
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: "var(--bg-dark)", color: "var(--accent)" }}
              >
                {c.status}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 mt-0.5" style={{ color: "var(--accent-muted)" }} />
                <div>
                  <div className="text-xs text-slate-500">Confirmed / Requested Slot</div>
                  <div className="font-semibold" style={{ color: "var(--bg-dark)" }}>
                    {c.confirmed_date || c.preferred_date} ({c.confirmed_slot || c.preferred_slot})
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <UserCheck className="w-4 h-4 mt-0.5" style={{ color: "var(--accent-muted)" }} />
                <div>
                  <div className="text-xs text-slate-500">Assigned Counsel</div>
                  <div className="font-semibold" style={{ color: "var(--bg-dark)" }}>
                    {c.assigned_advocate_name || "Awaiting partner assignment"}
                  </div>
                </div>
              </div>
              <div
                className="sm:col-span-2 flex items-start gap-2.5 p-3.5 rounded-xl border"
                style={{ backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)" }}
              >
                <Video className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--accent-muted)" }} />
                <div>
                  <div className="text-xs text-slate-500">Connection / Chamber Details</div>
                  <div className="font-semibold" style={{ color: "var(--bg-dark)" }}>
                    {c.meeting_link || "Connection link or chamber address will appear here once accepted by counsel."}
                  </div>
                  {c.client_remarks && (
                    <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Remarks: {c.client_remarks}</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="border rounded-2xl p-6 space-y-4" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border-color)" }}>
              <div className="flex items-center gap-2 font-bold" style={{ color: "var(--bg-dark)" }}>
                <Mail className="w-4 h-4" style={{ color: "var(--accent-muted)" }} />
                Email Conversation Thread
              </div>
              <span className="text-[11px] text-slate-500">
                System Email: {emailSetup?.sender_email || "Chambers Correspondence"}
              </span>
            </div>

            {thread.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No messages logged yet.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {thread.map((msg) => (
                  <div
                    key={msg.name}
                    className={`p-4 rounded-xl border text-xs ${
                      msg.sent_or_received === "Received"
                        ? "bg-stone-50 border-stone-200 ml-6"
                        : "mr-6"
                    }`}
                    style={
                      msg.sent_or_received !== "Received"
                        ? { backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)" }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px] text-slate-500">
                      <span className="font-semibold" style={{ color: "var(--bg-dark)" }}>
                        {msg.sender_full_name || msg.sender} ({msg.sent_or_received})
                      </span>
                      <span>{String(msg.creation).slice(0, 16)}</span>
                    </div>
                    {msg.subject && <div className="font-semibold mb-1" style={{ color: "var(--bg-dark)" }}>{msg.subject}</div>}
                    <div
                      className="text-slate-700 prose prose-xs max-w-none"
                      dangerouslySetInnerHTML={{ __html: msg.content }}
                    />
                  </div>
                ))}
              </div>
            )}

            {replyNotice && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg">
                <CheckCircle2 className="w-4 h-4" /> {replyNotice}
              </div>
            )}

            <form onSubmit={handleReply} className="pt-2 border-t space-y-2.5" style={{ borderColor: "var(--border-color)" }}>
              <textarea
                rows={3}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply regarding your consultation date, documents, or questions..."
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: "var(--bg-dark)" }}
              >
                <Send className="w-4 h-4" style={{ color: "var(--accent)" }} />
                {sending ? "Sending Reply..." : "Send Reply"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
