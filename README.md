# SkillBridge – Launch Your Career with Your Dream Company

SkillBridge is a web-based career preparation and skill-development platform designed to help students and aspiring software engineers align their technical skills with company-specific expectations through structured skill mapping, readiness assessments, mock interviews, and personalized learning roadmaps.

---

## Problem Statement

Many talented students struggle to secure jobs or internships not because they lack potential, but because their preparation is unfocused and does not match the exact skills expected by specific companies. Without clear visibility into skill gaps, students spend time studying generic topics instead of building what their target role actually requires.

## Objectives

- Bridge the gap between academic knowledge and industry expectations.
- Help students compare their technical skills against target company profiles.
- Surface clear skill-gap breakdowns (matched skills vs. missing skills).
- Provide structured, step-by-step learning roadmaps with milestone tracking.
- Offer company-oriented technical assessments and mock interview scenarios.
- Organize career preparation progress, scores, certificates, and achievements in one dashboard.

## Features

1. **Landing Page & Local Account Sign-In**
   - Clean product overview highlighting all core SkillBridge modules.
   - Local login/register flow with input validation, password visibility toggle, and client-side SHA-256 hashing.
2. **Student Profile**
   - Save optional student details (Full Name, Education / Degree, Graduation Year, Career Interest).
   - Add, remove, and toggle technical skills via text input or popular skill suggestions.
   - Select one or more target companies.
3. **Company-Based Skill Mapping**
   - Preserves the three sample company profiles from the original SkillBridge source (`ABC Company`, `XYZ Company`, `MP Company`).
   - Calculates compatibility percentage, match tier (`Excellent Match`, `Good Match`, `Partial Match`, `Needs Foundation`), matched skills, and missing skills.
4. **Assessments**
   - Timed 3-question company-specific technical quizzes with answer validation.
   - Detailed results showing accuracy %, elapsed time, pass/fail status, question review, and improvement areas.
   - Downloadable PNG Certificate of Assessment Readiness generated client-side on pass.
5. **Interview Preparation**
   - 3-scenario company-oriented mock interview unlocked after passing the company assessment.
   - Constructive response review with engineering guidance and retake support.
6. **Personalized Learning Roadmap**
   - 5-phase preparation timeline per company with duration badges and skill tags highlighting your exact gaps.
   - Interactive milestone completion checkboxes with persistent progress bars.
7. **Dashboard & Gamification**
   - Mini progress stats (skills, target companies, passed assessments, completed phases).
   - Quick links to roadmaps, test scores, local leaderboard, downloadable certificates, and an achievements modal.
   - Non-overlapping top-right toast notifications and accessible confirmation modals.
8. **SPA Client-Side Routing**
   - Supports clean URLs (`/`, `/profile`, `/compatibility`, `/companies`, `/assessment`, `/results`, `/interview`, `/selected`, `/roadmap`) with Vercel rewrite fallback so direct access and page refreshes never return a 404.

> **Important Note on Backend & Data Scope:** This version runs purely in the browser using `localStorage` and sample company data preserved from the original `SBcode.txt`. Real multi-user authentication, server-side database storage, recruiter connections, and AI features are **not** included in this static prototype and require a backend service and external APIs.

## Technology Stack

- **HTML5** — Semantic structure, accessible forms, dialogs, and canvas certificate generation
- **CSS3** — Responsive dark glassmorphic design system using CSS custom properties, Flexbox, and Grid
- **JavaScript (ES6+)** — Modular client-side routing, state management, `localStorage` persistence, and DOM rendering
- **Icons** — Font Awesome 6.4.0 (CDN)
- **Hosting / Deployment** — Vercel Static Site with SPA rewrites (`vercel.json`)

## Project Structure

```text
SkillBridge---Launch-Your-Career-with-Your-Dream-Company-/
├── index.html                  # Application entry point & semantic layout
├── css/
│   └── styles.css              # Design system, responsive layout, modals & animations
├── js/
│   ├── data.js                 # Preserved company profiles, questions, roadmaps & skills
│   └── app.js                  # Routing, auth, skill matching, tests, roadmaps & dashboard
├── assets/
│   └── favicon.svg             # SkillBridge vector favicon
├── docs/                       # Original project reference files (archived from nested folder)
│   ├── SBcode.original.txt
│   ├── descriptionofskillbridge.txt
│   └── SkillBridgeimage.pdf
├── package.json                # Syntax verification & local dev server scripts
├── vercel.json                 # Vercel static config, SPA rewrite & security headers
├── .vercelignore               # Excludes docs and metadata from production upload
├── .gitignore                  # Ignores OS, editor, log, env, and temp files
└── README.md                   # Project documentation
```

## Installation & Local Execution

No build step or runtime dependencies are required to run SkillBridge.

### Prerequisites
- A modern web browser (Chrome, Edge, Firefox, Safari)
- Optional: **Node.js 18+** (for `npm run build` syntax checks or `npx serve`) or **Python 3**

### Run Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/minhajparveen-2008/SkillBridge---Launch-Your-Career-with-Your-Dream-Company-.git
   cd SkillBridge---Launch-Your-Career-with-Your-Dream-Company-
   ```

2. Run syntax checks (optional):
   ```bash
   npm test
   ```

3. Start a local HTTP server (recommended so clean SPA URLs like `/profile` and `/roadmap` work properly):
   - **Using Node.js:**
     ```bash
     npm run dev
     ```
     Then open `http://localhost:3000`.
   - **Using Python:**
     ```bash
     python -m http.server 3000
     ```
     Then open `http://localhost:3000`.

## Deployment Instructions (Vercel)

This repository is pre-configured with `vercel.json` for automatic deployment from GitHub.

### Vercel Project Settings (`skillbridge-career`)

Verify these exact values in **Vercel Dashboard → Project Settings → General**:

| Setting | Value |
| :--- | :--- |
| **Framework Preset** | `Other` (Static) |
| **Root Directory** | `.` *(leave empty / root)* |
| **Build Command** | `npm run build` *(or leave empty)* |
| **Output Directory** | `.` *(current directory)* |
| **Install Command** | *(leave default / empty — no runtime dependencies)* |

### Environment Variables

No environment variables are currently required because SkillBridge runs entirely client-side with `localStorage` and sample data.

### Deploy

Push the repaired files to the `main` branch on GitHub:

```bash
git add -A
git commit -m "Fix SkillBridge structure, complete truncated app, and configure Vercel deployment"
git push origin main
```

Vercel will automatically rebuild and deploy `skillbridge-career`.

## Future Enhancements

- Backend authentication and persistent database (e.g., PostgreSQL / Supabase / Node.js API) for real multi-user accounts and shared leaderboards.
- Expanded, verified company skill catalogs and role-specific tracks.
- AI-powered resume evaluation and skill extraction (requires external API credentials and backend proxy).
- Real-time mock interview simulation with voice/video analysis and communication feedback.
- Direct recruiter integration and verified assessment certificates.

## License

MIT License
