import frappe
from frappe import _
from frappe.auth import LoginManager
from frappe.utils import escape_html, get_url, sanitize_html, validate_email_address

PORTAL_ROLE = "Law Portal User"
ADVOCATE_ROLE = "Law Firm Advocate"

DEFAULT_TIME_SLOTS = [
	"10:30 AM IST",
	"12:00 PM IST",
	"03:00 PM IST",
	"04:30 PM IST",
	"06:00 PM IST",
]

JURISDICTIONS = [
	"Supreme Court / Delhi NCR",
	"Bombay High Court / Mumbai",
	"Karnataka High Court / Bengaluru",
	"Madras High Court / Chennai",
	"Telangana High Court / Hyderabad",
	"NCLT / Regulatory Tribunals",
	"Pan-India / Advisory",
]

MODES = ["Video Conference", "In-Person (Chambers)", "Telephone Call"]
CLIENT_TYPES = ["Individual / NRI", "Startup / MSME", "Corporate / Enterprise", "PSU / Institution"]
URGENCIES = ["Standard (3-5 days)", "Priority (24-48 hrs)", "Urgent / Caveat / Injunction"]

THEME_PALETTES = {
	"Alabaster Light & Navy": {
		"name": "Alabaster Light & Navy",
		"is_light": True,
		"bg_primary": "#F8FAFC",
		"bg_surface": "#FFFFFF",
		"bg_muted": "#EEF2F6",
		"bg_dark": "#0F172A",
		"bg_dark_alt": "#1E293B",
		"header_bg": "#FFFFFF",
		"header_text": "#0F172A",
		"hero_bg": "#F1F5F9",
		"hero_text": "#0F172A",
		"hero_subtext": "#475569",
		"footer_bg": "#F1F5F9",
		"footer_text": "#334155",
		"btn_bg": "#0F172A",
		"btn_text": "#FFFFFF",
		"accent": "#1E3A8A",
		"accent_hover": "#1D4ED8",
		"accent_text": "#FFFFFF",
		"accent_muted": "#B45309",
		"text_main": "#0F172A",
		"text_muted": "#475569",
		"border_color": "#E2E8F0",
	},
	"Pure Daylight & Slate": {
		"name": "Pure Daylight & Slate",
		"is_light": True,
		"bg_primary": "#FAF9F6",
		"bg_surface": "#FFFFFF",
		"bg_muted": "#F3F1EC",
		"bg_dark": "#1E293B",
		"bg_dark_alt": "#0F172A",
		"header_bg": "#FFFFFF",
		"header_text": "#111827",
		"hero_bg": "#FAF9F6",
		"hero_text": "#111827",
		"hero_subtext": "#4B5563",
		"footer_bg": "#F3F1EC",
		"footer_text": "#374151",
		"btn_bg": "#B45309",
		"btn_text": "#FFFFFF",
		"accent": "#B45309",
		"accent_hover": "#92400E",
		"accent_text": "#FFFFFF",
		"accent_muted": "#92400E",
		"text_main": "#111827",
		"text_muted": "#4B5563",
		"border_color": "#E5E7EB",
	},
	"Sovereign Navy & Gold": {
		"name": "Sovereign Navy & Gold",
		"is_light": False,
		"bg_primary": "#FAF8F4",
		"bg_surface": "#FFFFFF",
		"bg_muted": "#EFECE4",
		"bg_dark": "#0B162C",
		"bg_dark_alt": "#081020",
		"header_bg": "#0B162C",
		"header_text": "#FFFFFF",
		"hero_bg": "#0B162C",
		"hero_text": "#FFFFFF",
		"hero_subtext": "#CBD5E1",
		"footer_bg": "#0B162C",
		"footer_text": "#CBD5E1",
		"btn_bg": "#C59B43",
		"btn_text": "#0B162C",
		"accent": "#C59B43",
		"accent_hover": "#D6AD55",
		"accent_text": "#0B162C",
		"accent_muted": "#9A7426",
		"text_main": "#111827",
		"text_muted": "#475569",
		"border_color": "#E7E5E4",
	},
	"Judicial Emerald & Parchment": {
		"name": "Judicial Emerald & Parchment",
		"is_light": False,
		"bg_primary": "#F6F7F2",
		"bg_surface": "#FFFFFF",
		"bg_muted": "#EAECE3",
		"bg_dark": "#0D2B22",
		"bg_dark_alt": "#081E18",
		"header_bg": "#0D2B22",
		"header_text": "#FFFFFF",
		"hero_bg": "#0D2B22",
		"hero_text": "#FFFFFF",
		"hero_subtext": "#D1FAE5",
		"footer_bg": "#0D2B22",
		"footer_text": "#D1D5DB",
		"btn_bg": "#C49A45",
		"btn_text": "#0D2B22",
		"accent": "#C49A45",
		"accent_hover": "#D4AC5A",
		"accent_text": "#0D2B22",
		"accent_muted": "#8A6A22",
		"text_main": "#10201A",
		"text_muted": "#4B5D56",
		"border_color": "#DFE3D8",
	},
	"Supreme Charcoal & Crimson": {
		"name": "Supreme Charcoal & Crimson",
		"is_light": False,
		"bg_primary": "#F9F8F6",
		"bg_surface": "#FFFFFF",
		"bg_muted": "#EFECE9",
		"bg_dark": "#141417",
		"bg_dark_alt": "#0B0B0D",
		"header_bg": "#141417",
		"header_text": "#FFFFFF",
		"hero_bg": "#141417",
		"hero_text": "#FFFFFF",
		"hero_subtext": "#D4D4D8",
		"footer_bg": "#141417",
		"footer_text": "#D4D4D8",
		"btn_bg": "#B23A3B",
		"btn_text": "#FFFFFF",
		"accent": "#B23A3B",
		"accent_hover": "#C84B4C",
		"accent_text": "#FFFFFF",
		"accent_muted": "#8F2627",
		"text_main": "#18181B",
		"text_muted": "#52525B",
		"border_color": "#E4E4E7",
	},
	"Royal Indigo & Silver": {
		"name": "Royal Indigo & Silver",
		"is_light": False,
		"bg_primary": "#F6F8FC",
		"bg_surface": "#FFFFFF",
		"bg_muted": "#E9EEF7",
		"bg_dark": "#151936",
		"bg_dark_alt": "#0E1126",
		"header_bg": "#151936",
		"header_text": "#FFFFFF",
		"hero_bg": "#151936",
		"hero_text": "#FFFFFF",
		"hero_subtext": "#CBD5E1",
		"footer_bg": "#151936",
		"footer_text": "#CBD5E1",
		"btn_bg": "#6366F1",
		"btn_text": "#FFFFFF",
		"accent": "#6366F1",
		"accent_hover": "#7578F5",
		"accent_text": "#FFFFFF",
		"accent_muted": "#4338CA",
		"text_main": "#0F172A",
		"text_muted": "#475569",
		"border_color": "#E2E8F0",
	},
	"Heritage Teak & Ivory": {
		"name": "Heritage Teak & Ivory",
		"is_light": False,
		"bg_primary": "#FBF8F3",
		"bg_surface": "#FFFFFF",
		"bg_muted": "#F2EAE0",
		"bg_dark": "#231914",
		"bg_dark_alt": "#18110D",
		"header_bg": "#231914",
		"header_text": "#FFFFFF",
		"hero_bg": "#231914",
		"hero_text": "#FFFFFF",
		"hero_subtext": "#E7DDD3",
		"footer_bg": "#231914",
		"footer_text": "#D6CCC2",
		"btn_bg": "#C0723B",
		"btn_text": "#FFFFFF",
		"accent": "#C0723B",
		"accent_hover": "#D1834C",
		"accent_text": "#FFFFFF",
		"accent_muted": "#965224",
		"text_main": "#1F1612",
		"text_muted": "#5C4D45",
		"border_color": "#E8DFD5",
	},
}

