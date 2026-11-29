# MediCore AI - Backend

Backend for the MediCore AI ERP dashboard (doctor dashboard) built with Node.js, Express and MongoDB (MERN).

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT authentication + bcryptjs
- CORS, Morgan

## Folder Structure

```
Backend/
  config/         MongoDB connection
  controllers/    Logic for each module
  middleware/     Auth check and error handling
  models/         Mongoose schemas
  routes/         API routes
  utils/          Helpers and seed script
  server.js       App entry point
```

## Setup

1. Install packages

```bash
npm install
```

2. Copy `.env.example` to `.env` and update the values

```bash
cp .env.example .env
```

3. Make sure MongoDB is running (local or MongoDB Atlas link in `MONGO_URI`)

4. (Optional) Add demo data

```bash
npm run seed
```

Demo login: `rohan@medicore.ai` / `doctor123`

5. Start the server

```bash
npm run dev
```

Server runs on `http://localhost:5000`

## API Endpoints

All routes except `/api/auth/register` and `/api/auth/login` need this header:
`Authorization: Bearer <token>`

| Module | Endpoint |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Dashboard | `GET /api/dashboard/summary` `queue` `schedule` `upcoming` `recent-notes` `risk-alerts` `reminders` `calendar` |
| Patients | `GET/POST /api/patients`, `GET/PUT/DELETE /api/patients/:id` (`?search=` `?riskLevel=`) |
| Appointments | `GET/POST /api/appointments`, `GET/PUT/DELETE /api/appointments/:id` (`?date=` `?status=`) |
| Prescriptions | `/api/prescriptions` |
| Lab Reports | `/api/lab-reports` |
| Treatment Plans | `/api/treatment-plans` |
| Billing and Invoices | `/api/invoices` |
| Medical Records | `/api/medical-records` |
| Messages | `/api/messages` |
| Tasks | `/api/tasks` |
| Inventory | `/api/inventory` |
| Notifications | `/api/notifications` |
| AI Support | `GET /api/ai/patient-summary/:patientId`, `POST /api/ai/chat` `drug-interaction` `suggest-diagnosis` |

Modules marked with `/api/...` only support the usual `GET`, `POST`, `GET /:id`, `PUT /:id`, `DELETE /:id`.
Records linked to a patient can be filtered with `?patient=<patientId>`.

## Connect with Frontend

The frontend (Vite + React) lives in the `Frontend/` folder. Add this to `Frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

Use it in `Frontend/src/services/api.js` as the base URL and send the token from login in the `Authorization: Bearer <token>` header.
Backend allows requests from `http://localhost:5173` (change `FRONTEND_URL` in `.env` if your port is different).

## Note

The AI endpoints are simple rule based demos (not real medical advice). A real AI API can be added later inside `controllers/aiController.js`.
