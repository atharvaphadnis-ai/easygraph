# 📊 EasyGraph — Data · Visualized · Simplified

> **EasyGraph** is a lightweight, production-quality web app that turns raw data into beautiful, animated charts in seconds. Upload a `.csv` or `.xlsx` file — or just type your numbers — pick a chart type, and download the result as a PNG. No frameworks, no build step, no sign-up. 🚀

---

## 📸 Screenshots

| Light mode | Dark mode |
| --- | --- |
| _(placeholder — `assets/screenshots/light.png`)_ | _(placeholder — `assets/screenshots/dark.png`)_ |

| Data preview table | Exported PNG |
| --- | --- |
| _(placeholder — `assets/screenshots/table.png`)_ | _(placeholder — `assets/screenshots/export.png`)_ |

---

## ✨ Features

- 📂 **File upload** — `.csv`, `.xlsx` and `.xls`, with drag & drop support
- ⌨️ **Manual entry** — type `Label,Value` lines directly
- 🧠 **Smart parsing** — auto-detects header rows, skips non-numeric rows, handles quoted CSV fields, `,` `;` and tab separators
- 📊 **Three chart types** — Bar, Line and Pie, switchable **without re-uploading** your data
- 🎞 **Animated & responsive** charts powered by Chart.js
- 📋 **Data preview table** with row count and sticky headers
- ⏳ **Loading indicator** while files are read and parsed
- 🌗 **Dark / Light theme** with smooth transitions, saved in `localStorage`
- 📥 **Download as PNG** with a solid (non-transparent) background
- 🧾 **Sample data** button so you can try it instantly
- ♿ **Accessible** — keyboard-operable dropzone, ARIA live status messages, reduced-motion support
- 📱 **Fully responsive** from 320 px phones to wide desktops

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| Markup | HTML5 (semantic) |
| Styling | Modern CSS — custom properties, grid, `color-mix()`, backdrop blur |
| Logic | Vanilla JavaScript (ES5-safe, IIFE modules — **no frameworks**) |
| Charts | [Chart.js 4](https://www.chartjs.org/) (bundled locally in `/libs`) |
| Excel parsing | [SheetJS / xlsx](https://sheetjs.com/) (bundled locally in `/libs`) |
| Dev server | [live-server](https://www.npmjs.com/package/live-server) via npm |

---

## 📂 Folder Structure

```text
easygraph/
│── index.html            # App shell: cards, dropzone, chart canvas, preview table
│── package.json          # npm scripts + live-server dependency
│── README.md             # This file
│
├── src/
│   ├── style.css         # Design system (CSS variables), layout, components, themes
│   ├── script.js         # UI wiring: uploads, events, chart lifecycle, export, theme
│   └── utils.js          # Pure helpers: CSV/XLSX parsing, validation, palette, storage
│
├── assets/
│   ├── logo.png          # EasyGraph brand logo (also used as favicon)
│   └── icons/
│       ├── upload.svg    # Upload / dropzone icon
│       ├── download.svg  # Export PNG icon
│       └── theme.svg     # Theme toggle icon
│
├── libs/
│   ├── chart.min.js         # Chart.js UMD build (local, works offline)
│   └── xlsx.full.min.js     # SheetJS build for .xlsx parsing
│
└── components/
    ├── header.js         # Renders the sticky header + theme toggle
    └── footer.js         # Renders the footer credit line
```

**Why this split?** `utils.js` holds pure, testable functions with no DOM access. `script.js` owns all DOM interaction. `components/` renders the shared chrome so the markup stays in one place.

---

## ⚙️ Installation Guide

```bash
# 1. Get the code
cd easygraph

# 2. Install the dev server
npm install

# 3. Run it
npm run dev
```

`live-server` opens `http://127.0.0.1:8080` automatically and reloads on every save. 🔁

> 💡 No Node? The app is 100% static — you can also just open `index.html` in a browser.

---

## 📊 How to Use

1. **Add data** — drag a `.csv`/`.xlsx` onto the dropzone, click to browse, or type into the textarea.
2. **Pick a chart type** — Bar 📊, Line 📈 or Pie 🥧 from the dropdown.
3. **Click “Generate graph”** (file uploads render instantly).
4. **Review the preview table** below to confirm the parsed rows.
5. **Switch chart types** anytime — the chart re-renders from the same data.
6. **Click “Download PNG”** to save the chart.
7. **Toggle the theme** 🌗 in the header — your choice is remembered.

---

## Overview 
<img width="1366" height="768" alt="image" src="https://github.com/user-attachments/assets/8db4c33a-89a7-4cef-9a68-f33077f15abf" />


## 🎯 Example Input Format

```csv
Label,Value
A,10
B,20
C,35
```

Rules:
- **Column 1 → labels** (text)
- **Column 2 → values** (numbers)
- A header row is detected and skipped automatically
- `1,234`, `45%` and `$99` are cleaned into numbers
- Extra columns are ignored; blank lines are skipped

---

## 🌗 Theme Explanation

The theme is a single `data-theme` attribute on `<html>`. Every color in `style.css` is a CSS custom property, so switching the attribute repaints the whole app — including chart axes, grid lines and legends — with a smooth transition. Your preference is persisted to `localStorage` under `easygraph:theme`; on first visit the app follows your OS `prefers-color-scheme`.

---

## 📥 Export Feature Explanation

“Download PNG” copies the live Chart.js canvas onto an offscreen canvas that is first filled with the current surface color — this avoids the transparent background you'd get from a raw `canvas.toDataURL()`. The image is then handed to a temporary `<a download>` element named `easygraph-<type>-<timestamp>.png`.

---

## 🧪 Error Handling Notes

| Situation | What happens |
| --- | --- |
| Unsupported file type | ❌ “Unsupported file type. Please upload a .csv or .xlsx file.” |
| File larger than 5 MB | ❌ Blocked with a clear size message |
| Empty input | ❌ “Please type some data first.” |
| No numeric column | ❌ Explains the expected `Label,Value` shape |
| Some rows non-numeric | ⚠️ Chart renders; message reports how many rows were skipped |
| Unreadable file / parse crash | ❌ Friendly message, app stays usable |
| Empty workbook sheet | ❌ “The workbook has no sheets.” |

All messages appear in an `aria-live` region so screen readers announce them.

---

## 🤝 Contribution

1. Fork the repo 🍴
2. Create a branch: `git checkout -b feature/amazing-thing`
3. Keep the no-framework constraint and comment non-obvious logic
4. Commit: `git commit -m "feat: add amazing thing"`
5. Push and open a Pull Request 🎉

Ideas welcome: more chart types (doughnut, radar), multi-series support, JSON input, SVG export.

---

## 📜 License

Released under the **MIT License** — free to use, modify and distribute.

---

## 👨‍💻 Author

**Made by Atharva Phadnis** 💙

_EasyGraph — Data · Visualized · Simplified._
