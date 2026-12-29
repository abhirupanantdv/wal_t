const getCsrf = () => {
  if (typeof window !== "undefined" && window.csrf_token && !window.csrf_token.includes("{{") && window.csrf_token !== "None") {
    return window.csrf_token;
  }
  return "";
};

const syncCsrf = (res) => {
  const token = res?.session?.csrf_token || res?.csrf_token;
  if (token && typeof window !== "undefined") {
    window.csrf_token = token;
  }
  return res;
};

export async function frappeCall(method, params = {}, httpMethod = "GET") {
  const url = `/api/method/${method}`;
  const headers = {
    Accept: "application/json",
  };

  let fetchUrl = url;
  const options = {
    method: httpMethod,
    credentials: "include",
    headers,
  };

  if (httpMethod === "GET") {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    });
    const qStr = qs.toString();
    if (qStr) fetchUrl += `?${qStr}`;
  } else {
    headers["Content-Type"] = "application/json";
    const csrf = getCsrf();
    if (csrf) headers["X-Frappe-CSRF-Token"] = csrf;
    options.body = JSON.stringify(params);
  }

  const res = await fetch(fetchUrl, options);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    let msg = data?.exception || data?._server_messages || data?.message || `Request failed (${res.status})`;
    if (typeof msg === "string" && msg.startsWith("[")) {
      try {
        const parsed = JSON.parse(msg);
        const first = typeof parsed[0] === "string" ? JSON.parse(parsed[0]) : parsed[0];
        msg = first?.message || msg;
      } catch {
        // ignore JSON parse fallback
      }
    }
    if (typeof msg === "string" && msg.includes(":")) {
      msg = msg.split(":").slice(1).join(":").trim() || msg;
    }
    const err = new Error(String(msg).replace(/<[^>]+>/g, ""));
    err.status = res.status;
    throw err;
  }

  return data.message ?? data;
}

export const api = {
  getPublicFirmData: () => frappeCall("app_ui.api.get_public_firm_data", {}, "GET").then(syncCsrf),
  getSlotAvailability: (date) => frappeCall("app_ui.api.get_slot_availability", { date }, "GET"),
  bookConsultation: (payload) => frappeCall("app_ui.api.book_consultation", payload, "POST"),
  trackConsultation: (reference_code, client_email) =>
    frappeCall("app_ui.api.track_consultation", { reference_code, client_email }, "GET"),
  guestReplyConsultation: (reference_code, client_email, message) =>
    frappeCall("app_ui.api.guest_reply_consultation", { reference_code, client_email, message }, "POST"),
  portalLogin: (usr, pwd) => frappeCall("app_ui.api.portal_login", { usr, pwd }, "POST").then(syncCsrf),
  portalLogout: () =>
    frappeCall("app_ui.api.portal_logout", {}, "POST").then((r) => {
      if (typeof window !== "undefined") window.csrf_token = "";
      return r;
    }),
  getPortalSession: () => frappeCall("app_ui.api.get_portal_session", {}, "GET").then(syncCsrf),
  getConsultations: (status, search) =>
    frappeCall("app_ui.api.get_consultations", { status, search }, "GET").then(syncCsrf),
  getConsultationThread: (name) => frappeCall("app_ui.api.get_consultation_thread", { name }, "GET"),
  replyConsultationEmail: (name, message) =>
    frappeCall("app_ui.api.reply_consultation_email", { name, message }, "POST"),
  updateConsultationStatus: (payload) =>
    frappeCall("app_ui.api.update_consultation_status", payload, "POST"),
};
