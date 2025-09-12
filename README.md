<div align="center">
  <h1>🧠 AI Summarizer</h1>
  <p><strong>Upload transcripts → Generate AI summary → Share via email</strong></p>
  <p>
	 <a href="https://ai-summarizer-three-gold.vercel.app/" target="_blank">Live Frontend</a>
	 ·
	 <a href="#api-endpoints">API</a>
	 ·
	 <a href="#deployment">Deployment</a>
  </p>
</div>

---

## 📌 Overview
AI Summarizer is a full‑stack application that lets users upload or paste meeting / call / lecture transcripts, generate a structured summary using Groq's Llama model, optionally customize the tone or style with a prompt, and email the final summary to multiple recipients.

Frontend runs on **Next.js (App Router)**; backend is a separate **Express server**. In development you can run summarization client‑side, but in production the backend handles AI + email securely.

---

## ✨ Features
- Upload `.txt` transcript or paste raw text
- Custom summarization prompt presets (executive, action items, meeting summary)
- AI summary generation (Groq `llama-3.3-70b-versatile`)
- Editable summary textarea
- Multi‑recipient email sending (up to 5)
- Pluggable email providers: Gmail SMTP / SendGrid / Resend / Custom SMTP
- Environment‑based switch: client vs backend AI call
- Toast notifications (Sonner)
- Production‑ready backend (rate limiting, helmet, CORS)

---

## 🏗 Architecture
```
┌────────────┐        POST /api/summary/generate        ┌──────────────────┐
│  Frontend  │ ───────────────────────────────────────▶ │  Express Backend │
│  Next.js   │                                         │  (Render)        │
└─────┬──────┘ ◀─────────────────────────────────────── └────────┬─────────┘
		│            JSON: { summary }                              │
		│                                                          │ calls
		│                                                          ▼
		│                                                  Groq LLM API
		│
		│  POST /api/email/send-summary
		│──────────────────────────────────────────────────────────▶ SMTP / SendGrid / Resend
		│
		▼
	User edits & sends summary
```

---

## 🧰 Tech Stack
| Layer | Tech |
|-------|------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS v4, Sonner |
| Backend | Node.js, Express, Nodemailer, AI SDK (Groq) |
| AI Model | `llama-3.3-70b-versatile` |
| Email | Gmail SMTP / SendGrid / Resend / Custom SMTP |
| Deployment | Vercel (frontend), Render (backend) |

---

## 📂 Directory Structure (excerpt)
```
ai_summarizer/
  app/                 # Next.js app router
  components/ui/       # Reusable UI components (shadcn-style)
  backend/             # Express server
	 routes/summary.js  # AI summary route
	 routes/email.js    # Email sending route
	 server.js          # App entry
  hooks/               # Custom hooks
  public/              # Static assets
  PROJECT_OVERVIEW.txt # Extended project docs
```

---

## 🚀 Getting Started (Fork & Clone)
1. Fork this repository on GitHub
2. Clone your fork:
	```bash
	git clone https://github.com/<your-username>/AI-Summarizer.git
	cd AI-Summarizer
	```
3. Install frontend deps:
	```bash
	npm install
	```
4. Install backend deps:
	```bash
	cd backend
	npm install
	cd ..
	```
5. Create environment files (see below)
6. Run both servers:
	```bash
	# terminal 1 (frontend)
	npm run dev
	# terminal 2 (backend)
	cd backend && node server.js
	```

---

## 🔐 Environment Variables

### Frontend `.env`
```
NEXT_PUBLIC_USE_BACKEND=true
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

### Backend `backend/.env`
Choose ONE email method and keep others commented.
```
PORT=5000
NODE_ENV=development
GROQ_API_KEY=your_groq_api_key

# Gmail (recommended for quick start)
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_char_app_password
EMAIL_FROM=your_email@gmail.com

# SendGrid
# EMAIL_SERVICE=sendgrid
# SENDGRID_API_KEY=your_sendgrid_api_key
# EMAIL_FROM=your_verified_email@domain.com

# Resend
# EMAIL_SERVICE=resend
# RESEND_API_KEY=re_your_resend_api_key
# EMAIL_FROM=your_email@yourdomain.com

# Custom SMTP
# EMAIL_SERVICE=custom
# SMTP_HOST=smtp.your-provider.com
# SMTP_PORT=587
# SMTP_SECURE=false
# SMTP_USER=your_username
# SMTP_PASS=your_password
# EMAIL_FROM=your_email@domain.com
```

---

## 📧 Email Provider Setup
### Gmail (Free, easiest)
1. Enable 2FA in Google Account
2. Generate App Password: Security → App Passwords → App: Mail / Device: Other
3. Paste into `EMAIL_PASS`

### SendGrid
1. Create account → Verify sender (Single Sender or Domain)
2. Create API Key (Mail Send - Full Access)
3. Use `SENDGRID_API_KEY` + set `EMAIL_SERVICE=sendgrid`

### Resend
1. Create account → Dashboard → API Keys
2. Create key, copy to `RESEND_API_KEY`
3. (Optional) Add and verify your domain

---

## 🧪 Local Testing
Generate summary:
1. Start both servers
2. Paste transcript
3. Click "Generate Summary"

Send email:
1. Enter up to 5 recipients
2. Click "Send Summary"
3. Check backend console for send logs

Test backend health:
```bash
curl http://localhost:5000/health
```

---

## 🔄 Switching Client vs Backend AI
| Scenario | Setting |
|----------|---------|
| Development quick test (no backend) | Set `NEXT_PUBLIC_USE_BACKEND=false` and add `NEXT_PUBLIC_GROQ_API_KEY` |
| Production / secure mode | `NEXT_PUBLIC_USE_BACKEND=true` (default) |

---

## 🛠 API Endpoints
### Backend
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/summary/generate` | Generate summary from transcript |
| POST | `/api/email/send-summary` | Send summary email |
| POST | `/api/email/test` | Send test email (if implemented) |
| GET | `/health` | Health/status check |

Request body (summary):
```json
{ "transcript": "text...", "prompt": "optional instruction" }
```
Response:
```json
{ "summary": "..." }
```

---

## 🧯 Troubleshooting
| Issue | Fix |
|-------|-----|
| 404 /api/email/send-summary | Ensure backend running & `NEXT_PUBLIC_BACKEND_URL` correct |
| Model decommissioned error | Update model name in frontend & backend (`llama-3.3-70b-versatile`) |
| Email not sending (Gmail) | Check App Password + less frequent sending limits |
| ECONNREFUSED backend | Start backend or update CORS origin |
| 429 Too many requests | Rate limiter triggered (wait 15m) |

---

## 🔐 Security Notes
- Never commit real API keys or passwords
- Use backend for AI + email in production
- Consider rotating API keys periodically
- Add logging + monitoring for production

---

## 🤝 Contributing
1. Fork repo
2. Create feature branch: `git checkout -b feat/awesome`
3. Commit changes: `git commit -m "feat: add awesome"`
4. Push: `git push origin feat/awesome`
5. Open Pull Request

---

## 📄 License
MIT (add `LICENSE` file if missing)

---

## 📚 Additional Docs
See `PROJECT_OVERVIEW.txt` for extended narrative & flowchart placeholders.

---

Happy summarizing! 🧠
