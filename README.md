# BgEraser — AI Background Remover

A full-stack MERN application that removes image backgrounds using the Remove.bg API.
Users get 5 free credits on signup and can purchase more via Razorpay.

---

## Tech Stack

| Layer      | Tech                                         |
|------------|----------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, React Router v6 |
| Backend    | Node.js, Express.js                          |
| Database   | MongoDB Atlas + Mongoose                     |
| Auth       | JWT + bcryptjs                               |
| AI API     | Remove.bg                                    |
| Storage    | Cloudinary                                   |
| Payments   | Razorpay                                     |

---

## Project Structure

```
bgeraser/
├── client/          ← React + Vite frontend
└── server/          ← Node.js + Express backend
```

---

## Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/bgeraser.git
cd bgeraser
```

### 2. Setup the server
```bash
cd server
npm install
cp .env.example .env     # Fill in your API keys
npm run dev
```

### 3. Setup the client
```bash
cd client
npm install
npm run dev
```

Frontend runs on → http://localhost:5173  
Backend runs on  → http://localhost:5000

---

## API Keys Required

- **MongoDB Atlas** — https://cloud.mongodb.com
- **Remove.bg** — https://www.remove.bg/api
- **Cloudinary** — https://cloudinary.com
- **Razorpay** — https://razorpay.com

---

## Deployment

### Backend → Render
1. Push to GitHub
2. New Web Service on [render.com](https://render.com) → connect repo
3. Root directory: `server`, build: `npm install`, start: `node server.js`
4. Add all `.env` keys in Render's Environment tab
5. Copy your live URL e.g. `https://bgeraser-api.onrender.com`

### Frontend → Vercel
1. New Project on [vercel.com](https://vercel.com) → connect repo
2. Root directory: `client`, framework: Vite
3. Add `VITE_BACKEND_URL=https://your-render-url.onrender.com` in Environment Variables
4. Deploy — Vercel auto-handles the SPA rewrites via `vercel.json`

### Razorpay Setup (production)
1. Razorpay Dashboard → Settings → API Keys
2. Copy `Key ID` → paste into Render env as `RAZORPAY_KEY_ID`
3. Copy `Key Secret` → paste into Render env as `RAZORPAY_KEY_SECRET`

---

## Build Phases

- [x] Phase 1 — Project setup & folder structure
- [x] Phase 2 — Auth system (register, login, JWT)
- [x] Phase 3 — Remove.bg image processing route
- [x] Phase 4 — Credits & payment integration
- [x] Phase 5 — React pages & routing
- [x] Phase 6 — Polish, error handling & deployment config
