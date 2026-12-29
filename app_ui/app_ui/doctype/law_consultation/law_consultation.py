import frappe
from frappe.model.document import Document


class LawConsultation(Document):
	def before_insert(self):
		if not self.company:
			self.company = frappe.db.get_value("Company", {"company_name": "Dropper"}, "name") or frappe.defaults.get_global_default("company")
		if self.practice_area and not self.fee_inr:
			self.fee_inr = frappe.db.get_value("Law Practice Area", self.practice_area, "consultation_fee_inr") or 0

	def after_insert(self):
		if not self.reference_code:
			self.db_set("reference_code", self.name, update_modified=False)

	def before_save(self):
		if self.assigned_advocate:
			self.assigned_advocate_name = frappe.db.get_value("User", self.assigned_advocate, "full_name") or self.assigned_advocate
