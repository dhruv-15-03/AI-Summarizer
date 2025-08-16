# AI Summarizer Backend

A Node.js backend API for the AI Summarizer application.

## Features

- 🤖 AI-powered text summarization using Groq
- 📧 Multi-provider email service support
- 🔒 Security features (rate limiting, CORS, helmet)
- ⚡ Production-ready with proper error handling

## Installation

```bash
cd backend
npm install
```

## Environment Configuration

Copy the `.env` file and configure your credentials:

### Required Variables

```env
GROQ_API_KEY=your_groq_api_key_here
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### Email Configuration (choose one)

#### Option 1: Gmail (Recommended)
```env
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

#### Option 2: SendGrid
```env
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=your_sendgrid_api_key
```

#### Option 3: Resend
```env
EMAIL_SERVICE=resend
RESEND_API_KEY=your_resend_api_key
```

#### Option 4: Custom SMTP
```env
EMAIL_SERVICE=custom
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_username
SMTP_PASS=your_password
```

## Usage

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

## API Endpoints

### Generate Summary
```
POST /api/summary/generate
Content-Type: application/json

{
  "transcript": "Your text to summarize...",
  "prompt": "Optional custom prompt"
}
```

### Send Email
```
POST /api/email/send-summary
Content-Type: application/json

{
  "summary": "Generated summary text...",
  "recipients": ["email1@example.com", "email2@example.com"],
  "subject": "Optional custom subject"
}
```

### Test Email Configuration
```
POST /api/email/test
```

### Health Check
```
GET /health
```

## Security Features

- Rate limiting (100 requests per 15 minutes per IP)
- CORS protection
- Helmet security headers
- Input validation and sanitization
- Error handling without exposing sensitive information

## Deployment

The backend is ready for deployment on platforms like:
- Railway
- Render
- Vercel
- DigitalOcean
- AWS
- Google Cloud

Make sure to set environment variables in your deployment platform.
