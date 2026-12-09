# ProFolio — Smart Resume Builder

A lightweight, zero-dependency, client-side **Smart Resume Builder** built with semantic HTML5, modern CSS3, and vanilla JavaScript. Designed for instant deployment on **GitHub Pages** and **Vercel** with zero build steps required.

## Key Features

- **3 Switchable Professional Templates**:
  - **Modern Executive**: Clean sans-serif layout with crisp accent underlines.
  - **Classic Academic**: Traditional serif typography ideal for research, teaching, and formal roles.
  - **Minimalist Tech**: Developer-oriented layout with monospace accents and left border bar.
- **Custom Brand Accent Picker**: Live color customization across headers, section dividers, and UI highlights.
- **Real-Time Smart Resume Score**: Evaluates completeness, summary length, skill count, and quantified impact metrics (`%`, numbers) with actionable tips.
- **ATS Job Description Keyword Matcher**: Paste any target job description to highlight matched (`✓`) and missing (`+`) keywords from your resume.
- **One-Click Auto-Summary Generator & Power Verb Bank**: Quickly draft tailored summaries and copy strong action verbs.
- **Auto-Save & JSON Portability**: Automatically persists progress in `localStorage`, plus 1-click JSON export/import backups.
- **Print-Ready A4 PDF Export**: Dedicated `@media print` stylesheet strips all editor UI so your browser's **Save as PDF** produces a clean, crisp A4 document.

## Project Structure

```text
smart-resume-builder/
├── index.html   # Main application layout & editor tabs
├── style.css    # Responsive UI, 3 resume templates & A4 @media print rules
├── app.js       # State management, live preview renderer, ATS matcher & JSON I/O
└── README.md    # Documentation & deployment instructions
```

## Local Development

No Node.js, npm, or bundler is required:

1. Clone or unzip this repository.
2. Open `index.html` directly in any modern browser (or use VS Code Live Server).

## Deploying to GitHub & Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: ProFolio Smart Resume Builder"
git branch -M main
git remote add origin https://github.com/<your-username>/smart-resume-builder.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Log in to [Vercel](https://vercel.com) and click **Add New → Project**.
2. Import your `smart-resume-builder` GitHub repository.
3. Keep the default settings (**Framework Preset**: `Other`, **Build Command**: empty, **Output Directory**: `./`).
4. Click **Deploy** — your live site will be ready in seconds.
