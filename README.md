# CampusPulse AI — Intelligent Campus Issue Triage & SLA Platform

**Build Smarter Ecosystems | Hack2skill (H2S) Submission**

---

## 1. Project Title
**CampusPulse AI**

## 2. Chosen Vertical
**Campus Environment** (Campus Utilities, Institutional Automation & Operational Analytics)

## 3. Problem Identified
College campuses face a two-sided maintenance and safety bottleneck:
- **For Students:** Reporting hostel, electrical, plumbing, Wi-Fi, sanitation, or safety issues often happens through fragmented WhatsApp messages or paper registers with zero transparency on priority, department ownership, or resolution progress.
- **For Campus Administration:** Facilities teams lack a centralized triage system to separate life-safety hazards (e.g., exposed live wires, gas/smoke risks) from minor repairs, prevent duplicate ticket spam, route complaints to the right department, and monitor Service Level Agreement (SLA) compliance.

## 4. Target Audience
1. **College Students & Hostel Residents:** Need a fast, transparent interface to report campus maintenance/safety issues, avoid filing duplicates, and track ticket progress.
2. **Campus Operations Administrators & Maintenance Department Leads:** Need a unified triage console to view urgent SLA breaches, override department assignments, log resolution notes, and evaluate department performance.

## 5. Proposed Solution
**CampusPulse AI** is a full-stack-patterned client web application that automates campus complaint triage using:
- **Deterministic 0–100 Prioritisation Engine** with itemized human-readable explanations.
- **Automated Category-to-Department Routing** with Safety Co-Alerts and admin override logging.
- **Smart Duplicate Detection + Crowd Escalation (`+1 Affected`)** that lets students boost existing unresolved tickets instead of creating clutter.
- **Live SLA Monitoring & Escalation Alerts** (`Critical`: 4h, `High`: 24h, `Medium`: 72h, `Low`: 168h).
- **100% Dynamic Analytics Dashboard** updating live whenever complaints are submitted, boosted, or updated.

---

## 6. Approach and Logic

### A. Transparent Rule-Based Prioritisation Engine (`0–100`)
Every complaint is scored deterministically across 6 explicit weighted signals (`src/services/priorityEngine.ts`):

| Signal | Max Points | Logic |
| :--- | :--- | :--- |
| **Issue Category Risk** | `24` | Security/Safety (`24`), Electrical (`22`), Water/Plumbing (`17`), Cleanliness (`15`), Wi-Fi (`12`), Furniture (`9`) |
| **Reported Severity** | `22` | Emergency (`22`), High (`16`), Medium (`12`), Low (`4`) |
| **Safety & Hazard Keywords** | `28` | Weighted keyword/regex matching (`exposed wire`, `live wire`, `short circuit`, `fire`, `smoke`, `gas leak`, `spark`, `flooding`, `sewage`, `cctv`, etc.) |
| **Affected Population** | `13` | Tiered impact: `1` (+2), `2–10` (+6), `11–50` (+10), `51+` (+13) |
| **Location Recurrence** | `7` | Repeat category tickets at the same normalized location/building (`+4` for 2nd, `+7` for 3+) |
| **Unresolved Age Boost** | `10` | Time-decay escalation: `6–24h` (+4), `24–72h` (+7), `>72h` (+10) |

- **Priority Labels:** `Critical` (`80–100`), `High` (`55–79`), `Medium` (`30–54`), `Low` (`0–29`).
- **Life-Safety Floor:** If critical life-safety keywords (e.g., `exposed wire`, `live wire`, `fire`, `gas leak`, `electrocution`) are detected, the score is automatically elevated to a minimum of `80` (`Critical`) even if the reporter chose a lower severity.

### B. Automatic Department Routing & Co-Alerts (`src/services/routingEngine.ts`)
- `Wi-Fi / Internet` → **IT Department**
- `Electrical / Fan / Lighting` → **Electrical Department**
- `Water / Plumbing` → **Plumbing Department**
- `Cleanliness / Washroom` → **Housekeeping Department**
- `Furniture / Classroom` → **Maintenance Department**
- `Security / Safety` → **Security Department**
- **Safety Co-Alert:** Non-security tickets containing severe hazard keywords automatically trigger a co-alert to **Security Department**.
- Administrators can manually override any department assignment, which is recorded in the ticket's audit timeline.

