import frappe
from frappe.model.document import Document


class LawPracticeArea(Document):
	def before_save(self):
		if not self.slug and self.title:
			self.slug = frappe.scrub(self.title).replace("_", "-")
