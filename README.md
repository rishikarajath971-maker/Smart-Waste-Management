# NammaBin — Smart Waste & Civic Fleet Operations

NammaBin is a multi-role web application for coordinating ward-level waste collection, live GPS truck tracking, complaint clearing, and local NGO/bulky-waste bookings in Bengaluru.

## Roles (6 Implemented Dashboards)

- **Resident (`resident`):** Views their linked driver's live GPS location and waste category on an interactive map with OSRM road route and ETA, searches the waste segregation guide, raises missed-pickup or waste complaints, books services/NGOs (with UPI QR codes for paid bookings), and verifies profile edits via email OTP.
- **Waste Truck Driver (`driver`):** Broadcasts live browser GPS coordinates with the active waste category (`Wet Waste`, `Dry Waste`, `Sanitary Waste`, or `All`), grades/rates residents on waste segregation, submits driver complaints, and verifies profile edits via email OTP.
- **Complaint Clearing Staff (`clearing_staff`):** Views assigned and incoming complaints, sends official replies to residents and resolves issues, reviews their performance summary, submits manual score audit tickets, and verifies profile edits via email OTP.
- **Government Worker (`govt_worker`):** Assigns incoming complaints to clearing staff, audits manual score calculation tickets, views the vendors and signed BBMP contracts registry, and verifies profile edits via email OTP.
- **Admin (`admin`):** Approves and manages drivers, NGOs, vendors, and government workers, edits platform content and civic rules (prohibited materials, civic warnings, chatbot note), and verifies profile edits via email OTP. New Admin accounts cannot be created through the public Register form; non-resident, non-admin accounts require Admin approval before access.
- **Service / NGO Partner (`partner`):** Manages resident pickup requests and orders, issues prior notices for unacceptable materials, updates their public NGO/service partner profile (category, service areas, Free/Paid type, UPI ID for payment QR codes), and verifies profile edits via email OTP.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8
- **Backend & Realtime:** Supabase (Authentication, PostgreSQL, Realtime)
- **Maps & Routing:** Leaflet, `react-leaflet`, OpenStreetMap, OSRM Routing API
- **UI & Utilities:** Lucide React, `qrcode.react`

## Local Setup

1. **Install dependencies** (use `--legacy-peer-deps` for React 19 compatibility with `react-leaflet` 4):

   ```bash
   npm install --legacy-peer-deps
   ```

2. **Create `.env.local`** in the project root from `.env.example` and fill in the team's Supabase values:

   ```bash
   cp .env.example .env.local
   ```

   Required variables (matching `.env.example` and `src/utils/supabaseClient.ts`):

   ```env
   VITE_SUPABASE_URL=<your-supabase-project-url>
   VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
   ```

   *(Do not commit `.env.local`.)*

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Available npm scripts (`package.json`):**

   - `npm run dev` — start the Vite dev server
   - `npm run build` — run `tsc -b && vite build`
   - `npm run lint` — run `eslint .`
   - `npm run preview` — preview the production build locally

## Project Structure

```text
Smart-Waste-Management/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── components/
│   │   ├── AccountModal.tsx
│   │   ├── BengaluruMap.tsx
│   │   ├── OtpModal.tsx
│   │   ├── Skeleton.tsx
│   │   ├── SvgCaptcha.tsx
│   │   ├── TopHeader.tsx
│   │   └── WasteChatbot.tsx
│   ├── dashboards/
│   │   ├── AdminDashboard.tsx
│   │   ├── ClearingStaffDashboard.tsx
│   │   ├── DriverDashboard.tsx
│   │   ├── GovtWorkerDashboard.tsx
│   │   ├── PartnerDashboard.tsx
│   │   └── ResidentDashboard.tsx
│   ├── data/
│   │   ├── seedData.ts
│   │   ├── segregationData.ts
│   │   └── serviceRates.ts
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── authApi.ts
│   │   ├── bookingsApi.ts
│   │   ├── complaintsApi.ts
│   │   ├── notificationsApi.ts
│   │   ├── payments.ts
│   │   ├── rulesApi.ts
│   │   ├── storage.ts
│   │   ├── supabaseClient.ts
│   │   ├── ticketsApi.ts
│   │   └── usersApi.ts
│   ├── App.css
│   ├── App.tsx
│   ├── AuthScreen.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── skills-lock.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Git Workflow & GitHub Actions

- **Branching:** Make changes on a feature branch instead of pushing directly to `main`, then open a Pull Request into `main`.
- **Pre-commit hooks:** No committed `.githooks/` or Husky pre-commit hook is configured in this repository (only standard local `.git/hooks/*.sample` templates exist). Run `npm run lint` and `npm run build` manually before pushing.
- **GitHub Actions (`.github/workflows/deploy.yml`):** On every push to `main`, GitHub Actions runs `npm install --legacy-peer-deps` and `npm run build` using repository secrets `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then deploys `dist/` to GitHub Pages (base path `/Smart-Waste-Management/` in `vite.config.ts`).