def _get_settings_and_company() -> tuple[dict, dict, list[dict]]:
	settings_doc = frappe.get_single("Law Portal Settings")
	company_name = settings_doc.company or frappe.db.get_value("Company", {"company_name": "Dropper"}, "name") or frappe.defaults.get_global_default("company")

	company = {}
	if company_name and frappe.db.exists("Company", company_name):
		company = frappe.db.get_value(
			"Company",
			company_name,
			[
				"name",
				"company_name",
				"abbr",
				"country",
				"default_currency",
				"email",
				"phone_no",
				"website",
				"company_description",
				"custom_firm_subtitle",
			],
			as_dict=True,
		) or {}

	chambers = []
	if company_name:
		chambers = frappe.get_all(
			"Warehouse",
			filters={
				"company": company_name,
				"is_group": 0,
				"disabled": 0,
				"custom_is_chamber_branch": 1,
			},
			fields=[
				"name",
				"warehouse_name",
				"address_line_1",
				"address_line_2",
				"city",
				"state",
				"pin",
				"phone_no",
				"mobile_no",
				"email_id",
				"custom_chamber_timings",
				"custom_managing_partner",
			],
			order_by="creation asc",
		)

	raw_slots = (settings_doc.available_time_slots or "").splitlines()
	slots = [s.strip() for s in raw_slots if s.strip()] or DEFAULT_TIME_SLOTS

	theme_name = settings_doc.active_theme or "Sovereign Navy & Gold"
	theme = THEME_PALETTES.get(theme_name, THEME_PALETTES["Sovereign Navy & Gold"])

	raw_points = (settings_doc.bci_disclaimer_points or "").splitlines()
	disclaimer_points = [p.strip() for p in raw_points if p.strip()]

	insights = []
	for line in (settings_doc.legal_insights or "").splitlines():
		parts = [p.strip() for p in line.split("|")]
		if len(parts) >= 3 and parts[0]:
			insights.append({"title": parts[0], "category": parts[1], "summary": " | ".join(parts[2:])})

	settings_payload = {
		"active_theme": theme_name,
		"theme": theme,
		"show_all_sections_on_home": bool(settings_doc.show_all_sections_on_home),
		"firm_tagline": settings_doc.firm_tagline,
		"hero_badge": settings_doc.hero_badge,
		"hero_headline": settings_doc.hero_headline,
		"hero_subheadline": settings_doc.hero_subheadline,
		"insights_heading": settings_doc.insights_heading or "Indian Legal Briefings & Regulatory Updates",
		"legal_insights": insights,
		"enable_guest_disclaimer": bool(settings_doc.enable_guest_disclaimer),
		"bci_disclaimer_title": settings_doc.bci_disclaimer_title,
		"bci_disclaimer_points": disclaimer_points,
		"slot_duration_label": settings_doc.slot_duration_label or "45-60 mins",
		"time_slots": slots,
	}

	return settings_payload, company, chambers


