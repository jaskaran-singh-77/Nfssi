# StreetSanitation & VendorPass 🍲
> **AI-Powered Accessibility Layer for Food-Business Compliance**  
> *Independent Civic UX Prototype — Simplifying statutory standards for micro food vendors, roadside thelas, and home kitchens.*

---

## 📌 Overview

India has over 10 million street food vendors, hawkers, and small eateries. For many, navigating complex regulatory portals and formal compliance paperwork presents a daunting barrier.

**StreetSanitation & VendorPass** acts as a gentle, multilingual bridge. Vendors simply speak or type naturally in their native language (*Hindi, Hinglish, or English*). The system uses structured AI extraction to convert colloquial descriptions into validated business data, guides them through baseline **FSSAI Schedule 4** food safety standards, evaluates statutory eligibility, and issues a verifiable, digital **Vendor Pass with a scannable QR code**.

---

## 🔄 End-to-End Workflow

```
[ 1. Landing Screen ]
        ↓
[ 2. Multilingual Voice / Text Intake ]
        ↓ (Spoken Hindi / Hinglish / English)
[ 3. AI Structured Extraction ]
        ↓ (gpt-4o-mini with local deterministic fallback)
[ 4. Business Review & Confirmation ]
        ↓ (Vendor confirms stall type & food categories)
[ 5. Deterministic Statutory Eligibility ]
        ↓ (Basic Registration pathway — ₹100/yr)
[ 6. Schedule 4 Hygiene Checklist ]
        ↓ (6-point self-audit food safety standard)
[ 7. Synthetic Document Verification ]
        ↓ (Premise photo preview & crop)
[ 8. Mock ₹100 Statutory Fee Payment ]
        ↓ (Simulated prototype transaction)
[ 9. Digital QR Vendor Pass ]
        ↓ (VPR-2026-XXXXX & SYN-FSSAI-XXXXX)
[ 10. Public Prototype Verification ]
          (Instant QR scan verification)
```

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS & Lucide Icons
- **Voice Intake**: Browser Web Speech API (`webkitSpeechRecognition`)
- **QR Code**: Vector QR generation via `qrcode.react`
- **Mobile First**: Optimized for viewports down to 360px

### Backend
- **Runtime**: Node.js & Express with TypeScript
- **Database**: MongoDB with Mongoose
- **Validation**: Strict schema validation via Zod
- **Authentication**: JWT (HTTP-only cookies & Bearer tokens) with bcryptjs
- **AI Engine**: OpenAI Node.js SDK (`gpt-4o-mini`) with strict JSON schema outputs
- **Fallback Engine**: Deterministic offline keyword parser for resilient demo operation

---

## 🛡️ Core Security & Civic Tech Guardrails

1. **Zero Real PII**: No Aadhaar, PAN, bank account numbers, or personal sensitive data are collected, stored, or encoded.
2. **Backend-Only OpenAI**: `OPENAI_API_KEY` is strictly confined to the backend `.env`. It is never exposed to the client or browser bundles.
3. **Deterministic Statutory Decisions**: OpenAI interprets natural language **only**. All regulatory eligibility, statutory fee computations (₹100), and compliance pathways are calculated by deterministic code rules.
4. **Sanitized QR Payload**: QR codes encode only synthetic, non-sensitive references (`type`, `passId`, `applicationId`, `status`).
5. **No Financial Gateways**: 100% simulated prototype payments without any third-party payment gateways.
6. **Civic Prototype Disclaimer**: All screens and passes prominently display:
   > *"Independent Civic UX Prototype — NOT AN OFFICIAL FSSAI REGISTRATION — NOT A GOVERNMENT-ISSUED DOCUMENT"*. No government emblems or logos are used.

---

## 📂 Project Structure

