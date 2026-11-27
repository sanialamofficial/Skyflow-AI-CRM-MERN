# SkyFlow AI CRM — Full-Stack MERN + Google Gemini AI

A full-stack B2B Sales CRM web application built on the **MERN stack** (**MongoDB, Express.js, React 19, Node.js**) and powered by **Google Gemini AI** with structured JSON schema outputs. Manage leads, contacts, a drag-and-drop Kanban sales pipeline, deal notes, and follow-up tasks, alongside live analytics charts and AI-driven sales intelligence.

---

## Screenshots

### Login & Registration
<img width="1917" height="783" alt="image" src="https://github.com/user-attachments/assets/7b60ee05-652d-4799-b887-0101d51adf74" />


### Analytics Dashboard & AI Pipeline Insights
<img width="1918" height="865" alt="image" src="https://github.com/user-attachments/assets/2ac5417b-8657-4ff4-b4ec-79cae7b2d939" />


### Leads Management & AI Detail Drawer
<img width="1918" height="789" alt="image" src="https://github.com/user-attachments/assets/8ecd6bab-d54e-4d5e-8f32-8beacab8fbdd" />


### Drag-and-Drop Sales Pipeline (Kanban)
<img width="1918" height="768" alt="image" src="https://github.com/user-attachments/assets/d7093dd1-3755-4538-a15e-281be0a73ec6" />


### Contacts, Notes & Follow-Up Tasks
<img width="1915" height="789" alt="image" src="https://github.com/user-attachments/assets/ad08fa95-53b1-4c8b-8078-92882482281c" />
<img width="1905" height="778" alt="image" src="https://github.com/user-attachments/assets/972d8b1f-cd2b-4363-8053-dc136902ca29" />
<img width="1918" height="790" alt="image" src="https://github.com/user-attachments/assets/a539a000-6e69-4788-b277-1bcfca8da3f9" />
<img width="1912" height="789" alt="image" src="https://github.com/user-attachments/assets/51e191da-a86c-40ac-a420-4d8bb638ee08" />


---

## Key Features

1. **User Authentication & Registration Flow** – Secure registration and login using JWT and `bcryptjs` password hashing, protected API routes, session restoration on refresh, and a post-registration confirmation modal redirecting new users to the login screen.
2. **Leads Management** – Full CRUD with stage/priority/source filters, live search across name/email/company, bulk checkbox deletion, and one-click CSV export of filtered views.
3. **Lead Detail Drawer** – Slide-in panel displaying full deal details with inline Google Gemini AI actions.
4. **Drag-and-Drop Sales Pipeline (Kanban)** – Move deals across five stages (`New` → `Qualified` → `Proposal` → `Won` → `Lost`) with live per-stage valuation totals and persistent ordering saved to MongoDB.
5. **Contacts Management** – Searchable, taggable contact directory with favorite starring (favorites float to the top) and full CRUD.
6. **Deal Notes** – Masonry-style notes board with lead/contact linking, pinning, and search.
7. **Follow-Up Tasks** – Task tracker with automatic overdue/today detection, priority badges, lead linking, server-side `completedAt` timestamping, and a live completion progress bar.
8. **Single-Endpoint Analytics Dashboard** – KPI cards (Total Pipeline, Revenue Won, Win Rate, Open Follow-ups), 6-month lead engagement bar chart, revenue-won area chart, source breakdown, and recent activity feed served from a single `/api/analytics/overview` endpoint.
9. **AI Lead Summary & Risk Scoring** – Google Gemini analyzes any lead and returns an executive summary, 0–100 deal risk score, suggested priority, and next best action (cached directly on the Lead document).
10. **AI Sales Email Generator** – Drafts personalized outreach or follow-up emails (subject line + body) tailored to lead context, purpose, and tone.
11. **AI Pipeline Sales Insights** – Evaluates live pipeline metrics to generate a 0–100 pipeline health score, headline, data-driven observations, and prioritized recommendations.
12. **Structured JSON AI Outputs** – All Gemini API calls enforce `responseMimeType: "application/json"` with strict `responseSchema` definitions so frontend rendering is reliable and parse-safe.
13. **Multi-Tenant Owner Isolation** – Every database record (`Lead`, `Contact`, `Note`, `Task`) is scoped to `req.user._id`, ensuring strict per-user data isolation.
14. **Settings & AI Health Status** – Profile management and a live Google Gemini connectivity/model status indicator.

