import frappe
from frappe import _
from frappe.auth import LoginManager
from frappe.utils import validate_email_address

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
	user_doc = frappe.db.get_value("User", user, ["full_name", "email", "user_image"], as_dict=True) or {}

	return {
		"logged_in": True,
		"user": user,
		"full_name": user_doc.get("full_name") or user,
		"email": user_doc.get("email") or user,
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
	frappe.db.commit()

	return {
		"ok": True,
		"reference_code": doc.name,
		"status": doc.status,
		"fee_inr": doc.fee_inr,
		"message": _("Consultation request {0} submitted successfully.").format(doc.name),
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
		frappe.db.commit()
		return {"ok": True, "status": doc.status}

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
	frappe.db.commit()

	return {"ok": True, "status": doc.status, "name": doc.name}
