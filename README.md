# IKEA‑Style Tasks & Planner (Static Web App)

> Minimal, fast, and clean task manager + weekly planner with an IKEA‑inspired look.
> Uses only HTML/CSS/JS and saves data in `localStorage` (no backend needed).

## ✨ Features

- **Task manager** with all requested fields:
  - Name, estimated **duration**, **difficulty** (1–5), **indoor/outdoor**, **needs help**, **materials needed** (+ list)
- **Progress tracking**: completed count and percentage
- **Weekly planner**:
  - Drag tasks from **Backlog** into **day columns**
  - **Confirm day** to lock it (and unlock anytime)
  - Per‑day **total duration**
- **Fast search & filters**
- **IKEA‑inspired UI**: blue/yellow palette, **Noto Sans** font, bold buttons, accessible contrasts
- 100% **client‑side**. Works offline. Deployable on **GitHub Pages**.

> Typography note: IKEA uses a proprietary variant (“IKEA Noto”). This project uses open‑source **Noto Sans** via Google Fonts as a visually similar alternative.

## 🗂 Structure

```
.
├── index.html          # Landing + quick stats
├── tasks.html          # Task manager
├── planning.html       # Weekly planner (drag & drop)
├── styles.css          # Shared styling (IKEA-inspired)
├── js/
│   ├── app.js          # Storage, utils, shared helpers
│   ├── tasks.js        # Tasks page logic
│   └── planning.js     # Planner page logic
└── assets/
```

## 🚀 Run locally

Just open `index.html` in your browser. Data persists in your browser’s **localStorage**.

If your browser blocks `dialog` on file://, run a tiny server:

```bash
# python 3
python -m http.server 5173
# then open http://localhost:5173
```

## 🌐 Deploy to GitHub Pages

1. Create a new repo and add these files.
2. Commit & push to your repo.
3. In **Settings → Pages**, set:
   - **Build and deployment**: *Deploy from a branch*
   - **Branch**: `main` (root)
4. Your site will be live at `https://<your-user>.github.io/<repo-name>/`

## 💾 Data format (for reference)

- `localStorage["ikeaTasks_v1"]`: array of task objects
- `localStorage["ikeaTaskAssign_v1"]`: map `{ taskId: "YYYY-MM-DD" }`
- `localStorage["ikeaConfirmDays_v1"]`: array of locked day strings

Task object example:

```json
{
  "id": "abc123",
  "name": "Schuur verven",
  "duration": 120,
  "difficulty": 3,
  "location": "indoor",
  "needsHelp": false,
  "materialsNeeded": true,
  "materialsList": "verfbakje, kwast, tape",
  "completed": false
}
```

## ♿ Accessibility

- High contrast buttons (yellow/blue)
- Clear focus outlines and large hit targets
- Keyboard‑friendly dialogs and controls

## ⚠️ Disclaimer

This project is **inspired** by IKEA’s visual language but has **no affiliation** with IKEA. Brand names and trademarks are the property of their respective owners.
