# Dropper — Indian Law Firm Guest Website & Role-Gated React Portal (`app_ui`)

A Frappe v16 / ERPNext v16 application (`app_ui`) with a React + Vite + Tailwind CSS v4 frontend built for **Dropper** (India, `INR`, Indian Fiscal Year April–March).

It combines:
1. **Bar Council of India (BCI Rule 36)–aware Guest Website (`/`, `/practice-areas`, `/about`, `/book`)** inspired by full-service Indian law firms across Corporate/M&A, Litigation & Arbitration, Banking/IBC, IPR & TMT, GST/Taxation, Real Estate/RERA, Employment/ESOPs, and Competition/White-Collar.
2. **Guest & Client Consultation Booking (`/book`)** backed by ERPNext `Law Consultation` and `Law Practice Area` DocTypes.
3. **Role-Gated React Portal (`/portal-login` → `/portal`)** connected to Frappe's native cookie session + CSRF authentication:
   - **`Law Portal User` role** is mandatory to log into `/portal-login`. Users without this role are denied portal access.
   - **`Law Firm Advocate` role** unlocks the **Advocate Workbench**, allowing partners/advocates to view all bookings, **Accept**, **Reschedule**, **Assign Counsel**, share **Chamber Address / Meeting Links**, add **Client Remarks** & **Private Advocate Notes**, **Complete**, or **Decline** consultations.
   - **Clients** (users with `Law Portal User` only) see their own consultations, confirmed dates/slots, assigned counsel, meeting links, and can cancel active requests.

---

## ERPNext Company & Fiscal Configuration
- **Company**: `Dropper` (`DRP`)
- **Country / Currency**: `India` / `INR` (`India - Chart of Accounts`)
- **Fiscal Year**: `2026-2027` (`2026-04-01` to `2027-03-31`)

---

## Portal Roles & Demo Credentials

| Role | Access Level |
| :--- | :--- |
| `Law Portal User` | Required to authenticate into `/portal-login` and access `/portal` (Client view). |
| `Law Firm Advocate` | Unlocks the Advocate Workbench to review, accept, reschedule, assign, complete, or decline all consultations. |

### Pre-seeded Test Accounts
- **Advocate**: `advocate@dropper.in` / `Dropper@Adv2026!` (Roles: `Law Portal User`, `Law Firm Advocate`)
- **Client**: `client@dropper.in` / `Dropper@Cli2026!` (Role: `Law Portal User`)
- **ERPNext Desk Admin**: `Administrator` / `admin` (`/app`)

### Granting Portal Access to Additional Users
1. Open ERPNext Desk (`/app/user`).
2. Open the User record and assign **`Law Portal User`** (for client portal access) and optionally **`Law Firm Advocate`** (for advocate/partner workbench access).

---

## Project Structure

```text
app_ui/
├── app_ui/
│   ├── api.py                        # Whitelisted session, booking & workflow APIs
│   ├── setup.py                      # Roles, Indian practice areas & demo seeders
│   ├── hooks.py                      # after_install, after_migrate, website_route_rules
│   ├── public/spa/                   # Built Vite React bundle (/assets/app_ui/spa/)
│   ├── www/app_ui.html & app_ui.py   # Jinja entry injecting frappe.session.csrf_token
│   └── app_ui/doctype/
│       ├── law_practice_area/        # Practice verticals & INR consultation fees
│       └── law_consultation/         # Consultation intake & advocate workflow
└── frontend/                         # React + Vite + Tailwind v4 source
    ├── src/pages/                    # Home, PracticeAreas, About, Book, PortalLogin, PortalDashboard
    ├── vite.config.js
    └── sync-www.mjs                  # Copies built index.html -> www/app_ui.html with CSRF token
```

---

## Development & Deployment Commands

### Rebuild the React Frontend
```bash
cd ~/frappe-bench/apps/app_ui/frontend
yarn install
yarn build
```

### Sync DocTypes & Restart Production Services
```bash
cd ~/frappe-bench
bench --site erp.local migrate
bench --site erp.local clear-cache
bench --site erp.local clear-website-cache
sudo supervisorctl restart frappe-bench-web: frappe-bench-workers:
```

### Push to GitHub (`wal_t`)
```bash
cd ~/frappe-bench/apps/app_ui
git remote -v   # origin -> https://github.com/abhirupanantdv/wal_t.git
git push -u origin main
```