### C. Duplicate Detection & Crowd Escalation (`src/services/duplicateEngine.ts`)
Unresolved tickets are scored against incoming drafts using:
- **Category match** (`35%`)
- **Normalized campus location / building prefix match** (`30%`)
- **Stop-word-filtered Jaccard token similarity** on title + description (`35%`)

When a match is detected, the student sees the existing Ticket ID and similarity percentage and can either:
1. Click **Join Existing Ticket (+1 Affected)** — increments affected students and dynamically re-calculates the existing ticket's priority score, OR
2. Click **Submit as Separate Complaint** — never discards user input.

### D. SLA & Audit Lifecycle (`src/services/slaEngine.ts`)
- Priority targets: `Critical` (4h), `High` (24h), `Medium` (72h), `Low` (168h).
- Tracks `Pending` → `In Progress` → `Resolved` transitions with timestamped history entries (`ticket.history`).

---

## 7. Technology Stack
- **Frontend:** React 18, TypeScript (strict mode), Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) — Navy, Blue & Crisp White SaaS palette
- **Icons & Data Visualization:** Lucide React, Recharts (lazy-loaded on Analytics route)
- **Persistence:** Browser `localStorage` with runtime schema validation & corrupted-data recovery
- **Testing:** Vitest (`src/__tests__/campuspulse.test.ts`)
- **Hosting:** Vercel (`vercel.json` SPA routing config)

---

## 8. How It Works (Main Features & Usage)
1. **Demo Role Switcher (Topbar):** Switch seamlessly between **Student View** and **Admin View** with zero login friction.
2. **Dashboard:** Role-aware KPIs, priority escalation queue, recurring campus location hotspots, and recent updates.
3. **Report Issue:** Validated complaint form with quick test presets, a **Live AI Triage Score Preview**, and real-time **Duplicate Detector**.
4. **My Complaints:** Student tracker with search/status filtering, score breakdown modal, full audit timeline, and `+1 Affected` confirmation.
5. **Admin Console:** Multi-criteria filtering (category, department, priority, status, overdue SLA), inline status & department overrides, resolution notes, CSV export, and **Reset Demo Data**.
6. **Analytics & SLA:** Live charts (department workload stacked bar chart, category distribution) and department SLA compliance leaderboard.
7. **How It Works:** In-app methodology reference and transparent rule disclosure.

---

## 9. Installation & Deployment Instructions

### Run Locally
```powershell
git clone https://github.com/vedantashinde2028/campuspulse-ai.git
cd campuspulse-ai
npm install
npm test
npm run dev
```
Open `http://localhost:5173` in your browser.

### Production Build
```powershell
npm run build
```

### Deploy on Vercel (Single Branch `main`)
1. Push your code to the single `main` branch on GitHub (`git push origin main`).
2. In **Vercel**, click **Add New Project** → import `vedantashinde2028/campuspulse-ai`.
3. Keep Vite defaults (`npm run build`, output directory `dist`) and click **Deploy**.
4. `vercel.json` handles client-side fallback routing automatically.

---

## 10. Assumptions and Limitations
- **Deterministic Intelligence Disclosure:** Prioritisation, routing, and duplicate matching use transparent, rule-based algorithms and text-similarity heuristics—**no external generative AI/LLM API is connected**, and zero API keys are required or stored.
- **Demo Persistence Scope:** Complaints are preloaded with **10 clearly labeled demo records** and persisted in browser `localStorage` (`campuspulse_ai_tickets_v1`) rather than a multi-user backend database. Clearing browser storage or clicking **Reset Demo Data** restores the initial demo state.
- **Simulated Campus Identity:** The topbar Role Switcher simulates Student (`Aarav Sharma`) and Administrator (`Campus Ops Lead`) sessions for rapid hackathon evaluation.

---

## 11. Live Application Link
- **GitHub Repository:** https://github.com/vedantashinde2028/campuspulse-ai
- **Live Deployed URL:** *(Update here after Vercel deployment — e.g. `https://campuspulse-ai.vercel.app`)*
