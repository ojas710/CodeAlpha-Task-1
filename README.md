# 🌐 LinguaAI Pro

**Next Generation AI Translation Platform**

![CI](https://img.shields.io/badge/CI-passing-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Node](https://img.shields.io/badge/Node.js-20-339933)
![React](https://img.shields.io/badge/React-19-61dafb)

LinguaAI Pro is a full-stack, fully open (no login required) translation platform: real-time translation across 120+ languages plus AI-powered grammar correction and tone conversion (Google Gemini).

> 📌 **Status: All 5 phases complete.** This is a full, working translation platform: an AI-and-provider-agnostic translation engine, voice input/output, real analytics dashboards, a full AI Tools suite (Google Gemini), a fully open admin panel, and a set of "bonus" capabilities — PWA installability, offline support, document/PDF translation, image & camera OCR translation, live two-way conversation mode, keyboard shortcuts, PDF/Word export, and QR sharing. The app requires no sign-in — every page and API endpoint is open to all visitors. See [Roadmap](#-roadmap) and [What's Mocked vs Real](#-whats-mocked-vs-real) below for an honest accounting of what needs real API keys.

---

## 📸 Preview

<img width="1497" height="893" alt="image" src="https://github.com/user-attachments/assets/f8ea2e3c-f713-4285-879a-04fc437fe580" />
<img width="1487" height="962" alt="image" src="https://github.com/user-attachments/assets/42586035-51c5-48a0-8143-0846357e239a" />
<img width="1468" height="947" alt="image" src="https://github.com/user-attachments/assets/643c10fb-3ced-4a30-9cd6-fe9ae9f74872" />
<img width="1243" height="780" alt="image" src="https://github.com/user-attachments/assets/d232e141-076b-4c0f-816b-bdf5d250e408" />




---

## 🏗️ Architecture

```
                        ┌─────────────────────┐
                        │      Frontend        │
                        │  React 19 + Vite +   │
                        │  TypeScript + Tailwind│
                        └──────────┬───────────┘
                                   │ REST (Axios, HTTPOnly cookies)
                                   ▼
                        ┌─────────────────────┐
                        │      Backend API     │
                        │ Express + TypeScript │
                        │   Rate Limiting /    │
                        │      Helmet          │
                        └──────────┬───────────┘
                     ┌─────────────┼─────────────┐
                     ▼             ▼             ▼
              ┌───────────┐ ┌────────────┐ ┌──────────────┐
              │ MongoDB   │ │ Translate  │ │ Gemini AI API │
              │ Atlas     │ │ APIs       │ │ (grammar/tone)│
              └───────────┘ └────────────┘ └──────────────┘
```

---

## 🧱 Tech Stack

| Layer | Stack |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, React Query |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB Atlas + Mongoose |
| Translation | Google Translate API, Microsoft Translator API (with mock fallback) |
| AI | Google Gemini API (with mock fallback) |
| Documents & OCR | pdf-parse, mammoth (.docx), Tesseract.js (OCR), Multer |
| Export & Sharing | jsPDF, docx, qrcode |
| PWA | vite-plugin-pwa (Workbox service worker, installable manifest) |
| Access | Fully open — no authentication, no login/signup, all pages and APIs are public |
| Security | Helmet, express-rate-limit, mongo-sanitize, xss-clean, hpp, CORS |
| Testing | Jest, Supertest, mongodb-memory-server |
| Tooling | ESLint, Prettier, Husky, Docker, GitHub Actions |

---

## ✨ Feature Highlights

- **Translate** — 100+ languages, auto-detect, swap, speech-to-text/text-to-speech, history & favorites
- **AI Tools** — grammar correction, sentence improvement, tone conversion, summarize, explain, paraphrase, vocabulary lookup, email rewrite, suggestions, in-translator learning mode
- **Document Translation** — upload a PDF/DOCX/TXT and get a full translated version, exportable to PDF or Word
- **Scan & Translate** — OCR from an uploaded image or a live camera capture
- **Live Conversation** — two-person, two-language voice conversation with automatic translation and spoken playback
- **Dashboards** — personal usage analytics and a full admin analytics/audit suite
- **Admin Panel** — user management, translation moderation, platform + AI usage analytics, audit logs, CSV export
- **PWA** — installable, works offline for previously visited pages, offline banner when disconnected
- **Keyboard shortcuts** — `Ctrl+Shift+X` swap, `Ctrl+Shift+C` copy, `Ctrl+Shift+D` download, `?` for help
- **QR Share** — generate a scannable QR code for any translation

---

## 📂 Project Structure

```
linguaai-pro/
├── backend/
│   ├── src/
│   │   ├── config/         # env + database config
│   │   ├── models/         # Mongoose schemas
│   │   ├── controllers/    # request handlers
│   │   ├── routes/         # Express routers
│   │   ├── services/       # business logic (translation, AI, admin)
│   │   ├── middleware/     # error handling, validation, rate limiting
│   │   ├── validations/    # express-validator schemas
│   │   ├── utils/          # ApiError, ApiResponse, logger, system user helper
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/     # ui/ and layout/
│   │   ├── pages/          # route-level pages (dashboard is the home page)
│   │   ├── context/        # Theme provider
│   │   ├── services/       # Axios client + API services
│   │   ├── lib/, types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── Dockerfile
├── .github/                # CI workflows, issue/PR templates
├── docker-compose.yml
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- MongoDB (local or [Atlas](https://www.mongodb.com/atlas))
- npm 10+

### 1. Clone & install
```bash
git clone https://github.com/<your-username>/linguaai-pro.git
cd linguaai-pro

cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment variables
Copy the example env files and fill in your values:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
See [Environment Variables](#-environment-variables) below for details.

### 3. Run in development
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```
Frontend: http://localhost:5173 · Backend: http://localhost:5000

### 4. Or run with Docker Compose
```bash
docker compose up --build
```

---

## 🔑 Environment Variables

**backend/.env**
| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `GEMINI_API_KEY` | Google Gemini API key for AI features |
| `GOOGLE_TRANSLATE_API_KEY` | Google Translate API key |
| `MICROSOFT_TRANSLATOR_KEY` / `MICROSOFT_TRANSLATOR_REGION` | Microsoft Translator credentials (alternate provider) |
| `DEFAULT_TRANSLATION_PROVIDER` | `google` \| `microsoft` \| `mock` — provider used when none is specified |

No key is required for OCR (Tesseract.js runs locally) or document text extraction (pdf-parse/mammoth run locally).

**frontend/.env**
| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL |

---

## 🧩 What's Mocked vs Real

Every feature is fully implemented and runs end-to-end. Two integrations fall back to a clearly-labeled mock when their API key isn't configured, so the whole app is demoable with zero paid keys:
- **Translation** — falls back to a mock provider if `GOOGLE_TRANSLATE_API_KEY`/`MICROSOFT_TRANSLATOR_KEY` are unset (or `DEFAULT_TRANSLATION_PROVIDER=mock`)
- **AI Tools** — falls back to a mock provider if `GEMINI_API_KEY` is unset

OCR (Tesseract.js), document text extraction (pdf-parse/mammoth), PDF/Word export (jsPDF/docx), QR codes, speech recognition/synthesis (browser Web Speech API), and the PWA/service worker are all real, with no mock mode — they don't depend on any paid API.

---

## 🛡️ Admin Panel

The admin panel requires no login — click the **Admin** link in the navbar to reach `/admin`. It covers user management (ban/unban, promote/demote, delete), translation moderation, platform + AI usage analytics, a full audit log of admin actions, and CSV exports for users and translations.

> ⚠️ Because the app has no authentication, the admin panel is publicly accessible to anyone who can reach the site. If you deploy this publicly, put it behind your own access control (e.g. a reverse-proxy login, VPN, or IP allowlist) before exposing it on the internet.

## 🧪 Testing
```bash
cd backend && npm test
```
Every endpoint is tested without needing to authenticate first, against an in-memory MongoDB instance.

---

## 🔐 Security Measures
- Helmet HTTP headers
- Rate limiting (global + AI endpoint limiter)
- Input validation via `express-validator`
- MongoDB query sanitization (`express-mongo-sanitize`)
- XSS input cleaning
- HTTP Parameter Pollution protection (`hpp`)

> This app intentionally has **no authentication layer** — every page and API endpoint is open to anyone who can reach it. See the note in [Admin Panel](#-admin-panel) above if you plan to deploy it publicly.

---

## 🗺️ Roadmap

- [x] **Phase 1** — Security middleware, project architecture, CI/CD, core UI
- [x] **Phase 2** — Translation engine (Google/Microsoft Translate + mock fallback), history, favorites, TTS/STT, real dashboard analytics
- [x] **Phase 3** — AI features via Gemini (grammar correction, sentence improvement, tone conversion, summarization, explain, paraphrasing, vocabulary, email rewrite, suggestions, learning mode)
- [x] **Phase 4** — Admin panel (user management incl. ban/promote/delete, translation moderation, platform + AI usage analytics, audit logs, CSV exports)
- [x] **Phase 5** — PWA (installable, offline app shell), document/PDF translation, image & camera OCR translation, live conversation mode, keyboard shortcuts, PDF/Word export, QR share
- [x] **Phase 6** — Authentication removed; app converted to a fully open, no-login platform

---

## 📄 License
Licensed under the [MIT License](./LICENSE).

## 🤝 Contributing
See [CONTRIBUTING.md](./CONTRIBUTING.md) and our [Code of Conduct](./CODE_OF_CONDUCT.md).
