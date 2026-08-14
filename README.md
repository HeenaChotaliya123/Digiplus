# DigiPlus — AI-Powered Service Desk

> **DJSCE Placements Technical Assessment** · Duration: 3.5 Hours

A minimal but feature-complete AI-powered IT support service desk built with **HTML, CSS, and Vanilla JavaScript** — no frameworks, no backend. Deployable as a static site on GitHub Pages.

---

## ✨ Features

| Feature | Details |
|---|---|
| **Ticket Management** | Create, view, filter, and update support tickets with full CRUD |
| **AI Analysis** | Google Gemini API analyses tickets — sentiment, root cause, resolution steps, prevention tip |
| **Knowledge Base** | 20 built-in IT support articles surfaced automatically by keyword matching |
| **Resolution Recording** | Update ticket status and record resolution notes |
| **Persistence** | All data saved in browser localStorage — no backend needed |
| **Validation** | Full form validation with clear inline error messages |
| **Responsive** | Works on desktop and mobile |

---

## 🛠️ Tech Stack

- **HTML5** — Semantic structure, ARIA accessibility
- **Vanilla CSS** — Dark mode, glassmorphism, animations
- **Vanilla JavaScript** — SPA routing, CRUD, AI integration
- **Google Gemini 1.5 Flash** — AI analysis (free tier)
- **localStorage** — Client-side persistence

---

## 🚀 Local Setup

No installation needed — just open in a browser.

```bash
# Option 1: Open directly
# Double-click index.html in File Explorer

# Option 2: Use VS Code Live Server extension (recommended)
# Right-click index.html → "Open with Live Server"

# Option 3: Python simple server
python -m http.server 8000
# Then open http://localhost:8000
```

---

## 🤖 AI Configuration

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey) and create a **free API key**
2. Open the app and click the **⚙️ Settings** button in the top-right
3. Paste your key and click **Save Key**

> **Without a key:** The app uses a built-in **rule-based fallback** that still provides useful analysis using the knowledge base. All features work.

---

## 📦 GitHub Pages Deployment

### Step 1: Initialize Git Repository

```bash
cd path/to/digiplus
git init
git add .
git commit -m "Initial commit: AI-Powered Service Desk"
```

### Step 2: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Name it `digiplus` (or any name)
3. Keep it **Public**
4. **Do NOT** initialize with README (you already have one)
5. Click **Create repository**

### Step 3: Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/digiplus.git
git branch -M main
git push -u origin main
```

### Step 4: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** → **Pages** (left sidebar)
3. Under **Source**, select **Deploy from a branch**
4. Choose branch: **main**, folder: **/ (root)**
5. Click **Save**

### Step 5: Access Your Live Site

After ~1 minute, your site will be live at:
```
https://YOUR_USERNAME.github.io/digiplus/
```

---

## 📁 Project Structure

```
digiplus/
├── index.html      # Main HTML — app shell + modal + toast
├── style.css       # Dark mode design system
├── app.js          # Core logic — routing, CRUD, forms
├── ai.js           # Gemini API integration + fallback
├── kb.js           # 20-article IT knowledge base
└── README.md       # This file
```

---

## 🧠 AI Approach

The AI component uses **Google Gemini 1.5 Flash** with a structured prompt that:
1. Sends ticket title, category, priority, and description
2. Provides matched KB articles as context
3. Requests a structured JSON response with: summary, root cause, suggested priority, sentiment, resolution steps, and prevention tip

**Fallback behavior** (no API key): Uses keyword matching against the knowledge base + heuristic rules to generate analysis. Confidence score reflects whether KB matches were found.

---

## ⚠️ Known Limitations

- **No backend** — data is localStorage only (clears on browser data wipe)
- **No user authentication** — anyone on the same browser can see all tickets
- **No real-time collaboration** — single-user only
- **Gemini free tier limits** — 15 requests/minute, 1M tokens/day
- **No file attachments** — description text only

---

## 📊 Assessment Coverage

| Area | Addressed By |
|---|---|
| **Functionality** | Ticket lifecycle (Open → In Progress → Resolved), KB matching, AI analysis |
| **AI** | Gemini 1.5 Flash with structured prompts + rule-based fallback |
| **Engineering** | Clean modular JS files, error handling, validation |
| **Data** | localStorage persistence, structured ticket schema |
| **UX** | Dark mode, responsive, toast feedback, loading states, accessibility |
| **Problem Solving** | KB-driven suggestions, sentiment detection, priority adjustment |

---

*Built for DigiPlus Technical Assessment · 2026*