def _get_system_email_account() -> dict:
	outgoing = frappe.db.get_value(
		"Email Account",
		{"enable_outgoing": 1, "default_outgoing": 1},
		["name", "email_id"],
		as_dict=True,
	) or frappe.db.get_value(
		"Email Account",
		{"enable_outgoing": 1},
		["name", "email_id"],
		as_dict=True,
	)

	incoming = frappe.db.get_value(
		"Email Account",
		{"enable_incoming": 1, "default_incoming": 1},
		["name", "email_id"],
		as_dict=True,
	) or outgoing

	return {
		"outgoing_configured": bool(outgoing and outgoing.get("email_id")),
		"sender_email": outgoing.get("email_id") if outgoing else None,
		"reply_to_email": incoming.get("email_id") if incoming else (outgoing.get("email_id") if outgoing else None),
	}


def _get_advocate_emails() -> list[str]:
	adv_users = frappe.get_all(
		"Has Role",
		filters={"role": ["in", [ADVOCATE_ROLE]], "parenttype": "User"},
		fields=["parent"],
		distinct=True,
	)
	ids = [a["parent"] for a in adv_users if a["parent"] not in ("Guest", "Administrator")]
	if not ids:
		return []
	rows = frappe.get_all("User", filters={"name": ["in", ids], "enabled": 1}, fields=["email"])
	return [r["email"] for r in rows if r.get("email")]


def _log_and_send_email(
	doc,
	recipients: list[str],
	subject: str,
	html_body: str,
	sender_email: str | None = None,
	sent_or_received: str = "Sent",
) -> dict:
	sys_mail = _get_system_email_account()
	system_sender = sys_mail.get("sender_email")
	reply_to = sys_mail.get("reply_to_email") or system_sender
	_, company, _ = _get_settings_and_company()
	fallback_email = company.get("email") or "chambers@dropper.in"
	effective_sender = sender_email or system_sender or fallback_email

	recipients = [r for r in (recipients or []) if r]
	safe_html = sanitize_html(html_body)
	delivery_status = "Logged in Chambers Thread"

	if sys_mail["outgoing_configured"] and recipients:
		try:
			frappe.sendmail(
				recipients=recipients,
				sender=system_sender,
				reply_to=reply_to,
				subject=subject,
				message=safe_html,
				reference_doctype="Law Consultation",
				reference_name=doc.name,
				now=True,
			)
			return {"delivery_status": "Sent via System Email", "sender": system_sender}
		except Exception:
			frappe.log_error(frappe.get_traceback(), "Dropper Consultation Email Failed")
			delivery_status = "Logged (SMTP delivery pending)"

	comm = frappe.get_doc(
		{
			"doctype": "Communication",
			"communication_type": "Communication",
			"communication_medium": "Email",
			"subject": subject,
			"content": safe_html,
			"sender": effective_sender,
			"recipients": ", ".join(recipients),
			"sent_or_received": sent_or_received,
			"reference_doctype": "Law Consultation",
			"reference_name": doc.name,
			"status": "Linked",
		}
	)
	comm.insert(ignore_permissions=True)
	return {"delivery_status": delivery_status, "sender": effective_sender, "communication": comm.name}


