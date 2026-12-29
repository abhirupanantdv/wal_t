import frappe
from frappe.utils import add_days, today

PORTAL_ROLE = "Law Portal User"
ADVOCATE_ROLE = "Law Firm Advocate"
ADVOCATE_ROLE_PROFILE = "Dropper Advocate Workbench Profile"


def after_install():
	setup_roles_and_profiles()
	setup_custom_fields()
	seed_company_and_chambers()
	seed_portal_settings()
	seed_practice_areas()
	seed_demo_advocate()
	seed_sample_consultations()
	frappe.db.commit()


def after_migrate():
	setup_roles_and_profiles()
	setup_custom_fields()
	seed_company_and_chambers()
	seed_portal_settings()
	seed_practice_areas()
	frappe.db.commit()


def setup_roles_and_profiles():
	roles = [
		{"role_name": PORTAL_ROLE, "desk_access": 0},
		{"role_name": ADVOCATE_ROLE, "desk_access": 1},
	]
	for r in roles:
		if not frappe.db.exists("Role", r["role_name"]):
			frappe.get_doc({"doctype": "Role", **r}).insert(ignore_permissions=True)

	# Remove legacy client login profile/account if it exists
	if frappe.db.exists("User", "client@dropper.in"):
		frappe.db.set_value("User", "client@dropper.in", {"enabled": 0, "role_profile_name": None})
	if frappe.db.exists("Role Profile", "Dropper Client Portal Profile"):
		frappe.delete_doc("Role Profile", "Dropper Client Portal Profile", ignore_permissions=True, force=True)

	if not frappe.db.exists("Role Profile", ADVOCATE_ROLE_PROFILE):
		frappe.get_doc(
			{
				"doctype": "Role Profile",
				"role_profile": ADVOCATE_ROLE_PROFILE,
				"roles": [{"role": PORTAL_ROLE}, {"role": ADVOCATE_ROLE}],
			}
		).insert(ignore_permissions=True)
	else:
		doc = frappe.get_doc("Role Profile", ADVOCATE_ROLE_PROFILE)
		existing = {row.role for row in doc.roles}
		changed = False
		for role in (PORTAL_ROLE, ADVOCATE_ROLE):
			if role not in existing:
				doc.append("roles", {"role": role})
				changed = True
		if changed:
			doc.save(ignore_permissions=True)

	admin = frappe.get_doc("User", "Administrator")
	existing_roles = {row.role for row in admin.roles}
	changed = False
	for r_name in (PORTAL_ROLE, ADVOCATE_ROLE):
		if r_name not in existing_roles:
			admin.append("roles", {"role": r_name})
			changed = True
	if changed:
		admin.save(ignore_permissions=True)


def setup_custom_fields():
	custom_fields = [
		{
			"dt": "Company",
			"fieldname": "custom_firm_subtitle",
			"label": "Firm Subtitle",
			"fieldtype": "Data",
			"insert_after": "company_name",
			"module": "App Ui",
		},
		{
			"dt": "Warehouse",
			"fieldname": "custom_is_chamber_branch",
			"label": "Is Law Chamber Branch",
			"fieldtype": "Check",
			"insert_after": "warehouse_type",
			"default": "0",
			"module": "App Ui",
		},
		{
			"dt": "Warehouse",
			"fieldname": "custom_chamber_timings",
			"label": "Chamber Consultation Timings",
			"fieldtype": "Data",
			"insert_after": "custom_is_chamber_branch",
			"module": "App Ui",
		},
		{
			"dt": "Warehouse",
			"fieldname": "custom_managing_partner",
			"label": "Resident Managing Partner",
			"fieldtype": "Data",
			"insert_after": "custom_chamber_timings",
			"module": "App Ui",
		},
	]

	for cf in custom_fields:
		cf_name = f"{cf['dt']}-{cf['fieldname']}"
		if not frappe.db.exists("Custom Field", cf_name):
			frappe.get_doc({"doctype": "Custom Field", **cf}).insert(ignore_permissions=True)
		else:
			doc = frappe.get_doc("Custom Field", cf_name)
			if doc.module != "App Ui":
				doc.module = "App Ui"
				doc.save(ignore_permissions=True)


