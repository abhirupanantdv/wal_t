import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  XCircle,
  CalendarClock,
  Search,
  UserCheck,
  Video,
  FileText,
  Plus,
  RefreshCw,
  Mail,
  Send,
  AlertTriangle,
} from "lucide-react";
import { api } from "../api";

const STATUS_BADGES = {
  "Pending Review": "bg-amber-50 text-amber-800 border-amber-200",
  Accepted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Rescheduled: "bg-sky-50 text-sky-800 border-sky-200",
  Completed: "bg-slate-100 text-slate-800 border-slate-300",
  Declined: "bg-red-50 text-red-800 border-red-200",
  Cancelled: "bg-stone-100 text-stone-600 border-stone-300",
};

const STATUS_TABS = ["All", "Pending Review", "Accepted", "Rescheduled", "Completed", "Declined", "Cancelled"];

export default function PortalDashboardPage({ firmData, onSessionChange }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [activeDoc, setActiveDoc] = useState(null);
  const [modalAction, setModalAction] = useState("accept");
  const [modalForm, setModalForm] = useState({
    confirmed_date: "",
    confirmed_slot: "",
    assigned_advocate: "",
    meeting_link: "",
    client_remarks: "",
    advocate_notes: "",
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [threadDoc, setThreadDoc] = useState(null);
  const [threadMsgs, setThreadMsgs] = useState([]);
  const [loadingThread, setLoadingThread] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const navigate = useNavigate();

  const loadConsultations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getConsultations(statusFilter, search);
      setData(res);
      if (onSessionChange && res.session) onSessionChange(res.session);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        navigate("/portal-login", { replace: true });
      } else {
        setError(err.message || "Failed to load consultations.");
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, navigate, onSessionChange]);

  useEffect(() => {
    loadConsultations();
  }, [loadConsultations]);

  const openActionModal = (doc, action) => {
    setActiveDoc(doc);
    setModalAction(action);
    setModalForm({
      confirmed_date: doc.confirmed_date || doc.preferred_date || "",
      confirmed_slot: doc.confirmed_slot || doc.preferred_slot || "10:30 AM IST",
      assigned_advocate: doc.assigned_advocate || data?.session?.user || "",
      meeting_link: doc.meeting_link || "",
      client_remarks: doc.client_remarks || "",
      advocate_notes: doc.advocate_notes || "",
    });
  };

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    if (!activeDoc) return;
    setSaving(true);
    setNotice("");
    try {
      const res = await api.updateConsultationStatus({
        name: activeDoc.name,
        action: modalAction,
        ...modalForm,
      });
      setActiveDoc(null);
      setNotice(`Consultation ${res.name} updated to ${res.status}. Email status: ${res.email_delivery || "Logged"}.`);
      await loadConsultations();
    } catch (err) {
      setError(err.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  const openThread = async (doc) => {
    setThreadDoc(doc);
    setThreadMsgs([]);
    setReplyText("");
    setLoadingThread(true);
    try {
      const res = await api.getConsultationThread(doc.name);
      setThreadMsgs(res.thread || []);
    } catch (err) {
      setError(err.message || "Could not load conversation thread.");
    } finally {
      setLoadingThread(false);
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!threadDoc || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await api.replyConsultationEmail(threadDoc.name, replyText);
      setThreadMsgs(res.thread || []);
      setReplyText("");
      setNotice(`Email reply recorded (${res.email_delivery}).`);
    } catch (err) {
      setError(err.message || "Could not send email reply.");
    } finally {
      setSendingReply(false);
    }
  };

  const session = data?.session;
  const consultations = data?.consultations || [];
  const advocates = data?.advocates || [];
  const emailSetup = data?.email_setup;

  const counts = consultations.reduce(
    (acc, c) => {
      acc.total += 1;
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    },
    { total: 0 }
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-muted)" }}>
            <UserCheck className="w-3.5 h-3.5" />
            {firmData?.firm?.name || "Dropper"} Counsel Workbench
          </span>
          <h1 className="mt-1 text-3xl font-bold" style={{ color: "var(--bg-dark)" }}>
            Welcome, {session?.full_name || "Counsel"}
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            Signed in as {session?.user}
            {session?.role_profile ? ` • ${session.role_profile}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadConsultations}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm cursor-pointer"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)", color: "var(--text-main)" }}
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-sm font-semibold"
            style={{ backgroundColor: "var(--bg-dark)" }}
          >
            <Plus className="w-4 h-4" style={{ color: "var(--accent)" }} /> New Booking
          </Link>
        </div>
      </div>

      {emailSetup && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs ${
            emailSetup.outgoing_configured
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {emailSetup.outgoing_configured ? (
              <Mail className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            )}
            <span>
              {emailSetup.outgoing_configured ? (
                <>
                  System Email active: <strong>{emailSetup.sender_email}</strong> — Acceptances and replies are delivered automatically.
                </>
              ) : (
                <>
                  Outgoing mail server is not configured yet. Messages are saved in each consultation&apos;s email thread; contact your administrator to enable SMTP delivery.
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {notice && (
        <div className="flex items-center justify-between gap-2 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          <span>{notice}</span>
          <button onClick={() => setNotice("")} className="text-xs font-semibold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Shown", value: counts.total || 0, color: "var(--bg-dark)" },
          { label: "Pending Review", value: counts["Pending Review"] || 0, color: "#B45309" },
          { label: "Accepted", value: counts["Accepted"] || 0, color: "#047857" },
          { label: "Completed", value: counts["Completed"] || 0, color: "#334155" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="border rounded-xl p-4"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
          >
            <div className="text-xs" style={{ color: "var(--text-muted)" }}>{kpi.label}</div>
            <div className="mt-1 font-serif-display text-3xl font-bold" style={{ color: kpi.color }}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className="px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer border"
              style={
                statusFilter === tab
                  ? { backgroundColor: "var(--bg-dark)", color: "#FFFFFF", borderColor: "var(--bg-dark)" }
                  : { backgroundColor: "var(--bg-surface)", color: "var(--text-main)", borderColor: "var(--border-color)" }
              }
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, client, matter..."
            className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>
      )}

      {/* List */}
      {loading ? (
        <div className="border rounded-xl p-12 text-center text-sm" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)", color: "var(--text-muted)" }}>
          Loading consultations...
        </div>
      ) : consultations.length === 0 ? (
        <div className="border rounded-xl p-12 text-center" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>No consultations found for this filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {consultations.map((c) => (
            <div
              key={c.name}
              className="border rounded-xl p-5 sm:p-6 shadow-xs"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-color)" }}
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-stone-100" style={{ color: "var(--bg-dark)" }}>
                      {c.name}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                        STATUS_BADGES[c.status] || "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {c.status}
                    </span>
                    <span className="text-xs text-slate-500">• {c.practice_area}</span>
                    <span className="text-xs font-medium" style={{ color: "var(--accent-muted)" }}>• {c.urgency}</span>
                  </div>

                  <h3 className="text-lg font-bold" style={{ color: "var(--bg-dark)" }}>{c.matter_title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{c.matter_summary}</p>

                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                    <div>
                      <strong style={{ color: "var(--bg-dark)" }}>Client:</strong> {c.client_name}
                      {c.organization ? ` (${c.organization})` : ""}
                    </div>
                    <div>
                      <strong style={{ color: "var(--bg-dark)" }}>Contact:</strong> {c.client_email} • {c.client_phone}
                    </div>
                    <div>
                      <strong style={{ color: "var(--bg-dark)" }}>Forum / Mode:</strong> {c.jurisdiction} • {c.consultation_mode}
                    </div>
                    <div>
                      <strong style={{ color: "var(--bg-dark)" }}>Requested:</strong> {c.preferred_date} ({c.preferred_slot})
                    </div>
                    <div>
                      <strong style={{ color: "var(--bg-dark)" }}>Confirmed:</strong>{" "}
                      {c.confirmed_date ? `${c.confirmed_date} (${c.confirmed_slot})` : "Awaiting confirmation"}
                    </div>
                    <div>
                      <strong style={{ color: "var(--bg-dark)" }}>Fee:</strong> ₹{Number(c.fee_inr || 0).toLocaleString("en-IN")}
                    </div>
                  </div>

                  {(c.assigned_advocate_name || c.meeting_link || c.client_remarks || c.advocate_notes) && (
                    <div
                      className="mt-3 p-3.5 rounded-lg border space-y-1.5 text-xs"
                      style={{ backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)" }}
                    >
                      {c.assigned_advocate_name && (
                        <div>
                          <strong style={{ color: "var(--bg-dark)" }}>Assigned Counsel:</strong> {c.assigned_advocate_name}
                        </div>
                      )}
                      {c.meeting_link && (
                        <div className="flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5" style={{ color: "var(--accent-muted)" }} />
                          <strong style={{ color: "var(--bg-dark)" }}>Connection / Chambers:</strong> {c.meeting_link}
                        </div>
                      )}
                      {c.client_remarks && (
                        <div className="flex items-start gap-1.5">
                          <FileText className="w-3.5 h-3.5 mt-0.5" style={{ color: "var(--accent-muted)" }} />
                          <span>
                            <strong style={{ color: "var(--bg-dark)" }}>Remarks:</strong> {c.client_remarks}
                          </span>
                        </div>
                      )}
                      {c.advocate_notes && (
                        <div className="pt-1 border-t" style={{ borderColor: "var(--border-color)", color: "var(--text-muted)" }}>
                          <strong style={{ color: "var(--bg-dark)" }}>Internal Advocate Notes:</strong> {c.advocate_notes}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => openThread(c)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-semibold cursor-pointer"
                    style={{ backgroundColor: "var(--bg-dark)" }}
                  >
                    <Mail className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} /> Email Thread
                  </button>
                  <button
                    onClick={() => openActionModal(c, "accept")}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Accept &amp; Email
                  </button>
                  <button
                    onClick={() => openActionModal(c, "reschedule")}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 cursor-pointer"
                  >
                    <CalendarClock className="w-3.5 h-3.5" /> Reschedule
                  </button>
                  <button
                    onClick={() => openActionModal(c, "complete")}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-slate-700 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" /> Complete
                  </button>
                  <button
                    onClick={() => openActionModal(c, "decline")}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Decline
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Advocate Review Modal */}
      {activeDoc && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <div className="text-xs font-mono text-slate-500">{activeDoc.name}</div>
                <h2 className="text-xl font-bold capitalize" style={{ color: "var(--bg-dark)" }}>
                  {modalAction} Consultation &amp; Notify Client
                </h2>
              </div>
              <button
                onClick={() => setActiveDoc(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleActionSubmit} className="space-y-3.5 text-sm">
              {(modalAction === "accept" || modalAction === "reschedule") && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Confirmed Date</label>
                    <input
                      type="date"
                      value={modalForm.confirmed_date}
                      onChange={(e) => setModalForm({ ...modalForm, confirmed_date: e.target.value })}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Confirmed Slot</label>
                    <select
                      value={modalForm.confirmed_slot}
                      onChange={(e) => setModalForm({ ...modalForm, confirmed_slot: e.target.value })}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
                    >
                      {(firmData?.options?.time_slots || []).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Advocate</label>
                <select
                  value={modalForm.assigned_advocate}
                  onChange={(e) => setModalForm({ ...modalForm, assigned_advocate: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">-- Keep / Current User --</option>
                  {advocates.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.full_name} ({a.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Connection Link / Video URL / Chamber Address
                </label>
                <input
                  type="text"
                  value={modalForm.meeting_link}
                  onChange={(e) => setModalForm({ ...modalForm, meeting_link: e.target.value })}
                  placeholder="https://meet.dropper.in/... or New Delhi Chambers"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Remarks Emailed to Client
                </label>
                <textarea
                  rows={2}
                  value={modalForm.client_remarks}
                  onChange={(e) => setModalForm({ ...modalForm, client_remarks: e.target.value })}
                  placeholder="Documents to bring, video instructions, or reason..."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Internal Advocate Notes (Private)
                </label>
                <textarea
                  rows={2}
                  value={modalForm.advocate_notes}
                  onChange={(e) => setModalForm({ ...modalForm, advocate_notes: e.target.value })}
                  placeholder="Conflict check notes, precedent refs..."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveDoc(null)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-slate-700 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg text-white font-semibold text-sm disabled:opacity-60 cursor-pointer"
                  style={{ backgroundColor: "var(--bg-dark)" }}
                >
                  {saving ? "Saving & Sending Email..." : `Confirm ${modalAction} & Email`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Email Conversation Thread Modal */}
      {threadDoc && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <div className="text-xs font-mono text-slate-500">
                  {threadDoc.name} • {threadDoc.client_email}
                </div>
                <h2 className="text-lg font-bold" style={{ color: "var(--bg-dark)" }}>Email Conversation Thread</h2>
              </div>
              <button
                onClick={() => setThreadDoc(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {loadingThread ? (
                <p className="text-xs text-slate-500 py-6 text-center">Loading conversation...</p>
              ) : threadMsgs.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No email messages logged yet.</p>
              ) : (
                threadMsgs.map((msg) => (
                  <div
                    key={msg.name}
                    className={`p-3.5 rounded-xl border text-xs ${
                      msg.sent_or_received === "Received"
                        ? "bg-stone-50 border-stone-200 ml-4"
                        : "mr-4"
                    }`}
                    style={
                      msg.sent_or_received !== "Received"
                        ? { backgroundColor: "var(--bg-primary)", borderColor: "var(--border-color)" }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-2 mb-1 text-[11px] text-slate-500">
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
                ))
              )}
            </div>

            <form onSubmit={handleSendReply} className="pt-3 border-t border-stone-100 space-y-2.5">
              <textarea
                rows={3}
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${threadDoc.client_email} via system email...`}
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Sent via: {emailSetup?.sender_email || "Firm System Email"}
                </span>
                <button
                  type="submit"
                  disabled={sendingReply}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-semibold disabled:opacity-60 cursor-pointer"
                  style={{ backgroundColor: "var(--bg-dark)" }}
                >
                  <Send className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                  {sendingReply ? "Sending..." : "Send Email Reply"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