def _build_consultation_email_html(doc, heading: str, intro: str) -> str:
	_, company, _ = _get_settings_and_company()
	firm_name = company.get("company_name") or "Dropper"
	track_url = f"{get_url()}/track?ref={doc.name}&email={doc.client_email}"
	confirmed_date = doc.confirmed_date or doc.preferred_date
	confirmed_slot = doc.confirmed_slot or doc.preferred_slot
	connection_info = doc.meeting_link or "To be shared upon advocate acceptance"
	advocate_name = doc.assigned_advocate_name or doc.assigned_advocate or f"{firm_name} Intake Desk"
	remarks_block = (
		f"<p><strong>Advocate Remarks:</strong><br/>{escape_html(doc.client_remarks)}</p>"
		if doc.client_remarks
		else ""
	)

	return f"""
	<div style="font-family: Arial, sans-serif; color: #111827; max-width: 640px; line-height: 1.55;">
		<div style="background:#0B162C; color:#ffffff; padding:18px 22px; border-radius:8px 8px 0 0;">
			<div style="font-size:11px; letter-spacing:2px; color:#C59B43; text-transform:uppercase;">{escape_html(firm_name)} • Advocates &amp; Solicitors</div>
			<h2 style="margin:6px 0 0 0; font-size:20px;">{escape_html(heading)}</h2>
		</div>
		<div style="border:1px solid #e5e7eb; border-top:none; padding:20px 22px; border-radius:0 0 8px 8px; background:#ffffff;">
			<p>Dear {escape_html(doc.client_name)},</p>
			<p>{escape_html(intro)}</p>
			<table style="width:100%; border-collapse:collapse; margin:16px 0; font-size:13px;">
				<tr><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9; color:#64748b;">Reference ID</td><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9;"><strong>{escape_html(doc.name)}</strong></td></tr>
				<tr><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9; color:#64748b;">Status</td><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9;"><strong>{escape_html(doc.status)}</strong></td></tr>
				<tr><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9; color:#64748b;">Practice Area</td><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9;">{escape_html(doc.practice_area)}</td></tr>
				<tr><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9; color:#64748b;">Matter</td><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9;">{escape_html(doc.matter_title)}</td></tr>
				<tr><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9; color:#64748b;">Date &amp; IST Slot</td><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9;"><strong>{escape_html(str(confirmed_date))} ({escape_html(str(confirmed_slot))})</strong></td></tr>
				<tr><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9; color:#64748b;">Mode &amp; Forum</td><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9;">{escape_html(doc.consultation_mode)} • {escape_html(doc.jurisdiction)}</td></tr>
				<tr><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9; color:#64748b;">Assigned Counsel</td><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9;">{escape_html(advocate_name)}</td></tr>
				<tr><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9; color:#64748b;">Connection / Chambers</td><td style="padding:6px 8px; border-bottom:1px solid #f1f5f9;"><strong>{escape_html(connection_info)}</strong></td></tr>
			</table>
			{remarks_block}
			<p style="margin-top:16px;">
				Reply directly to this email or view your consultation &amp; conversation thread online:<br/>
				<a href="{track_url}" style="color:#0B162C; font-weight:600;">{track_url}</a>
			</p>
			<p style="font-size:12px; color:#64748b; margin-top:20px;">Regards,<br/>{escape_html(firm_name)} Chambers</p>
		</div>
	</div>
	"""