def seed_company_and_chambers():
	company_name = frappe.db.get_value("Company", {"company_name": "Dropper"}, "name")
	if not company_name:
		return

	comp = frappe.get_doc("Company", company_name)
	updates = False
	defaults = {
		"custom_firm_subtitle": "Advocates & Solicitors • India",
		"email": "chambers@dropper.in",
		"phone_no": "+91 11 4100 8800",
		"website": "https://dropper.in",
		"company_description": (
			"Established as an Indian full-service legal practice, Dropper advises domestic and international enterprises, "
			"emerging startups, financial institutions, and individuals across Corporate M&A, Supreme Court & High Court Litigation, "
			"IBC Insolvency, Intellectual Property, and Direct/Indirect Taxation."
		),
	}
	for k, v in defaults.items():
		if not comp.get(k):
			comp.set(k, v)
			updates = True
	if updates:
		comp.save(ignore_permissions=True)

	abbr = comp.abbr or "DRP"
	root_wh = frappe.db.get_value("Warehouse", {"company": company_name, "is_group": 1, "warehouse_name": "All Warehouses"}, "name")
	chambers_group_name = f"Chambers - {abbr}"
	if not frappe.db.exists("Warehouse", chambers_group_name) and root_wh:
		frappe.get_doc(
			{
				"doctype": "Warehouse",
				"warehouse_name": "Chambers",
				"company": company_name,
				"parent_warehouse": root_wh,
				"is_group": 1,
			}
		).insert(ignore_permissions=True)

	chambers = [
		{
			"warehouse_name": "New Delhi Chambers",
			"address_line_1": "14th Floor, Tolstoy House",
			"address_line_2": "Tolstoy Marg, Connaught Place",
			"city": "New Delhi",
			"state": "Delhi",
			"pin": "110001",
			"phone_no": "+91 11 4100 8800",
			"email_id": "delhi@dropper.in",
			"custom_is_chamber_branch": 1,
			"custom_chamber_timings": "Mon–Sat • 9:30 AM – 7:00 PM IST",
			"custom_managing_partner": "Adv. Arjun Mehta",
		},
		{
			"warehouse_name": "Mumbai BKC Chambers",
			"address_line_1": "Level 9, One BKC, C-Wing",
			"address_line_2": "Bandra Kurla Complex, Bandra East",
			"city": "Mumbai",
			"state": "Maharashtra",
			"pin": "400051",
			"phone_no": "+91 22 6810 4400",
			"email_id": "mumbai@dropper.in",
			"custom_is_chamber_branch": 1,
			"custom_chamber_timings": "Mon–Sat • 9:30 AM – 7:00 PM IST",
			"custom_managing_partner": "Adv. Nandini Deshmukh",
		},
		{
			"warehouse_name": "Bengaluru Chambers",
			"address_line_1": "Prestige Trade Tower, 11th Floor",
			"address_line_2": "Palace Road, High Grounds",
			"city": "Bengaluru",
			"state": "Karnataka",
			"pin": "560001",
			"phone_no": "+91 80 4920 3300",
			"email_id": "bengaluru@dropper.in",
			"custom_is_chamber_branch": 1,
			"custom_chamber_timings": "Mon–Fri • 9:30 AM – 6:30 PM IST",
			"custom_managing_partner": "Adv. Karthik Rao",
		},
	]

	parent_for_chambers = chambers_group_name if frappe.db.exists("Warehouse", chambers_group_name) else root_wh
	for ch in chambers:
		wh_id = f"{ch['warehouse_name']} - {abbr}"
		if not frappe.db.exists("Warehouse", wh_id):
			frappe.get_doc(
				{
					"doctype": "Warehouse",
					"company": company_name,
					"parent_warehouse": parent_for_chambers,
					"is_group": 0,
					**ch,
				}
			).insert(ignore_permissions=True)


