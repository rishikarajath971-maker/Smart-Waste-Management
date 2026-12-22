# NammaBin — Smart Waste & Civic Fleet Operations

NammaBin is a multi-role web application for coordinating ward-level waste collection, live GPS truck tracking, complaint clearing, and local NGO/bulky-waste bookings in Bengaluru.

## Key Features

- **Role-Based Access Control (6 Roles):** Resident, Waste Truck Driver, Complaint Clearing Staff, Government Worker, Admin, and Service/NGO Partner.
- **Live GPS & Waste-Type Tracking:** Drivers share real-time location via browser geolocation along with the active waste category (`Wet Waste`, `Dry Waste`, `Sanitary Waste`, or `All`). Residents view the truck on an interactive map with an OSRM driving route and ETA.
- **Complaint & Ticketing Workflow:** Residents raise missed-pickup or waste complaints, Government Workers assign them, and Complaint Clearing Staff mark them resolved with live notifications.
- **Partner & NGO Bookings:** Residents book Free or Paid services (`NGO`, `Bulky Waste`, `Recyclable`, `Cleaning Services`) with UPI QR code generation for paid bookings.
- **Waste Segregation Guide & Chatbot:** Built-in guidance for household waste segregation.
- **Single-Admin Protection:** New Admin accounts cannot be created via the public Register form; Admin sign-in is restricted to the existing Admin account.
- **Concurrency & Rate-Limit Safeguards:** Batched post-login Supabase fetches, bounded row queries, double-submit locks on login/signup, and cached/throttled OSRM routing requests.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8
- **Backend & Realtime:** Supabase (Authentication, PostgreSQL, Realtime)
- **Maps & Routing:** Leaflet, OpenStreetMap, OSRM Routing API
- **UI & Utilities:** Lucide React, `qrcode.react`

## Project Structure

```text
Smart-Waste-Management/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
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
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts