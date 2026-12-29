import frappe
from frappe import _
from frappe.auth import LoginManager
from frappe.utils import escape_html, get_url, validate_email_address

PORTAL_ROLE = "Law Portal User"
ADVOCATE_ROLE = "Law Firm Advocate"

TIME_SLOTS = [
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
		"account_name": outgoing.get("name") if outgoing else None,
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
	rows = frappe.get_all(
		"User",
		filters={"name": ["in", ids], "enabled": 1},
		fields=["email"],
	)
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
	effective_sender = sender_email or system_sender or "noreply@dropper.in"

	recipients = [r for r in (recipients or []) if r]
	delivery_status = "Logged (No Outgoing Email Account Configured)"

	if sys_mail["outgoing_configured"] and recipients:
		try:
			frappe.sendmail(
				recipients=recipients,
				sender=system_sender,
				reply_to=reply_to,
				subject=subject,
				message=html_body,
				reference_doctype="Law Consultation",
				reference_name=doc.name,
				now=True,
			)
			delivery_status = "Sent"
			return {"delivery_status": delivery_status, "sender": system_sender}
		except Exception as exc:
			frappe.log_error(frappe.get_traceback(), "Dropper Law Consultation Email Failed")
			delivery_status = f"Logged (SMTP error: {str(exc)[:120]})"

	# Ensure a Communication entry is always recorded on Law Consultation even if SMTP isn't configured yet
	comm = frappe.get_doc(
		{
			"doctype": "Communication",
			"communication_type": "Communication",
			"communication_medium": "Email",
			"subject": subject,
			"content": html_body,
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
	track_url = f"{get_url()}/track?ref={doc.name}&email={doc.client_email}"
	confirmed_date = doc.confirmed_date or doc.preferred_date
	confirmed_slot = doc.confirmed_slot or doc.preferred_slot
	connection_info = doc.meeting_link or "To be shared upon advocate acceptance"
	advocate_name = doc.assigned_advocate_name or doc.assigned_advocate or "Dropper Chambers Intake Desk"
	remarks_block = (
		f"<p><strong>Advocate Remarks:</strong><br/>{escape_html(doc.client_remarks)}</p>"
		if doc.client_remarks
		else ""
	)

	return f"""
	<div style="font-family: Arial, sans-serif; color: #111827; max-width: 640px; line-height: 1.55;">
		<div style="background:#0B162C; color:#ffffff; padding:18px 22px; border-radius:8px 8px 0 0;">
			<div style="font-size:11px; letter-spacing:2px; color:#C59B43; text-transform:uppercase;">Dropper • Advocates &amp; Solicitors (India)</div>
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
				You can reply directly to this email or view your consultation &amp; conversation thread online:<br/>
				<a href="{track_url}" style="color:#0B162C; font-weight:600;">{track_url}</a>
			</p>
			<p style="font-size:12px; color:#64748b; margin-top:20px;">Regards,<br/>Dropper Chambers (India)</p>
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
	has_portal_access = is_admin or (PORTAL_ROLE in roles)
	is_advocate = is_admin or (ADVOCATE_ROLE in roles)
	user_doc = frappe.db.get_value("User", user, ["full_name", "email", "user_image", "role_profile_name"], as_dict=True) or {}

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


def _require_portal_user() -> dict:
	if frappe.session.user == "Guest":
		frappe.throw(_("Please log in to access the Dropper Legal Portal."), frappe.AuthenticationError)
	flags = _get_user_portal_flags(frappe.session.user)
	if not flags["has_portal_access"]:
		frappe.throw(
			_("Access denied: Your account requires the '{0}' role to use this portal.").format(PORTAL_ROLE),
			frappe.PermissionError,
		)
	return flags


def _get_thread_for_doc(doc_name: str) -> list[dict]:
	comms = frappe.get_all(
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
	return comms


@frappe.whitelist(allow_guest=True)
def get_public_firm_data():
	company = frappe.db.get_value(
		"Company",
		{"company_name": "Dropper"},
		["company_name", "abbr", "country", "default_currency"],
		as_dict=True,
	) or {"company_name": "Dropper", "abbr": "DRP", "country": "India", "default_currency": "INR"}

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

	return {
		"firm": {
			"name": company.get("company_name"),
			"abbr": company.get("abbr"),
			"country": company.get("country"),
			"currency": company.get("default_currency"),
			"tagline": "Strategic Indian Legal Counsel Across Corporate, Litigation & Regulatory Mandates",
			"offices": [
				{"city": "New Delhi", "address": "14th Floor, Tolstoy House, Connaught Place, New Delhi 110001"},
				{"city": "Mumbai", "address": "One BKC, C-Wing, Bandra Kurla Complex, Mumbai 400051"},
				{"city": "Bengaluru", "address": "Prestige Trade Tower, Palace Road, Bengaluru 560001"},
			],
		},
		"practice_areas": practice_areas,
		"options": {
			"time_slots": TIME_SLOTS,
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
	booked = _get_booked_slots_for_date(date)
	slots = [
		{
			"slot": s,
			"available": s not in booked,
			"status": "Booked" if s in booked else "Available",
		}
		for s in TIME_SLOTS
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
):
	if not (client_name and client_email and client_phone and practice_area and matter_title and matter_summary and preferred_date):
		frappe.throw(_("Please fill in all required consultation fields."))

	validate_email_address(client_email.strip(), throw=True)

	if not frappe.db.exists("Law Practice Area", practice_area):
		frappe.throw(_("Selected Practice Area does not exist."))

	if preferred_slot in _get_booked_slots_for_date(preferred_date):
		frappe.throw(_("The {0} slot on {1} is already booked. Please choose another available slot.").format(preferred_slot, preferred_date))

	user_account = frappe.session.user if frappe.session.user != "Guest" else None

	doc = frappe.get_doc(
		{
			"doctype": "Law Consultation",
			"client_name": client_name.strip(),
			"client_email": client_email.strip().lower(),
			"client_phone": client_phone.strip(),
			"organization": (organization or "").strip(),
			"client_type": client_type,
			"user_account": user_account,
			"practice_area": practice_area,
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

	# Send initial email confirmation to client + notify advocates via system email
	client_html = _build_consultation_email_html(
		doc,
		heading=f"Consultation Request Received ({doc.name})",
		intro="Thank you for reaching out to Dropper. We have received your consultation request and initiated a preliminary conflict check. Our counsel will review and confirm your slot shortly.",
	)
	email_res = _log_and_send_email(
		doc,
		recipients=[doc.client_email],
		subject=f"[{doc.name}] Dropper Legal Consultation Request — {doc.preferred_date} ({doc.preferred_slot})",
		html_body=client_html,
		sent_or_received="Sent",
	)

	adv_emails = _get_advocate_emails()
	if adv_emails and _get_system_email_account()["outgoing_configured"]:
		try:
			frappe.sendmail(
				recipients=adv_emails,
				subject=f"[{doc.name}] New Consultation Request: {doc.client_name} ({doc.practice_area})",
				message=f"<p>New guest/client booking <strong>{doc.name}</strong> from {escape_html(doc.client_name)} ({escape_html(doc.client_email)}) for <strong>{doc.preferred_date} {doc.preferred_slot}</strong>.</p><p>Matter: {escape_html(doc.matter_title)}</p>",
				now=True,
			)
		except Exception:
			frappe.log_error(frappe.get_traceback(), "Dropper Advocate Notification Email Failed")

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
		frappe.throw(_("No consultation found matching that Reference Code and Email Address."), frappe.DoesNotExistError)

	return {
		"consultation": doc,
		"thread": _get_thread_for_doc(doc["name"]),
		"email_setup": _get_system_email_account(),
	}


@frappe.whitelist(allow_guest=True)
def guest_reply_consultation(reference_code: str, client_email: str, message: str):
	if not reference_code or not client_email or not message or not message.strip():
		frappe.throw(_("Reference Code, Email Address, and reply message are required."))

	ref = reference_code.strip().upper()
	email = client_email.strip().lower()
	if not frappe.db.exists("Law Consultation", {"name": ref, "client_email": email}):
		frappe.throw(_("Consultation not found for that Reference Code and Email."), frappe.PermissionError)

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

	roles = frappe.get_roles(auth_user)
	is_admin = auth_user == "Administrator" or "System Manager" in roles
	if not (is_admin or PORTAL_ROLE in roles):
		frappe.local.login_manager.logout()
		frappe.throw(
			_("Access denied: Only users assigned the '{0}' role can sign in to this portal.").format(PORTAL_ROLE),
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
	return _require_portal_user()


@frappe.whitelist()
def get_consultations(status: str | None = None, search: str | None = None):
	session = _require_portal_user()
	is_advocate = session["is_advocate"]

	filters = {}
	if status and status != "All":
		filters["status"] = status

	or_filters = None
	if not is_advocate:
		user_email = (session.get("email") or "").lower()
		or_filters = [
			["Law Consultation", "user_account", "=", session["user"]],
			["Law Consultation", "client_email", "=", user_email],
		]

	rows = frappe.get_all(
		"Law Consultation",
		filters=filters,
		or_filters=or_filters,
		fields=[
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
			"advocate_notes" if is_advocate else "name as _skip_notes",
			"creation",
		],
		order_by="creation desc",
		limit_page_length=100,
	)

	if not is_advocate:
		for r in rows:
			r.pop("_skip_notes", None)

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

	advocates = []
	if is_advocate:
		adv_users = frappe.get_all(
			"Has Role",
			filters={"role": ["in", [ADVOCATE_ROLE, "System Manager"]], "parenttype": "User"},
			fields=["parent"],
			distinct=True,
		)
		adv_ids = [a["parent"] for a in adv_users if a["parent"] != "Guest"]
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
	session = _require_portal_user()
	doc = frappe.get_doc("Law Consultation", name)
	is_owner = (
		doc.user_account == session["user"]
		or (doc.client_email or "").lower() == (session.get("email") or "").lower()
	)
	if not (session["is_advocate"] or is_owner):
		frappe.throw(_("You are not authorized to view this conversation."), frappe.PermissionError)

	return {
		"name": doc.name,
		"thread": _get_thread_for_doc(doc.name),
		"email_setup": _get_system_email_account(),
	}


@frappe.whitelist()
def reply_consultation_email(name: str, message: str):
	if not message or not message.strip():
		frappe.throw(_("Reply message cannot be empty."))

	session = _require_portal_user()
	doc = frappe.get_doc("Law Consultation", name)
	is_owner = (
		doc.user_account == session["user"]
		or (doc.client_email or "").lower() == (session.get("email") or "").lower()
	)
	if not (session["is_advocate"] or is_owner):
		frappe.throw(_("You are not authorized to reply on this consultation."), frappe.PermissionError)

	if session["is_advocate"]:
		recipients = [doc.client_email]
		sender_label = session.get("full_name") or session["user"]
		html = f"<p><strong>Message from {escape_html(sender_label)} (Dropper Legal):</strong></p><p>{escape_html(message.strip()).replace(chr(10), '<br/>')}</p>"
		sent_or_received = "Sent"
		sender_email = None  # Use system Email Account
	else:
		adv_target = doc.assigned_advocate or (_get_advocate_emails()[0] if _get_advocate_emails() else None)
		recipients = [adv_target] if adv_target else []
		sys_email = _get_system_email_account().get("reply_to_email")
		if sys_email and sys_email not in recipients:
			recipients.append(sys_email)
		html = f"<p><strong>Client Reply from {escape_html(doc.client_name)}:</strong></p><p>{escape_html(message.strip()).replace(chr(10), '<br/>')}</p>"
		sent_or_received = "Received"
		sender_email = session.get("email") or doc.client_email

	email_res = _log_and_send_email(
		doc,
		recipients=recipients,
		subject=f"Re: [{doc.name}] {doc.matter_title}",
		html_body=html,
		sender_email=sender_email,
		sent_or_received=sent_or_received,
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
	session = _require_portal_user()
	doc = frappe.get_doc("Law Consultation", name)

	if action == "cancel":
		is_owner = (
			doc.user_account == session["user"]
			or (doc.client_email or "").lower() == (session.get("email") or "").lower()
		)
		if not (session["is_advocate"] or is_owner):
			frappe.throw(_("You are not authorized to cancel this consultation."), frappe.PermissionError)
		if doc.status not in ("Pending Review", "Accepted", "Rescheduled"):
			frappe.throw(_("Only active consultations can be cancelled."))
		doc.status = "Cancelled"
		if client_remarks:
			doc.client_remarks = client_remarks
		doc.save(ignore_permissions=True)

		cancel_html = _build_consultation_email_html(
			doc,
			heading=f"Consultation Cancelled ({doc.name})",
			intro="This consultation booking has been cancelled. You may schedule a new slot at any time.",
		)
		email_res = _log_and_send_email(
			doc,
			recipients=[doc.client_email],
			subject=f"[{doc.name}] Consultation Cancelled — {doc.matter_title}",
			html_body=cancel_html,
		)
		frappe.db.commit()
		return {"ok": True, "status": doc.status, "email_delivery": email_res.get("delivery_status")}

	if not session["is_advocate"]:
		frappe.throw(_("Only users with the '{0}' role can manage consultation workflow.").format(ADVOCATE_ROLE), frappe.PermissionError)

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
		"accept": "Your legal consultation has been accepted by Dropper Chambers. Below are your confirmed date, IST slot, and connection details.",
		"reschedule": "Your consultation has been rescheduled to a new confirmed IST slot. Please review the updated connection details below.",
		"complete": "Thank you for consulting with Dropper Chambers. This consultation has been marked as completed.",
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
