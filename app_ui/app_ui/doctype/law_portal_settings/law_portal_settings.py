import frappe
from frappe.model.document import Document


class LawPortalSettings(Document):
	def after_save(self):
		frappe.clear_cache()
