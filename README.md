# SkillSwap Marketplace

**"Learn Any Skill by Teaching What You Know."**

A full-stack skill-exchange platform: matching, scheduling, chat, reviews and
gamification — no Tailwind, hand-written CSS, bold typography, an animated
Framer Motion landing page, and a MySQL backend.

- **Frontend:** React (Vite) — port **5117**
- **Backend:** Node.js + Express — port **4550**
- **Database:** MySQL
- **Animation:** Framer Motion

---

## 1. Prerequisites

- Node.js 18+
- MySQL 8+ running locally (or accessible remotely)

---

## 2. Set up the database

```bash
mysql -u root -p < database/schema.sql
```

This creates the `skillswap` database, all tables, seed skills, and two
helper views (`view_average_ratings`, `view_leaderboard`).

---

## 3. Set up the backend

```bash
cd server
cp .env.example .env
# edit .env with your MySQL credentials
npm install
npm run dev      # nodemon, or `npm start` for plain node
```

The API runs at `http://localhost:4550`. Health check: `GET /api/health`.

### Environment variables (`server/.env`)

| Key | Description |
|---|---|
| `PORT` | Backend port — keep as `4550` |
| `CLIENT_URL` | Frontend origin for CORS — `http://localhost:5117` |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT` | MySQL connection |
| `JWT_SECRET` | Long random string used to sign auth tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |

---

## 4. Set up the frontend

```bash
cd client
npm install
npm run dev
```

The app runs at `http://localhost:5117` and talks to the API at
`http://localhost:4550/api` (configured in `src/services/api.js`).

---

## 5. Project structure

```
skillswap/
├── database/
│   └── schema.sql              # Full MySQL schema + seed data + views
│
├── server/
│   ├── app.js                  # Express entry point (port 4550)
│   ├── config/db.js            # MySQL connection pool
│   ├── middleware/auth.js      # JWT auth guard
│   ├── controllers/            # One controller per module
│   ├── routes/                 # One route file per module
│   ├── services/
│   │   ├── matchingService.js  # Recommendation scoring engine
│   │   └── xpService.js        # XP + badge logic
│   └── utils/jwt.js
│
└── client/
    ├── vite.config.js          # Port 5117
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx              # Routes
        ├── context/AuthContext.jsx
        ├── services/api.js      # Axios client (baseURL: :4550/api)
        ├── styles/global.css    # Design tokens, buttons, cards, forms
        ├── components/          # Navbar, ProtectedRoute
        └── pages/                # Landing, Login, Register, Dashboard,
                                    Profile, Skills, Recommendations,
                                    SwapRequests, Sessions, Chat, Reviews,
                                    Leaderboard
```

---

## 6. How the recommendation engine scores a match

| Factor | Weight |
|---|---|
| Skill match (mutual teach/learn overlap) | 40% |
| Experience level closeness | 20% |
| Availability overlap | 15% |
| Location match | 10% |
| Average rating | 15% |

Scores above ~80 are flagged as strong matches. Only **mutual** matches
(they teach what you want to learn, *and* you teach what they want to learn)
can send a swap request, matching the original spec.

---

## 7. Gamification rules

- **+50 XP** for teaching in a completed session
- **+30 XP** for learning in a completed session
- **+10 XP** for receiving a review of 4★ or higher
- Level = `floor(xp / 200) + 1`
- Badges: *First Teacher, Knowledge Guru, Top Mentor, 100 Sessions, Helpful Human*

---

## 8. Design system

- **Display font:** Space Grotesk — bold headlines
- **Body font:** Inter
- **Data/mono font:** JetBrains Mono — XP, scores, timestamps
- **Palette:** deep indigo/violet base, **amber = teaching**, **teal = learning**
- Signature landing element: the **Skill Orbit** — two badges (Teach / Learn)
  orbiting a central exchange icon, representing the swap loop
- Fully responsive: grid layouts collapse from 4 → 2 → 1 column;
  navbar becomes a burger menu under 980px

---

## 9. Notes on running everything together

Start MySQL → start the backend (`server`, port 4550) → start the frontend
(`client`, port 5117). The frontend's CORS-allowed origin and the backend's
API base URL are already wired to these exact ports, so no extra config is
needed for local development.