---

## Architecture Overview

This application follows a **Decoupled Client–Server Architecture (SPA + Layered REST API)** rather than traditional server-rendered MVC:

* **Frontend (`frontend/`) — Single Page Application (SPA):** Built with React 19, Vite, and Tailwind CSS v4. Handles client-side routing (`react-router-dom`), authentication state (`AuthContext`), and communicates exclusively with the backend via an Axios client with request/response interceptors (`src/lib/api.js`).
* **Backend (`backend/`) — Layered REST API (`Routes → Controllers → Services → Models`):**
  * **`routes/`** — Maps HTTP endpoints to controller handlers and applies JWT `protect` middleware.
  * **`controllers/`** — Processes incoming requests, enforces owner-scoped queries, applies business rules (e.g., `completedAt` timestamps), and formats JSON responses.
  * **`services/`** — Isolates third-party integrations (Google Gemini SDK and structured JSON schemas in `ai.service.js`).
  * **`models/`** — Defines Mongoose schemas, validation rules, indexes, and password-hashing hooks.
  * **`middleware/` & `utils/`** — Centralized error handling (`errorHandler`, `notFound`), `ApiError`, `asyncHandler`, and JWT generation.

### How It Works (Request Lifecycle)
1. A user registers on `/login`, receives a confirmation popup, and signs in to receive a signed **JWT**.
2. The Axios request interceptor automatically attaches `Authorization: Bearer <token>` to every outgoing API call.
3. Express validates the token via `auth.middleware.js`, attaches `req.user`, and routes the request to the appropriate controller.
4. Controllers query **MongoDB** through **Mongoose** (always filtered by `owner: req.user._id`) or call `ai.service.js` to fetch structured JSON from **Google Gemini**.
5. JSON responses are returned to React, updating dashboard charts, Kanban columns, tables, and drawers in real time.

---

## Tech Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, Tailwind CSS v4, React Router v7, Axios, Recharts, Lucide React |
| **Backend** | Node.js (ES Modules), Express.js 4, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, CORS, Morgan, `dotenv` |
| **Database** | MongoDB (Local or MongoDB Atlas) |
| **AI Engine** | Google Gemini API (`@google/genai` SDK) with JSON-schema structured output |

---

## Folder Structure

