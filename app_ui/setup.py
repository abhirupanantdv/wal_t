import frappe
from frappe.utils import add_days, today

PORTAL_ROLE = "Law Portal User"
ADVOCATE_ROLE = "Law Firm Advocate"
CLIENT_ROLE_PROFILE = "Dropper Client Portal Profile"
ADVOCATE_ROLE_PROFILE = "Dropper Advocate Workbench Profile"


def after_install():
	setup_roles_and_profiles()
	seed_practice_areas()
	seed_demo_users()
	seed_sample_consultations()
	frappe.db.commit()


def after_migrate():
	setup_roles_and_profiles()
	seed_practice_areas()
	frappe.db.commit()


def setup_roles_and_profiles():
	roles = [
		{"role_name": PORTAL_ROLE, "desk_access": 0},
		{"role_name": ADVOCATE_ROLE, "desk_access": 1},
	]
	for r in roles:
		if not frappe.db.exists("Role", r["role_name"]):
			doc = frappe.get_doc({"doctype": "Role", **r})
			doc.insert(ignore_permissions=True)

	profiles = [
		{"role_profile": CLIENT_ROLE_PROFILE, "roles": [PORTAL_ROLE]},
		{"role_profile": ADVOCATE_ROLE_PROFILE, "roles": [PORTAL_ROLE, ADVOCATE_ROLE]},
	]
	for p in profiles:
		if not frappe.db.exists("Role Profile", p["role_profile"]):
			doc = frappe.get_doc(
				{
					"doctype": "Role Profile",
					"role_profile": p["role_profile"],
					"roles": [{"role": role} for role in p["roles"]],
				}
			)
			doc.insert(ignore_permissions=True)
		else:
			doc = frappe.get_doc("Role Profile", p["role_profile"])
			existing = {row.role for row in doc.roles}
			changed = False
			for role in p["roles"]:
				if role not in existing:
					doc.append("roles", {"role": role})
					changed = True
			if changed:
				doc.save(ignore_permissions=True)

	# Ensure Administrator has both roles so Admin can test immediately
	admin = frappe.get_doc("User", "Administrator")
	existing_roles = {row.role for row in admin.roles}
	changed = False
	for r_name in (PORTAL_ROLE, ADVOCATE_ROLE):
		if r_name not in existing_roles:
			admin.append("roles", {"role": r_name})
			changed = True
	if changed:
		admin.save(ignore_permissions=True)


def seed_practice_areas():
	areas = [
		{
			"title": "Corporate, M&A & Startups",
			"slug": "corporate-ma-startups",
			"category": "Transactional",
			"sort_order": 1,
			"consultation_fee_inr": 7500,
			"duration_minutes": 45,
			"key_statutes": "Companies Act 2013, SEBI, FEMA, DPIIT",
			"short_summary": "End-to-end corporate structuring, private equity & venture capital rounds, SHA/SSA drafting, due diligence, and MCA/ROC compliance.",
		},
		{
			"title": "Dispute Resolution, Litigation & Arbitration",
			"slug": "dispute-resolution-arbitration",
			"category": "Litigation & ADR",
			"sort_order": 2,
			"consultation_fee_inr": 8500,
			"duration_minutes": 60,
			"key_statutes": "Arbitration & Conciliation Act 1996, CPC, Commercial Courts Act",
			"short_summary": "Representation before Supreme Court, High Courts, and domestic/international arbitration tribunals (SIAC, DIAC, MCIA) for commercial disputes.",
		},
		{
			"title": "Banking, Finance & Insolvency (IBC)",
			"slug": "banking-finance-ibc",
			"category": "Transactional",
			"sort_order": 3,
			"consultation_fee_inr": 8000,
			"duration_minutes": 45,
			"key_statutes": "Insolvency and Bankruptcy Code 2016, SARFAESI, RBI Directions",
			"short_summary": "CIRP and NCLT proceedings, debt restructuring, structured finance, fintech regulatory approvals, and creditor/resolution applicant advisory.",
		},
		{
			"title": "Intellectual Property, Media & TMT",
			"slug": "ip-media-tmt",
			"category": "Advisory",
			"sort_order": 4,
			"consultation_fee_inr": 6000,
			"duration_minutes": 45,
			"key_statutes": "Trade Marks Act 1999, Copyright Act, IT Act 2000, DPDP Act 2023",
			"short_summary": "Trademark prosecution & enforcement, media & film rights, technology licensing, e-commerce compliance, and Digital Personal Data Protection (DPDP).",
		},
		{
			"title": "Direct & Indirect Taxation (GST)",
			"slug": "taxation-gst",
			"category": "Regulatory & Tax",
			"sort_order": 5,
			"consultation_fee_inr": 6500,
			"duration_minutes": 45,
			"key_statutes": "Income-tax Act 1961, CGST/IGST Acts, Customs Act",
			"short_summary": "Cross-border tax structuring, transfer pricing, GST advisory & show-cause notice defense, and ITAT/High Court tax litigation.",
		},
		{
			"title": "Real Estate, Infrastructure & Projects",
			"slug": "real-estate-infrastructure",
			"category": "Transactional",
			"sort_order": 6,
			"consultation_fee_inr": 5500,
			"duration_minutes": 45,
			"key_statutes": "RERA 2016, Transfer of Property Act, Indian Stamp Act",
			"short_summary": "Title due diligence, joint development agreements, RERA compliance & disputes, commercial leasing, and energy/infrastructure PPPs.",
		},
		{
			"title": "Employment, Labour & ESOPs",
			"slug": "employment-labour-esops",
			"category": "Advisory",
			"sort_order": 7,
			"consultation_fee_inr": 5000,
			"duration_minutes": 45,
			"key_statutes": "Labour Codes, POSH Act 2013, EPF & ESI Acts",
			"short_summary": "Executive employment agreements, ESOP structuring, POSH compliance & IC inquiries, workforce restructuring, and industrial disputes.",
		},
		{
			"title": "Competition, Regulatory & White-Collar",
			"slug": "competition-white-collar",
			"category": "Regulatory & Tax",
			"sort_order": 8,
			"consultation_fee_inr": 9000,
			"duration_minutes": 60,
			"key_statutes": "Competition Act 2002, PMLA, Prevention of Corruption Act",
			"short_summary": "CCI merger control filings, cartel investigations, internal corporate forensics, SFIO/ED regulatory representation, and anti-bribery compliance.",
		},
	]

	for area in areas:
		if not frappe.db.exists("Law Practice Area", area["title"]):
			doc = frappe.get_doc({"doctype": "Law Practice Area", "is_active": 1, **area})
			doc.insert(ignore_permissions=True)