```
Nfssi/
├── backend/
│   ├── src/
│   │   ├── ai/               # OpenAI client, system prompts & schemas
│   │   ├── config/           # Environment and MongoDB configuration
│   │   ├── controllers/      # Route controllers (Auth, Intake, App, Hygiene, Payment, Pass)
│   │   ├── middleware/       # JWT auth, rate limiting, Zod validation, error handler
│   │   ├── models/           # Mongoose models (User, Application, Payment, VendorPass)
│   │   ├── routes/           # REST API endpoints
│   │   ├── rules/            # Deterministic eligibility & Schedule 4 hygiene rules
│   │   ├── services/         # Business logic layer
│   │   └── utils/            # AppError, JWT helper
│   ├── test/                 # 8 automated integration test suites
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx                  # Landing page
│   │   │   ├── intake/page.tsx           # Voice/Text intake screen
│   │   │   ├── review/page.tsx           # Business review & eligibility
│   │   │   ├── hygiene/page.tsx          # Schedule 4 checklist
│   │   │   ├── document/page.tsx         # Synthetic document preview/crop
│   │   │   ├── payment/page.tsx          # Mock ₹100 payment simulation
│   │   │   ├── vendor-pass/[id]/page.tsx # Digital QR Vendor Pass
│   │   │   └── verify-pass/[passId]/page.tsx # Public pass verification
│   │   └── lib/                          # Unified authenticated API client
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- Node.js 18+
- npm or yarn

### 1. Clone Repository
```bash
git clone https://github.com/jaskaran-singh-77/Nfssi.git
cd Nfssi
```

### 2. Backend Setup
```bash
cd backend
npm install

# Configure backend/.env
# PORT=5000
# NODE_ENV=development
# MONGODB_URI=mongodb://127.0.0.1:27017/streetsanitation
# JWT_SECRET=super_secret_jwt_key_hackathon_2026_streetsanitation
# CORS_ORIGIN=http://localhost:3000
# OPENAI_API_KEY=sk-... (optional; deterministic fallback activates automatically if omitted)

# Build & Run tests
npm run build
npm test

# Start Backend Server
npm run dev
```
*Backend runs at `http://localhost:5000`.*

### 3. Frontend Setup
```bash
cd ../frontend
npm install

# Start Frontend Dev Server
npm run dev
```
*Frontend runs at `http://localhost:3000`.*

---

## 📡 API Endpoints

| Method | Route | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Service health check |
| `POST` | `/api/v1/auth/register` | Public | Vendor registration / demo account creation |
| `POST` | `/api/v1/auth/login` | Public | Vendor login |
| `POST` | `/api/v1/intake/analyze` | Authenticated | Natural language voice/text analysis |
| `GET` | `/api/v1/applications/:id` | Authenticated | Fetch application state |
| `PATCH` | `/api/v1/applications/:id` | Authenticated | Confirm/edit business review |
| `POST` | `/api/v1/applications/:id/check-eligibility` | Authenticated | Deterministic eligibility check |
| `GET` | `/api/v1/applications/:id/hygiene` | Authenticated | Get Schedule 4 hygiene checklist |
| `PATCH` | `/api/v1/applications/:id/hygiene` | Authenticated | Submit hygiene self-audit |
| `POST` | `/api/v1/applications/:id/document` | Authenticated | Attach synthetic premise document |
| `POST` | `/api/v1/applications/:id/payment/simulate` | Authenticated | Simulate ₹100 fee payment |
| `POST` | `/api/v1/applications/:id/pass` | Authenticated | Generate synthetic QR Vendor Pass |
| `GET` | `/api/v1/vendor-pass/:passId` | Public | Public prototype pass verification |

---

## 🧪 Automated Testing

The backend includes 8 comprehensive test suites covering all lifecycle stages:
```bash
cd backend
npm test
```
- `verify.ts`: Foundation, JWT, models, error handling
- `auth-flow.test.ts`: Password hashing, token claims
- `intake.test.ts`: AI structured extraction & Zod rejection gates
- `phase3.test.ts`: Business review & deterministic eligibility
- `phase4.test.ts`: Schedule 4 hygiene & synthetic document upload
- `phase5.test.ts`: Mock payment & non-PII QR code generation
- `e2e.test.ts`: 10-step end-to-end master lifecycle
- `openai-verification.test.ts`: OpenAI client isolation & fallback validation

---

## 📄 License
This project is developed for hackathon and civic tech demonstration purposes.