```text
ai-crm-mern/
├── backend/
│   ├── config/
│   │   └── db.js                      # MongoDB connection setup
│   ├── controllers/
│   │   ├── ai.controller.js           # Gemini status, lead summary, email draft, insights
│   │   ├── analytics.controller.js    # Single-endpoint dashboard aggregation
│   │   ├── auth.controller.js         # Register, login, profile & password update
│   │   ├── contact.controller.js      # Contacts CRUD, search & tag filtering
│   │   ├── lead.controller.js         # Leads CRUD, bulk delete & Kanban reorder
│   │   ├── note.controller.js         # Notes CRUD, pinning & lead/contact populate
│   │   └── task.controller.js         # Tasks CRUD & server-side completion timestamps
│   ├── middleware/
│   │   ├── auth.middleware.js         # JWT Bearer verification (protect)
│   │   └── error.middleware.js        # 404 & centralized Mongoose/API error handler
│   ├── models/
│   │   ├── Contact.js                 # Contact schema with text index
│   │   ├── Lead.js                    # Lead schema with pipeline stages & AI cache fields
│   │   ├── Note.js                    # Polymorphic note schema (lead/contact links)
│   │   ├── Task.js                    # Follow-up task schema
│   │   └── User.js                    # User schema with bcrypt pre-save hook
│   ├── routes/
│   │   ├── ai.routes.js
│   │   ├── analytics.routes.js
│   │   ├── auth.routes.js
│   │   ├── contact.routes.js
│   │   ├── lead.routes.js
│   │   ├── note.routes.js
│   │   └── task.routes.js
│   ├── services/
│   │   └── ai.service.js              # Google Gemini client & structured JSON prompts
│   ├── utils/
│   │   ├── apiError.js                # Custom operational error class
│   │   ├── asyncHandler.js            # Express async error wrapper
│   │   └── generateToken.js           # JWT signing utility
│   ├── .env.example                   # Backend environment variable template
│   ├── package.json
│   ├── seed.js                        # Idempotent demo data seeder
│   └── server.js                      # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx             # Sidebar navigation & protected app shell
│   │   ├── context/
│   │   │   └── AuthContext.jsx        # Auth state, login, register & session restore
│   │   ├── lib/
│   │   │   ├── api.js                 # Axios instance + auth/401 interceptors
│   │   │   └── services.js            # Typed API service modules
│   │   ├── pages/
│   │   │   ├── Contacts.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Leads.jsx
│   │   │   ├── Login.jsx              # Login/Register + registration success modal
│   │   │   ├── Notes.jsx
│   │   │   ├── Pipeline.jsx
│   │   │   ├── Settings.jsx
│   │   │   └── Tasks.jsx
│   │   ├── App.jsx                    # Route definitions & PrivateRoute guard
│   │   ├── index.css                  # Tailwind v4 theme configuration
│   │   └── main.jsx                   # React entry point
│   ├── .env.example                   # Frontend environment variable template
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## API Endpoints Overview

| Module | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Server health check |
| **Auth** | `POST /api/auth/register` | Register a new user account |
| **Auth** | `POST /api/auth/login` | Authenticate user and return JWT |
| **Auth** | `GET /api/auth/me` | Restore authenticated user session |
| **Auth** | `PUT /api/auth/profile` | Update user profile or password |
| **Leads** | `GET /api/leads`, `POST /api/leads` | List/filter leads or create a new lead |
| **Leads** | `GET/PUT/DELETE /api/leads/:id` | Get, update, or delete a single lead |
| **Leads** | `PATCH /api/leads/reorder` | Persist Kanban stage and card order |
| **Leads** | `POST /api/leads/bulk-delete` | Delete multiple selected leads |
| **Contacts** | `GET/POST /api/contacts`, `GET/PUT/DELETE /api/contacts/:id` | Full Contacts CRUD |
| **Notes** | `GET/POST /api/notes`, `PUT/DELETE /api/notes/:id` | Full Notes CRUD & pinning |
| **Tasks** | `GET/POST /api/tasks`, `PUT/DELETE /api/tasks/:id` | Full Follow-Up Tasks CRUD |
| **Analytics** | `GET /api/analytics/overview` | Aggregated KPIs, 6-month trends, sources & top deals |
| **Gemini AI** | `GET /api/ai/status` | Check Gemini API configuration & model |
| **Gemini AI** | `POST /api/ai/lead-summary` | Generate & cache AI lead summary + risk score |
| **Gemini AI** | `POST /api/ai/generate-email` | Draft a personalized sales email |
| **Gemini AI** | `POST /api/ai/sales-insights` | Generate pipeline health score & recommendations |

---

## How to Run Locally

### Prerequisites
* **Node.js** (v18+ recommended) and **npm**
* **MongoDB** (local MongoDB Community Server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
* **Google Gemini API Key** (free key from [Google AI Studio](https://aistudio.google.com/))

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/skyflow-ai-crm-mern.git
cd skyflow-ai-crm-mern
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env` and configure your environment variables:
```env
PORT=8000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/ai_crm
JWT_SECRET=your_random_64_character_hex_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-2.5-flash
```
> **Tip:** Generate a strong `JWT_SECRET` in your terminal with:
> `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Seed the demo dataset and start the Express server:
```bash
npm run seed
npm run dev
```
The backend API will run at `http://localhost:8000`.

### 3. Frontend Setup
Open a second terminal window:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Demo Login Credentials
After running `npm run seed`, click **"Try Demo Account"** on the login page or sign in manually with:
* **Email:** `alex@aicrm.io`
* **Password:** `Password@123`

---

## License
This project is open-source and available under the MIT License.