def _get_user_portal_flags(user: str | None = None) -> dict:
	user = user or frappe.session.user
	if not user or user == "Guest":
		return {
			"logged_in": False,
			"user": "Guest",
			"has_portal_access": False,
			"is_advocate": False,
			"roles": [],
		}

	roles = frappe.get_roles(user)
	is_admin = user == "Administrator" or "System Manager" in roles
	# Only Advocates / Partners (with Law Portal User + Law Firm Advocate) access the Workbench
	is_advocate = is_admin or (PORTAL_ROLE in roles and ADVOCATE_ROLE in roles)
	has_portal_access = is_advocate
	user_doc = frappe.db.get_value(
		"User", user, ["full_name", "email", "user_image", "role_profile_name"], as_dict=True
	) or {}

	return {
		"logged_in": True,
		"user": user,
		"full_name": user_doc.get("full_name") or user,
		"email": user_doc.get("email") or user,
		"role_profile": user_doc.get("role_profile_name"),
		"user_image": user_doc.get("user_image"),
		"has_portal_access": has_portal_access,
		"is_advocate": is_advocate,
		"roles": roles,
		"csrf_token": frappe.sessions.get_csrf_token(),
	}


def _require_advocate_portal() -> dict:
	if frappe.session.user == "Guest":
		frappe.throw(_("Please sign in with an authorized Counsel account."), frappe.AuthenticationError)
	flags = _get_user_portal_flags(frappe.session.user)
	if not flags["has_portal_access"]:
		frappe.throw(
			_("Access denied: Counsel Workbench requires the '{0}' and '{1}' roles.").format(PORTAL_ROLE, ADVOCATE_ROLE),
			frappe.PermissionError,
		)
	return flags


def _get_thread_for_doc(doc_name: str) -> list[dict]:
	rows = frappe.get_all(
		"Communication",
		filters={
			"reference_doctype": "Law Consultation",
			"reference_name": doc_name,
			"communication_type": ["in", ["Communication", "Comment"]],
		},
		fields=[
			"name",
			"subject",
			"content",
			"sender",
			"sender_full_name",
			"recipients",
			"sent_or_received",
			"creation",
		],
		order_by="creation asc",
	)
	for r in rows:
		r["content"] = sanitize_html(r.get("content") or "")
	return rows


@frappe.whitelist(allow_guest=True)
def get_public_firm_data():
	settings_payload, company, chambers = _get_settings_and_company()

	practice_areas = frappe.get_all(
		"Law Practice Area",
		filters={"is_active": 1},
		fields=[
			"name",
			"title",
			"slug",
			"category",
			"short_summary",
			"key_statutes",
			"consultation_fee_inr",
			"duration_minutes",
		],
		order_by="sort_order asc, title asc",
	)

	formatted_chambers = []
	for ch in chambers:
		parts = [p for p in [ch.get("address_line_1"), ch.get("address_line_2"), ch.get("city"), ch.get("state"), ch.get("pin")] if p]
		formatted_chambers.append(
			{
				"name": ch.get("name"),
				"branch_name": ch.get("warehouse_name"),
				"city": ch.get("city") or ch.get("warehouse_name"),
				"state": ch.get("state"),
				"pin": ch.get("pin"),
				"address": ", ".join(parts),
				"phone": ch.get("phone_no") or ch.get("mobile_no") or company.get("phone_no"),
				"email": ch.get("email_id") or company.get("email"),
				"timings": ch.get("custom_chamber_timings"),
				"managing_partner": ch.get("custom_managing_partner"),
			}
		)

	return {
		"firm": {
			"name": company.get("company_name") or "Dropper",
			"abbr": company.get("abbr") or "DRP",
			"subtitle": company.get("custom_firm_subtitle") or "Advocates & Solicitors • India",
			"country": company.get("country") or "India",
			"currency": company.get("default_currency") or "INR",
			"email": company.get("email"),
			"phone": company.get("phone_no"),
			"website": company.get("website"),
			"description": company.get("company_description"),
			"tagline": settings_payload["firm_tagline"],
			"chambers": formatted_chambers,
		},
		"settings": settings_payload,
		"practice_areas": practice_areas,
		"options": {
			"time_slots": settings_payload["time_slots"],
			"jurisdictions": JURISDICTIONS,
			"modes": MODES,
			"client_types": CLIENT_TYPES,
			"urgencies": URGENCIES,
		},
		"email_setup": _get_system_email_account(),
		"session": _get_user_portal_flags(),
	}


def _get_booked_slots_for_date(date: str) -> set[str]:
	rows = frappe.db.sql(
		"""
		SELECT
			COALESCE(NULLIF(confirmed_slot, ''), preferred_slot) AS slot_val
		FROM `tabLaw Consultation`
		WHERE status IN ('Pending Review', 'Accepted', 'Rescheduled')
		  AND COALESCE(confirmed_date, preferred_date) = %s
		""",
		(date,),
		as_dict=True,
	)
	return {r["slot_val"] for r in rows if r.get("slot_val")}