def seed_portal_settings():
	settings = frappe.get_single("Law Portal Settings")
	if not settings.company:
		settings.company = frappe.db.get_value("Company", {"company_name": "Dropper"}, "name") or frappe.defaults.get_global_default("company")
	if not settings.active_theme:
		settings.active_theme = "Sovereign Navy & Gold"
	if not settings.firm_tagline:
		settings.firm_tagline = "Strategic Indian Legal Counsel Across Corporate, Litigation & Regulatory Mandates"
	if not settings.hero_badge:
		settings.hero_badge = "Indian Corporate, Litigation & Regulatory Practice"
	if not settings.hero_headline:
		settings.hero_headline = "Principled Counsel for Complex Indian Law & Commerce."
	if not settings.hero_subheadline:
		settings.hero_subheadline = (
			"Advising promoters, multinational enterprises, startups, and individuals across Corporate M&A, "
			"Supreme Court & High Court Litigation, IBC Insolvency, IPR, and GST/Taxation—with direct consultation "
			"scheduling and transparent chamber coordination."
		)
	if not settings.bci_disclaimer_title:
		settings.bci_disclaimer_title = "Bar Council of India — Disclaimer & Confirmation"
	if not settings.bci_disclaimer_points:
		settings.bci_disclaimer_points = (
			"Under the rules of the Bar Council of India, advocates and law firms are prohibited from soliciting work or advertising.\n"
			"By clicking 'I Agree & Proceed', the visitor acknowledges that there has been no advertisement, personal communication, solicitation, invitation, or inducement of any sort whatsoever from the firm or its members.\n"
			"The visitor wishes to gain more information about the firm, its practice areas, and its chambers solely for their own information and use.\n"
			"Information provided on this website does not constitute legal advice and does not create an attorney-client relationship."
		)
	if settings.enable_guest_disclaimer is None:
		settings.enable_guest_disclaimer = 1
	if not settings.available_time_slots:
		settings.available_time_slots = "10:30 AM IST\n12:00 PM IST\n03:00 PM IST\n04:30 PM IST\n06:00 PM IST"
	if not settings.slot_duration_label:
		settings.slot_duration_label = "45-60 mins"
	if settings.show_all_sections_on_home is None:
		settings.show_all_sections_on_home = 1
	if not settings.insights_heading:
		settings.insights_heading = "Indian Legal Briefings & Regulatory Updates"
	if not settings.legal_insights:
		settings.legal_insights = (
			"DPDP Act 2023 Compliance | Privacy & TMT | Structuring consent notices, cross-border data transfers, and Data Fiduciary readiness for Indian enterprises.\n"
			"IBC Section 7 & 9 Thresholds | Insolvency & NCLT | Strategic pre-litigation demand notices, CIRP representation, and resolution applicant bids before NCLT benches.\n"
			"FEMA ODI & Startup Cap Tables | Corporate & M&A | Navigating RBI FC-GPR filings, SHA investor rights, and ESOP trusts for growth-stage companies.\n"
			"Section 9 & 11 Arbitration Relief | Dispute Resolution | Securing urgent interim injunctions and institutional arbitrator appointments under the Arbitration & Conciliation Act, 1996."
		)
	settings.save(ignore_permissions=True)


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
			frappe.get_doc({"doctype": "Law Practice Area", "is_active": 1, **area}).insert(ignore_permissions=True)


def seed_demo_advocate():
	if not frappe.db.exists("User", "advocate@dropper.in"):
		frappe.get_doc(
			{
				"doctype": "User",
				"email": "advocate@dropper.in",
				"first_name": "Arjun",
				"last_name": "Mehta (Senior Partner)",
				"enabled": 1,
				"send_welcome_email": 0,
				"new_password": "Dropper@Adv2026!",
				"role_profile_name": ADVOCATE_ROLE_PROFILE,
			}
		).insert(ignore_permissions=True)
	else:
		doc = frappe.get_doc("User", "advocate@dropper.in")
		if doc.role_profile_name != ADVOCATE_ROLE_PROFILE:
			doc.role_profile_name = ADVOCATE_ROLE_PROFILE
			doc.save(ignore_permissions=True)


def seed_sample_consultations():
	if frappe.db.count("Law Consultation") > 0:
		return

	samples = [
		{
			"client_name": "Rohan Kapoor",
			"client_email": "rohan.kapoor@example.in",
			"client_phone": "+91 98201 44510",
			"organization": "VedaFin Technologies Pvt. Ltd.",
			"client_type": "Startup / MSME",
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
			"meeting_link": "New Delhi Chambers — 14th Floor, Tolstoy House, Connaught Place",
			"client_remarks": "Please carry copies of the EPC Agreement and invocation notice.",
		},
	]

	for s in samples:
		if frappe.db.exists("Law Practice Area", s["practice_area"]):
			frappe.get_doc({"doctype": "Law Consultation", **s}).insert(ignore_permissions=True)
