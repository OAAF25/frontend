# ONE ABOVE ALL — Frontend (React + Vite)

## Setup

1. `npm install`
2. `cp .env.example .env` and point `VITE_API_URL` at the backend (`http://localhost:8000/api` by default)
3. `npm run dev` — opens on http://localhost:5173

The backend must be running first (see `../backend/README.md`) since every page fetches its data from the API.

## Structure

- `src/styles/style.css` — the **exact** stylesheet from the static demo, copied over unchanged, so every class name (`.product-card`, `.admin-sidebar`, `.status-badge`, etc.) still renders identically
- `src/components/` — shared pieces reused across pages: `Header`, `MobileNav`, `Footer`, `ProductCard`, `StatusBadge`, `Layout`
- `src/context/` — `AuthContext` (customer session), `AdminAuthContext` (admin session, kept separate on purpose), `CartContext` (localStorage cart, same as the demo)
- `src/pages/` — one component per route; `src/pages/admin/` holds the dashboard
- `src/pages/admin/panels/ContentPanel.jsx` — one shared component drives Shop by Category, See Them in Action and Customer Love (a `section` prop picks the config), mirroring the backend's `ContentController` and the original `js/admin.js`'s `renderGenericSection` — not three near-identical panels

## Not yet wired (flagged in the SRS as integrations, not core scope)

- Razorpay checkout — `Cart.jsx` calls `POST /api/orders` directly; swap in the Razorpay Checkout.js widget before that call once keys are available
- Delhivery shipment creation — add an admin action that calls a new backend endpoint once the account/API token exists
- Brevo transactional email — call it from the backend's `OrderController` after order placement / status changes