@frappe.whitelist(allow_guest=True)
def get_slot_availability(date: str):
	if not date:
		frappe.throw(_("Date is required."))
	settings_payload, _, _ = _get_settings_and_company()
	booked = _get_booked_slots_for_date(date)
	slots = [
		{
			"slot": s,
			"available": s not in booked,
			"status": "Booked" if s in booked else "Available",
		}
		for s in settings_payload["time_slots"]
	]
	return {"date": date, "slots": slots}


@frappe.whitelist(allow_guest=True)
def book_consultation(
	client_name: str,
	client_email: str,
	client_phone: str,
	practice_area: str,
	matter_title: str,
	matter_summary: str,
	preferred_date: str,
	preferred_slot: str = "10:30 AM IST",
	jurisdiction: str = "Supreme Court / Delhi NCR",
	consultation_mode: str = "Video Conference",
	organization: str = "",
	client_type: str = "Individual / NRI",
	urgency: str = "Standard (3-5 days)",
	chamber_branch: str = "",
):
	if not (client_name and client_email and client_phone and practice_area and matter_title and matter_summary and preferred_date):
		frappe.throw(_("Please fill in all required consultation fields."))

	validate_email_address(client_email.strip(), throw=True)

	if not frappe.db.exists("Law Practice Area", practice_area):
		frappe.throw(_("Selected Practice Area does not exist."))

	if chamber_branch and not frappe.db.exists("Warehouse", chamber_branch):
		chamber_branch = ""

	if preferred_slot in _get_booked_slots_for_date(preferred_date):
		frappe.throw(_("The {0} slot on {1} is already booked. Please choose another available slot.").format(preferred_slot, preferred_date))

	doc = frappe.get_doc(
		{
			"doctype": "Law Consultation",
			"client_name": client_name.strip(),
			"client_email": client_email.strip().lower(),
			"client_phone": client_phone.strip(),
			"organization": (organization or "").strip(),
			"client_type": client_type,
			"practice_area": practice_area,
			"chamber_branch": chamber_branch or None,
			"jurisdiction": jurisdiction,
			"consultation_mode": consultation_mode,
			"preferred_date": preferred_date,
			"preferred_slot": preferred_slot,
			"matter_title": matter_title.strip(),
			"matter_summary": matter_summary.strip(),
			"urgency": urgency,
			"status": "Pending Review",
		}
	)
	doc.insert(ignore_permissions=True)

	client_html = _build_consultation_email_html(
		doc,
		heading=f"Consultation Request Received ({doc.name})",
		intro="Thank you for contacting us. Your consultation request has been received for conflict verification and counsel assignment.",
	)
	email_res = _log_and_send_email(
		doc,
		recipients=[doc.client_email],
		subject=f"[{doc.name}] Legal Consultation Request — {doc.preferred_date} ({doc.preferred_slot})",
		html_body=client_html,
		sent_or_received="Sent",
	)

	adv_emails = _get_advocate_emails()
	if adv_emails and _get_system_email_account()["outgoing_configured"]:
		try:
			frappe.sendmail(
				recipients=adv_emails,
				subject=f"[{doc.name}] New Consultation Booking: {doc.client_name} ({doc.practice_area})",
				message=f"<p>New booking <strong>{doc.name}</strong> from {escape_html(doc.client_name)} ({escape_html(doc.client_email)}) for <strong>{doc.preferred_date} {doc.preferred_slot}</strong>.</p><p>Matter: {escape_html(doc.matter_title)}</p>",
				now=True,
			)
		except Exception:
			frappe.log_error(frappe.get_traceback(), "Dropper Advocate Notification Failed")

	frappe.db.commit()

	return {
		"ok": True,
		"reference_code": doc.name,
		"client_email": doc.client_email,
		"status": doc.status,
		"fee_inr": doc.fee_inr,
		"email_delivery": email_res.get("delivery_status"),
		"message": _("Consultation request {0} submitted successfully.").format(doc.name),
	}


@frappe.whitelist(allow_guest=True)
def track_consultation(reference_code: str, client_email: str):
	if not reference_code or not client_email:
		frappe.throw(_("Reference Code and Email Address are required."))
	ref = reference_code.strip().upper()
	email = client_email.strip().lower()

	doc = frappe.db.get_value(
		"Law Consultation",
		{"name": ref, "client_email": email},
		[
			"name",
			"reference_code",
			"status",
			"urgency",
			"practice_area",
			"fee_inr",
			"client_name",
			"client_email",
			"client_phone",
			"organization",
			"matter_title",
			"matter_summary",
			"jurisdiction",
			"consultation_mode",
			"preferred_date",
			"preferred_slot",
			"confirmed_date",
			"confirmed_slot",
			"assigned_advocate_name",
			"meeting_link",
			"client_remarks",
		],
		as_dict=True,
	)
	if not doc:
		frappe.throw(_("No consultation matched the provided Reference Code and Email Address."), frappe.DoesNotExistError)

	return {
		"consultation": doc,
		"thread": _get_thread_for_doc(doc["name"]),
		"email_setup": _get_system_email_account(),
	}


@frappe.whitelist(allow_guest=True)
def guest_reply_consultation(reference_code: str, client_email: str, message: str):
	if not reference_code or not client_email or not message or not message.strip():
		frappe.throw(_("Reference Code, Email Address, and message are required."))

	ref = reference_code.strip().upper()
	email = client_email.strip().lower()
	if not frappe.db.exists("Law Consultation", {"name": ref, "client_email": email}):
		frappe.throw(_("No consultation matched the provided Reference Code and Email Address."), frappe.PermissionError)

	doc = frappe.get_doc("Law Consultation", ref)
	adv_target = doc.assigned_advocate or (_get_advocate_emails()[0] if _get_advocate_emails() else None)
	recipients = [adv_target] if adv_target else []
	sys_email = _get_system_email_account().get("reply_to_email")
	if sys_email and sys_email not in recipients:
		recipients.append(sys_email)

	html = f"<p><strong>Reply from {escape_html(doc.client_name)} ({escape_html(email)}):</strong></p><p>{escape_html(message.strip()).replace(chr(10), '<br/>')}</p>"
	email_res = _log_and_send_email(
		doc,
		recipients=recipients,
		subject=f"Re: [{doc.name}] {doc.matter_title}",
		html_body=html,
		sender_email=email,
		sent_or_received="Received",
	)
	frappe.db.commit()

	return {
		"ok": True,
		"email_delivery": email_res.get("delivery_status"),
		"thread": _get_thread_for_doc(doc.name),
	}


@frappe.whitelist(allow_guest=True)
def portal_login(usr: str, pwd: str):
	if not usr or not pwd:
		frappe.throw(_("Email/Username and password are required."), frappe.AuthenticationError)

	login_manager = LoginManager()
	login_manager.authenticate(user=usr.strip(), pwd=pwd)
	auth_user = login_manager.user

	flags = _get_user_portal_flags(auth_user)
	if not flags["has_portal_access"]:
		frappe.local.login_manager.logout()
		frappe.throw(
			_("Access denied: Counsel Workbench requires the '{0}' and '{1}' roles.").format(PORTAL_ROLE, ADVOCATE_ROLE),
			frappe.PermissionError,
		)

	login_manager.post_login()
	frappe.db.commit()

	return {
		"ok": True,
		"session": _get_user_portal_flags(auth_user),
	}


@frappe.whitelist(allow_guest=True)
def portal_logout():
	if frappe.session.user != "Guest":
		frappe.local.login_manager.logout()
		frappe.db.commit()
	return {"ok": True}


@frappe.whitelist()
def get_portal_session():
	return _require_advocate_portal()


@frappe.whitelist()
def get_consultations(status: str | None = None, search: str | None = None):
	session = _require_advocate_portal()

	filters = {}
	if status and status != "All":
		filters["status"] = status

	rows = frappe.get_all(
		"Law Consultation",
		filters=filters,
		fields=[
			"name",
			"reference_code",
			"status",
			"urgency",
			"practice_area",
			"chamber_branch",
			"fee_inr",
			"client_name",
			"client_email",
			"client_phone",
			"organization",
			"client_type",
			"matter_title",
			"matter_summary",
			"jurisdiction",
			"consultation_mode",
			"preferred_date",
			"preferred_slot",
			"assigned_advocate",
			"assigned_advocate_name",
			"confirmed_date",
			"confirmed_slot",
			"meeting_link",
			"client_remarks",
			"advocate_notes",
			"creation",
		],
		order_by="creation desc",
		limit_page_length=100,
	)

	if search:
		q = search.strip().lower()
		rows = [
			r
			for r in rows
			if q in (r.get("name") or "").lower()
			or q in (r.get("client_name") or "").lower()
			or q in (r.get("matter_title") or "").lower()
			or q in (r.get("practice_area") or "").lower()
			or q in (r.get("organization") or "").lower()
		]

	adv_users = frappe.get_all(
		"Has Role",
		filters={"role": ["in", [ADVOCATE_ROLE, "System Manager"]], "parenttype": "User"},
		fields=["parent"],
		distinct=True,
	)
	adv_ids = [a["parent"] for a in adv_users if a["parent"] != "Guest"]
	advocates = []
	if adv_ids:
		advocates = frappe.get_all(
			"User",
			filters={"name": ["in", adv_ids], "enabled": 1},
			fields=["name", "full_name", "email"],
		)

	return {
		"session": session,
		"consultations": rows,
		"advocates": advocates,
		"email_setup": _get_system_email_account(),
	}