def seed_demo_users():
	users = [
		{
			"email": "advocate@dropper.in",
			"first_name": "Arjun",
			"last_name": "Mehta (Senior Partner)",
			"password": "Dropper@Adv2026!",
			"role_profile": ADVOCATE_ROLE_PROFILE,
		},
		{
			"email": "client@dropper.in",
			"first_name": "Rohan",
			"last_name": "Kapoor",
			"password": "Dropper@Cli2026!",
			"role_profile": CLIENT_ROLE_PROFILE,
		},
	]
	for u in users:
		if not frappe.db.exists("User", u["email"]):
			doc = frappe.get_doc(
				{
					"doctype": "User",
					"email": u["email"],
					"first_name": u["first_name"],
					"last_name": u["last_name"],
					"enabled": 1,
					"send_welcome_email": 0,
					"new_password": u["password"],
					"role_profile_name": u["role_profile"],
				}
			)
			doc.insert(ignore_permissions=True)
		else:
			doc = frappe.get_doc("User", u["email"])
			if doc.role_profile_name != u["role_profile"]:
				doc.role_profile_name = u["role_profile"]
				doc.save(ignore_permissions=True)


def seed_sample_consultations():
	if frappe.db.count("Law Consultation") > 0:
		return

	samples = [
		{
			"client_name": "Rohan Kapoor",
			"client_email": "client@dropper.in",
			"client_phone": "+91 98201 44510",
			"organization": "VedaFin Technologies Pvt. Ltd.",
			"client_type": "Startup / MSME",
			"user_account": "client@dropper.in" if frappe.db.exists("User", "client@dropper.in") else None,
			"practice_area": "Corporate, M&A & Startups",
			"jurisdiction": "Bombay High Court / Mumbai",
			"consultation_mode": "Video Conference",
			"preferred_date": add_days(today(), 2),
			"preferred_slot": "12:00 PM IST",
			"matter_title": "Series A SHA Review & FEMA FC-GPR Filing",
			"matter_summary": "Need counsel on investor veto rights, anti-dilution clauses, and RBI FC-GPR compliance for USD 4M foreign investment.",
			"urgency": "Priority (24-48 hrs)",
			"status": "Pending Review",
		},
		{
			"client_name": "Meera Nair",
			"client_email": "meera.nair@example.in",
			"client_phone": "+91 98112 77320",
			"organization": "Kaveri Infra Projects Ltd.",
			"client_type": "Corporate / Enterprise",
			"practice_area": "Dispute Resolution, Litigation & Arbitration",
			"jurisdiction": "Supreme Court / Delhi NCR",
			"consultation_mode": "In-Person (Chambers)",
			"preferred_date": add_days(today(), 4),
			"preferred_slot": "04:30 PM IST",
			"matter_title": "Section 11 Petition & Interim Relief (Sec 9)",
			"matter_summary": "Seeking appointment of sole arbitrator and urgent interim injunction under Section 9 of the Arbitration & Conciliation Act, 1996.",
			"urgency": "Urgent / Caveat / Injunction",
			"status": "Accepted",
			"assigned_advocate": "advocate@dropper.in" if frappe.db.exists("User", "advocate@dropper.in") else "Administrator",
			"confirmed_date": add_days(today(), 4),
			"confirmed_slot": "04:30 PM IST",
			"meeting_link": "Dropper Chambers, Barakhamba Road, New Delhi",
			"client_remarks": "Please carry copies of the EPC Agreement and invocation notice dated 14 Dec.",
		},
	]

	for s in samples:
		if frappe.db.exists("Law Practice Area", s["practice_area"]):
			doc = frappe.get_doc({"doctype": "Law Consultation", **s})
			doc.insert(ignore_permissions=True)
