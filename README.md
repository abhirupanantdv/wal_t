# Project Handover — `app_ui` (Dropper Indian Law Firm Portal & Website)

**Repository**: `https://github.com/abhirupanantdv/wal_t.git` (branch `main`)
**Site**: `erp.local` (accessible via `http://192.168.88.189/` or `http://erp.local/`)
**Stack**: Frappe v16 + ERPNext v16 backend (`Python 3.14`, `MariaDB 10.11`, `Redis`, `Supervisor`, `Nginx`) • React 18 + Vite 6 + Tailwind CSS v4 SPA

---

## 1. Key Implemented Changes (Chronological)

1. **Server & ERPNext v16 Setup**:
   - Installed Frappe v16 & ERPNext v16 in `~/frappe-bench` (Python 3.14 via `uv`, Node.js 24, MariaDB `utf8mb4`, Redis, Supervisor, Nginx).
   - Configured single-site production routing (`dns_multitenant off`, default Nginx site removed) so `http://192.168.88.189/` and `http://erp.local/` both work seamlessly.
   - Completed Setup Wizard for Company **`Dropper`** (`DRP`), Country **`India`**, Currency **`INR`**, **`India - Chart of Accounts`**, Fiscal Year **`2026-2027`** (`2026-04-01` to `2027-03-31`).

2. **Custom Frappe App (`app_ui`) & DocTypes**:
   - **`Law Practice Area`**: Stores Indian legal practice verticals, statutes/forums, session duration, and consultation fee in `INR` (8 seeded areas).
   - **`Law Consultation`**: Stores guest consultation bookings (`DRP-CON-{YYYY}-{#####}`), preferred/confirmed IST slots, chamber branch (`Link -> Warehouse`), mode, jurisdiction, assigned advocate, connection link (`meeting_link`), remarks, and internal advocate notes.
   - **`Law Portal Settings` (Single DocType)**: Desk-controlled configuration for:
     - Linked `Company` (`Dropper`)
     - Website & Portal Theme (`active_theme`) with **5 built-in themes**:
       1. `Sovereign Navy & Gold`
       2. `Judicial Emerald & Parchment`
       3. `Supreme Charcoal & Crimson`
       4. `Royal Indigo & Silver`
       5. `Heritage Teak & Ivory`
     - Homepage hero badge, headline, subheadline, and tagline
     - Guest BCI Rule 36 Disclaimer Gate toggle (`enable_guest_disclaimer`), title, and clauses
     - Configurable available IST time slots

3. **ERPNext-Driven Data (`Company` & `Warehouse` Branches)**:
   - Firm name, subtitle, email, phone, website, and description are fetched dynamically from the **`Company`** DocType (`Dropper`).
   - Firm Chambers / Branch Offices are stored as **`Warehouse`** records (`custom_is_chamber_branch = 1`) under `Chambers - DRP`:
     - `New Delhi Chambers - DRP`
     - `Mumbai BKC Chambers - DRP`
     - `Bengaluru Chambers - DRP`
   - Custom fields created under module `App Ui`:
     - `Company.custom_firm_subtitle`
     - `Warehouse.custom_is_chamber_branch`, `Warehouse.custom_chamber_timings`, `Warehouse.custom_managing_partner`

4. **Roles, Role Profiles & Fixtures**:
   - **Roles**: `Law Portal User`, `Law Firm Advocate`
   - **Role Profile**: `Dropper Advocate Workbench Profile` (`Law Portal User` + `Law Firm Advocate`)
   - **Fixtures (`app_ui/fixtures/`)**: Exported `Role`, `Role Profile`, `Custom Field`, `Law Practice Area`, and `Law Portal Settings` via `hooks.py` (`bench --site erp.local export-fixtures --app app_ui`).