@frappe.whitelist()
def get_consultation_thread(name: str):
	_require_advocate_portal()
	if not frappe.db.exists("Law Consultation", name):
		frappe.throw(_("Consultation not found."), frappe.DoesNotExistError)

	return {
		"name": name,
		"thread": _get_thread_for_doc(name),
		"email_setup": _get_system_email_account(),
	}


@frappe.whitelist()
def reply_consultation_email(name: str, message: str):
	if not message or not message.strip():
		frappe.throw(_("Reply message cannot be empty."))

	session = _require_advocate_portal()
	doc = frappe.get_doc("Law Consultation", name)

	sender_label = session.get("full_name") or session["user"]
	html = f"<p><strong>Message from {escape_html(sender_label)}:</strong></p><p>{escape_html(message.strip()).replace(chr(10), '<br/>')}</p>"

	email_res = _log_and_send_email(
		doc,
		recipients=[doc.client_email],
		subject=f"Re: [{doc.name}] {doc.matter_title}",
		html_body=html,
		sent_or_received="Sent",
	)
	frappe.db.commit()

	return {
		"ok": True,
		"email_delivery": email_res.get("delivery_status"),
		"thread": _get_thread_for_doc(doc.name),
	}


@frappe.whitelist()
def update_consultation_status(
	name: str,
	action: str,
	confirmed_date: str | None = None,
	confirmed_slot: str | None = None,
	meeting_link: str | None = None,
	client_remarks: str | None = None,
	advocate_notes: str | None = None,
	assigned_advocate: str | None = None,
):
	session = _require_advocate_portal()
	doc = frappe.get_doc("Law Consultation", name)

	action_map = {
		"accept": "Accepted",
		"reschedule": "Rescheduled",
		"complete": "Completed",
		"decline": "Declined",
	}
	if action not in action_map:
		frappe.throw(_("Invalid consultation action: {0}").format(action))

	doc.status = action_map[action]
	if action in ("accept", "reschedule"):
		doc.confirmed_date = confirmed_date or doc.confirmed_date or doc.preferred_date
		doc.confirmed_slot = confirmed_slot or doc.confirmed_slot or doc.preferred_slot
		if not doc.assigned_advocate and not assigned_advocate:
			doc.assigned_advocate = session["user"]
	if assigned_advocate:
		doc.assigned_advocate = assigned_advocate
	if meeting_link is not None:
		doc.meeting_link = meeting_link
	if client_remarks is not None:
		doc.client_remarks = client_remarks
	if advocate_notes is not None:
		doc.advocate_notes = advocate_notes

	doc.save(ignore_permissions=True)

	intro_map = {
		"accept": "Your legal consultation has been accepted. Below are your confirmed date, IST slot, and connection details.",
		"reschedule": "Your consultation has been rescheduled to a new confirmed IST slot. Please review the updated connection details below.",
		"complete": "Thank you for consulting with our chambers. This consultation has been marked as completed.",
		"decline": "We regret that we are unable to take up this consultation at this time. Please see the remarks below.",
	}
	email_html = _build_consultation_email_html(
		doc,
		heading=f"Consultation {doc.status} ({doc.name})",
		intro=intro_map[action],
	)
	email_res = _log_and_send_email(
		doc,
		recipients=[doc.client_email],
		subject=f"[{doc.name}] Consultation {doc.status}: {doc.confirmed_date or doc.preferred_date} ({doc.confirmed_slot or doc.preferred_slot})",
		html_body=email_html,
		sent_or_received="Sent",
	)
	frappe.db.commit()

	return {
		"ok": True,
		"status": doc.status,
		"name": doc.name,
		"email_delivery": email_res.get("delivery_status"),
	}
