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

  // Email conversation modal state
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

  const handleClientCancel = async (doc) => {
    if (!window.confirm(`Cancel consultation ${doc.name}?`)) return;
    try {
      const res = await api.updateConsultationStatus({ name: doc.name, action: "cancel" });
      setNotice(`Consultation ${doc.name} cancelled. Email status: ${res.email_delivery || "Logged"}.`);
      await loadConsultations();
    } catch (err) {
      setError(err.message || "Could not cancel consultation.");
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
  const isAdvocate = Boolean(session?.is_advocate);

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
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A7426]">
            <UserCheck className="w-3.5 h-3.5" />
            {isAdvocate ? "Dropper Advocate Workbench" : "Dropper Client Portal"}
          </span>
          <h1 className="mt-1 text-3xl font-bold text-[#0B162C]">
            Welcome, {session?.full_name || "Portal User"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Signed in as {session?.user}
            {session?.role_profile ? ` • Profile: ${session.role_profile}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadConsultations}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-slate-700 hover:bg-stone-50 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <Link
            to="/book"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B162C] text-white text-sm font-semibold hover:bg-[#17284a]"
          >
            <Plus className="w-4 h-4 text-[#C59B43]" /> Book Consultation
          </Link>
        </div>
      </div>

      {isAdvocate && emailSetup && (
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
                  System Email active: <strong>{emailSetup.sender_email}</strong> — Accepts &amp; replies are delivered automatically via SMTP and logged on each consultation.
                </>
              ) : (
                <>
                  No outgoing ERPNext Email Account configured yet. Emails are logged in the consultation thread; configure SMTP in ERPNext to send externally.
                </>
              )}
            </span>
          </div>
          {!emailSetup.outgoing_configured && (
            <a
              href="/app/email-account"
              className="font-semibold underline text-[#0B162C] hover:text-[#9A7426]"
            >
              Configure Email Account →
            </a>
          )}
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
          { label: "Total Shown", value: counts.total || 0, color: "text-[#0B162C]" },
          { label: "Pending Review", value: counts["Pending Review"] || 0, color: "text-amber-700" },
          { label: "Accepted", value: counts["Accepted"] || 0, color: "text-emerald-700" },
          { label: "Completed", value: counts["Completed"] || 0, color: "text-slate-700" },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-stone-200 rounded-xl p-4">
            <div className="text-xs text-slate-500">{kpi.label}</div>
            <div className={`mt-1 font-serif-display text-3xl font-bold ${kpi.color}`}>{kpi.value}</div>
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
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                statusFilter === tab
                  ? "bg-[#0B162C] text-white"
                  : "bg-white border border-stone-200 text-slate-700 hover:border-[#C59B43]"
              }`}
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
            className="w-full pl-9 pr-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm focus:outline-none focus:border-[#0B162C]"
          />
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>
      )}

      {/* List */}
      {loading ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center text-sm text-slate-500">
          Loading consultations...
        </div>
      ) : consultations.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center">
          <p className="text-slate-600 text-sm">No consultations found for this filter.</p>
          <Link
            to="/book"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B162C] text-white text-sm font-semibold"
          >
            Book a Consultation
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {consultations.map((c) => (
            <div key={c.name} className="bg-white border border-stone-200 rounded-xl p-5 sm:p-6 shadow-xs">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-stone-100 text-[#0B162C]">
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
                    <span className="text-xs font-medium text-[#9A7426]">• {c.urgency}</span>
                  </div>

                  <h3 className="text-lg font-bold text-[#0B162C]">{c.matter_title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{c.matter_summary}</p>

                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                    <div>
                      <strong className="text-[#0B162C]">Client:</strong> {c.client_name}
                      {c.organization ? ` (${c.organization})` : ""}
                    </div>
                    <div>
                      <strong className="text-[#0B162C]">Contact:</strong> {c.client_email} • {c.client_phone}
                    </div>
                    <div>
                      <strong className="text-[#0B162C]">Forum / Mode:</strong> {c.jurisdiction} • {c.consultation_mode}
                    </div>
                    <div>
                      <strong className="text-[#0B162C]">Requested:</strong> {c.preferred_date} ({c.preferred_slot})
                    </div>
                    <div>
                      <strong className="text-[#0B162C]">Confirmed:</strong>{" "}
                      {c.confirmed_date ? `${c.confirmed_date} (${c.confirmed_slot})` : "Awaiting confirmation"}
                    </div>
                    <div>
                      <strong className="text-[#0B162C]">Fee:</strong> ₹{Number(c.fee_inr || 0).toLocaleString("en-IN")}
                    </div>
                  </div>

                  {(c.assigned_advocate_name || c.meeting_link || c.client_remarks || c.advocate_notes) && (
                    <div className="mt-3 p-3.5 rounded-lg bg-[#FAF8F4] border border-stone-200 space-y-1.5 text-xs">
                      {c.assigned_advocate_name && (
                        <div>
                          <strong className="text-[#0B162C]">Assigned Counsel:</strong> {c.assigned_advocate_name}
                        </div>
                      )}
                      {c.meeting_link && (
                        <div className="flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5 text-[#9A7426]" />
                          <strong className="text-[#0B162C]">Connection / Chambers:</strong> {c.meeting_link}
                        </div>
                      )}
                      {c.client_remarks && (
                        <div className="flex items-start gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#9A7426] mt-0.5" />
                          <span>
                            <strong className="text-[#0B162C]">Remarks:</strong> {c.client_remarks}
                          </span>
                        </div>
                      )}
                      {isAdvocate && c.advocate_notes && (
                        <div className="text-slate-600 pt-1 border-t border-stone-200">
                          <strong className="text-[#0B162C]">Internal Advocate Notes:</strong> {c.advocate_notes}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
                  <button
                    onClick={() => openThread(c)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B162C] text-white text-xs font-semibold hover:bg-[#17284a] cursor-pointer"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#C59B43]" /> Email Thread
                  </button>
                  {isAdvocate ? (
                    <>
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
                    </>
                  ) : (
                    ["Pending Review", "Accepted", "Rescheduled"].includes(c.status) && (
                      <button
                        onClick={() => handleClientCancel(c)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Cancel Booking
                      </button>
                    )
                  )}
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
                <h2 className="text-xl font-bold text-[#0B162C] capitalize">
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
                  placeholder="https://meet.dropper.in/... or Connaught Place Chambers"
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
                  className="px-5 py-2 rounded-lg bg-[#0B162C] text-white font-semibold text-sm hover:bg-[#17284a] disabled:opacity-60 cursor-pointer"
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
                <h2 className="text-lg font-bold text-[#0B162C]">Email Conversation Thread</h2>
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
                        : "bg-[#FAF8F4] border-[#C59B43]/30 mr-4"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1 text-[11px] text-slate-500">
                      <span className="font-semibold text-[#0B162C]">
                        {msg.sender_full_name || msg.sender} ({msg.sent_or_received})
                      </span>
                      <span>{String(msg.creation).slice(0, 16)}</span>
                    </div>
                    {msg.subject && <div className="font-semibold text-[#0B162C] mb-1">{msg.subject}</div>}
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
                placeholder={
                  isAdvocate
                    ? `Reply to ${threadDoc.client_email} via system email...`
                    : "Send a reply to your assigned Dropper counsel..."
                }
                className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#0B162C]"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Sent via: {emailSetup?.sender_email || "System Email (ERPNext Communication)"}
                </span>
                <button
                  type="submit"
                  disabled={sendingReply}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B162C] text-white text-xs font-semibold hover:bg-[#17284a] disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 text-[#C59B43]" />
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