5. **Guest-Only Client Experience & Advocate-Only Portal**:
   - **No Client Login**: Clients/customers never log in. Legacy client portal profile/user was disabled and removed.
   - **Guest BCI Disclaimer Gate**: Unauthenticated visitors see a blocking Bar Council of India Rule 36 disclaimer modal ("I Agree & Proceed") before accessing the UI; logged-in advocates skip it automatically.
   - **Zero ERPNext Branding in Portal/Website**: Removed all ERPNext references, links, and hardcoded demo credentials from the React UI and client emails.
   - **Live IST Slot Availability**: `/book` queries `app_ui.api.get_slot_availability` per date, shows `Available` vs `Booked` slots, and prevents double-booking.
   - **Email Conversation & Acceptance Flow**:
     - Guest booking (`/book`), guest tracker/replies (`/track` using Reference ID + Email), and Advocate Workbench actions (`Accept & Email`, `Reschedule`, `Complete`, `Decline`, `Email Thread`) use ERPNext's configured system `Email Account` (`Communication` + `frappe.sendmail`) with sanitized HTML.


6. **Light Themes & Expanded Single-Screen Content**:
   - Added two light-mode themes (`Alabaster Light & Navy` as default, and `Pure Daylight & Slate`) alongside the 5 dark-header themes in **`Law Portal Settings`** (`active_theme`).
   - Added full light/dark CSS token support (`--header-bg`, `--header-text`, `--hero-bg`, `--hero-text`, `--hero-subtext`, `--footer-bg`, `--footer-text`, `--btn-bg`, `--btn-text`).
   - Expanded the main screen (`HomePage`) with Consultation Modes (`Video Conference`, `In-Person (Chambers)`, `Telephone Call`) and Desk-editable **Indian Legal Briefings & Regulatory Updates** (`insights_heading`, `legal_insights`, `show_all_sections_on_home`).


7. **Client-Ready Flagship Showcase & Copy Polish**:
   - Removed all "No Login" wording from consultation intake copy.
   - Added **Representative Indian Mandates**, **Industry Focus Across India**, **Partners & Practice Heads**, and interactive **Client FAQs** + consultation CTA directly onto the main screen (`HomePage`).

---

## 2. Access & Credentials Reference

| Surface | URL | Notes |
| :--- | :--- | :--- |
| Public Law Firm Website | `http://192.168.88.189/` | Guest BCI disclaimer gate shown to unauthenticated visitors |
| Practice Areas | `http://192.168.88.189/practice-areas` | Category-filtered Indian practice groups |
| Chambers & About | `http://192.168.88.189/about` | Driven by `Company` + `Warehouse` chambers |
| Book Consultation | `http://192.168.88.189/book` | Direct booking without login + live IST slots |
| Track & Reply | `http://192.168.88.189/track` | Lookup & reply via Reference Code + Email |
| Counsel Workbench Login | `http://192.168.88.189/portal-login` | Advocates only (`Dropper Advocate Workbench Profile`) |
| Counsel Workbench | `http://192.168.88.189/portal` | Accept/reschedule/email clients with connection link |
| Admin Desk | `http://192.168.88.189/app` | `Administrator` / `admin` (`Law Portal Settings`, `Company`, `Warehouse`, `Email Account`) |

### Counsel Account
- **Advocate**: `advocate@dropper.in` / `Dropper@Adv2026!` (`Dropper Advocate Workbench Profile`)

---

## 3. Operations & Maintenance Commands

- **Change Theme / Hero / BCI Disclaimer / Slots**: Open `Law Portal Settings` in Admin Desk (`/app/law-portal-settings`), pick a theme, save — updates apply immediately on refresh.
- **Add / Edit Chambers**: Create or edit a `Warehouse` under `Company: Dropper` with `Is Law Chamber Branch` checked.
- **Enable External Email Delivery**: Configure an active default outgoing & incoming `Email Account` in `/app/email-account`.
- **Rebuild Frontend**:
  ```bash
  cd ~/frappe-bench/apps/app_ui/frontend
  yarn install && yarn build
  ```
- **Sync & Export Fixtures**:
  ```bash
  cd ~/frappe-bench
  bench --site erp.local migrate
  bench --site erp.local export-fixtures --app app_ui
  bench --site erp.local clear-cache && bench --site erp.local clear-website-cache
  sudo supervisorctl restart frappe-bench-web: frappe-bench-workers:
  ```
