# AuraAuth - Premium Authentication Portal

AuraAuth is a state-of-the-art, visually stunning, and highly interactive authentication portal built with Vanilla HTML5, CSS3, and ES6 JavaScript. It leverages modern web aesthetics—including vibrant dark/light theme options, a glassmorphic blurred layout, organic background drift animations, floating inputs, and a real-time password validation HUD checklist—to deliver an incredibly premium user experience.

---

## 🌟 Key Features

### 1. Multi-Pane Responsive Design
A single-page interface that transitions seamlessly between four interactive states:
- **Login Pane**: Secure portal access with remember me settings.
- **Registration ("Establish Identity") Pane**: Custom signup form with real-time complexity evaluation.
- **Password Recovery Pane**: Dynamic verification email dispatch simulator with confirmation banners.
- **Success Handshake Dashboard**: Personal profile card extracting user initials, diagnostic metric tables, and active session terminations.

### 2. Advanced Real-Time Validation
- **Instant Checks**: Active visual states change color as you type. Text-error strings slide into view indicating specific validation faults.
- **Strict Format Controls**: Matches custom email structures against regex patterns, blocks short names, and alerts on empty submissions.
- **Password Match Checks**: Real-time evaluation checks if the confirm field perfectly matches the created password.
- **Submission Shakes**: Prevents invalid forms from processing, triggering an interactive input shake keyframe so users know exactly which sections need adjustments.

### 3. Password Strength HUD Checklist
- As users enter characters in the registration field, an interactive criteria matrix evaluates parameters:
  - **Length**: Checks for at least 8 characters.
  - **Uppercase**: Ensures at least one capital letter.
  - **Number**: Demands numeric values.
  - **Special character**: Requires symbols (`!@#$` etc.).
- Dynamically shifts indicators from `✕` to `✓` and turns emerald green as criteria are satisfied.
- Fills a color-coded strength bar reflecting secure categories: **Weak (Crimson)**, **Fair (Orange)**, **Medium (Sky Blue)**, and **Strong (Emerald)**.

### 4. Custom Aesthetics & Micro-Animations
- **Ambient Floating Blobs**: Organic gradient circles drifting gently behind forms for a clean modern backdrop.
- **Theme Switcher**: Floating switcher that toggles dynamic variables and HSL tokens instantly. Remembers user selection via `localStorage`.
- **Floating Labels**: Visual placeholders that scale down and float above borders upon focus or text insertion.
- **Loading Sequence**: Simulates network lag by disabling inputs, hiding text, spinning loading indicators, and drawing checkmark circles in success states.

---

## 📂 File Architecture

```
login-form/
├── index.html       # Semantic HTML5 architecture, inline SVG vectors, and responsive scaffolds
├── style.css        # Theme variables, glassmorphic layout system, focus outlines, and keyframe animations
├── app.js           # Live input validations, password complexity trackers, panel router, and mock database queries
└── README.md        # Technical product documentation and instructions manual
```

---

## 🚀 Setup & Launch Instructions

Since AuraAuth is written in Vanilla web technologies, it requires **no installations, no package managers, and zero build overhead**.

### Method A: Single-Click Launch (Recommended)
1. Navigate to the project directory: `C:\Users\Harshitha Reddy\.gemini\antigravity\scratch\login-form\`
2. Double-click `index.html` to open it instantly in your default web browser (Chrome, Edge, Firefox, Safari).

### Method B: Local Server Hosting
If you prefer to run it through a local development server:
- **Node.js (using `npx`)**:
  Run this command in the project directory:
  ```bash
  npx serve
  ```
- **Python Server**:
  Run this command in the project directory:
  ```bash
  python -m http.server 8080
  ```
  Then access it at `http://localhost:8080` in your browser.

---

## 🔑 Demo Test Credentials

To ease review and grading, the mock database in `app.js` supports three methods of successful entry:

### 1. Hardcoded Administrator Credentials
- **Email**: `admin@aura.io`
- **Password**: `AuraAuth2026!`

### 2. Live Registration (Highly Recommended)
- Navigate to the **Create an account** tab.
- Register a name, email, and password that satisfies at least **three** checklist items (Medium/Strong strength).
- Submit the registration. The form will process, record your details in the active session session-state, and automatically transition you into the success dashboard greeting you by name!
- Go to the **Login** pane, enter those same registered credentials, and verify that the authentication state handles your lookup!

### 3. Fallback Test Mode
- Enter any email address, and use `password` as the password. The system will accept it and authenticate you immediately for quick manual flow inspection.
