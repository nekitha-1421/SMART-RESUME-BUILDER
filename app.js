const STORAGE_KEY = 'profolio_resume_data_v1';

const defaultState = {
  template: 'modern',
  accent: '#1e40af',
  basics: {
    fullName: '',
    headline: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
    summary: ''
  },
  experience: [],
  projects: [],
  education: [],
  skills: '',
  achievements: '',
  languages: ''
};

const sampleState = {
  template: 'modern',
  accent: '#1e40af',
  basics: {
    fullName: 'Aarav Menon',
    headline: 'Software Engineer | Full-Stack Web & Cloud Systems',
    email: 'aarav.menon@example.com',
    phone: '+91 98401 23456',
    location: 'Chennai, India',
    website: 'https://aaravmenon.dev',
    linkedin: 'linkedin.com/in/aaravmenon',
    github: 'github.com/aaravmenon',
    summary: 'Results-driven Software Engineer with hands-on experience designing scalable full-stack web applications, RESTful APIs, and interactive 3D interfaces. Proven track record of shipping hackathon-winning prototypes and reducing API response times by up to 40%.'
  },
  experience: [
    {
      id: 'exp-1',
      role: 'Software Engineering Intern',
      company: 'CloudPulse Technologies',
      duration: 'May 2026 – Jul 2026',
      location: 'Bengaluru, India',
      bullets:
        'Engineered modular React and Node.js dashboard components serving 15,000+ monthly active users.\nOptimized PostgreSQL indexing and query caching, cutting average API latency by 38%.\nAutomated CI/CD deployment pipelines on Vercel and GitHub Actions, reducing release time from 25 mins to 4 mins.'
    }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'CivicConnect — 3D Civic Issue Reporting Platform',
      tech: 'React, Three.js, Flask, PostgreSQL/PostGIS',
      link: 'github.com/aaravmenon/civicconnect',
      bullets:
        'Built an interactive 3D city map interface allowing citizens to report and track municipal infrastructure issues in real time.\nImplemented geospatial clustering with PostGIS, improving ward-level issue triage accuracy by 45%.'
    },
    {
      id: 'proj-2',
      name: 'Feast Forward — Zero-Waste Redistribution Network',
      tech: 'JavaScript, Node.js, Chart.js, REST API',
      link: 'feastforward.vercel.app',
      bullets:
        'Designed role-based matching between hotels and local NGOs to redistribute surplus food before spoilage.\nIntegrated real-time carbon-offset analytics tracking 1,200+ meals saved during pilot testing.'
    }
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.Tech in Information Technology',
      institution: 'Meenakshi Sundararajan Engineering College, Chennai',
      duration: '2024 – 2028',
      score: 'CGPA: 8.9 / 10'
    }
  ],
  skills: 'JavaScript (ES6+), TypeScript, React, Next.js, Python, Flask, Node.js, PostgreSQL, HTML5, CSS3, Git, Vercel',
  achievements:
    '1st Place Winner — Hackintym National Hackathon (Team Lead)\nFinalist — Smart India Hackathon Internal Selection\nNPTEL Elite Certification in Introduction to Machine Learning',
  languages: 'English (Fluent), Hindi (Fluent), Tamil (Native)'
};

let state = loadState();
let currentZoom = 1;

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...defaultState, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.warn('Could not load saved resume state:', e);
  }
  return structuredClone(sampleState);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const status = document.getElementById('autosave-status');
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    status.textContent = `Saved locally at ${now}`;
  } catch (e) {
    console.warn('Local storage unavailable:', e);
  }
}

function escapeHTML(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* =========================================================
   SYNC FORM INPUTS <-> STATE
   ========================================================= */
function populateFormFromState() {
  document.getElementById('template-select').value = state.template;
  document.getElementById('accent-color').value = state.accent;
  document.documentElement.style.setProperty('--accent', state.accent);

  const basicFields = ['fullName', 'headline', 'email', 'phone', 'location', 'website', 'linkedin', 'github', 'summary'];
  basicFields.forEach((field) => {
    document.getElementById(field).value = state.basics[field] || '';
  });

  document.getElementById('skillsInput').value = state.skills || '';
  document.getElementById('achievementsInput').value = state.achievements || '';
  document.getElementById('languagesInput').value = state.languages || '';

  renderExperienceEditor();
  renderProjectsEditor();
  renderEducationEditor();
}

function bindStaticInputs() {
  const basicFields = ['fullName', 'headline', 'email', 'phone', 'location', 'website', 'linkedin', 'github', 'summary'];
  basicFields.forEach((field) => {
    document.getElementById(field).addEventListener('input', (e) => {
      state.basics[field] = e.target.value;
      updateAll();
    });
  });

  document.getElementById('skillsInput').addEventListener('input', (e) => {
    state.skills = e.target.value;
    updateAll();
  });

  document.getElementById('achievementsInput').addEventListener('input', (e) => {
    state.achievements = e.target.value;
    updateAll();
  });

  document.getElementById('languagesInput').addEventListener('input', (e) => {
    state.languages = e.target.value;
    updateAll();
  });

  document.getElementById('template-select').addEventListener('change', (e) => {
    state.template = e.target.value;
    updateAll();
  });

  document.getElementById('accent-color').addEventListener('input', (e) => {
    state.accent = e.target.value;
    document.documentElement.style.setProperty('--accent', state.accent);
    updateAll();
  });
}

/* =========================================================
   DYNAMIC LIST EDITORS (EXPERIENCE, PROJECTS, EDUCATION)
   ========================================================= */
function renderExperienceEditor() {
  const container = document.getElementById('experience-list');
  container.innerHTML = '';

  state.experience.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-card-header">
        <span class="item-card-title">Role #${index + 1}</span>
        <button type="button" class="remove-item-btn" data-id="${item.id}">Remove</button>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label>Job Title</label>
          <input type="text" data-key="role" value="${escapeHTML(item.role)}" placeholder="Frontend Developer" />
        </div>
        <div class="form-group">
          <label>Company / Organization</label>
          <input type="text" data-key="company" value="${escapeHTML(item.company)}" placeholder="Acme Corp" />
        </div>
        <div class="form-group">
          <label>Duration</label>
          <input type="text" data-key="duration" value="${escapeHTML(item.duration)}" placeholder="Jun 2025 – Present" />
        </div>
        <div class="form-group">
          <label>Location</label>
          <input type="text" data-key="location" value="${escapeHTML(item.location)}" placeholder="Remote / Chennai" />
        </div>
        <div class="form-group full">
          <label>Impact Bullet Points (One per line)</label>
          <textarea rows="3" data-key="bullets" placeholder="Built feature X using Y, improving Z by 25%...">${escapeHTML(item.bullets)}</textarea>
        </div>
      </div>
    `;

    card.querySelectorAll('input, textarea').forEach((el) => {
      el.addEventListener('input', (e) => {
        item[e.target.dataset.key] = e.target.value;
        updateAll();
      });
    });

    card.querySelector('.remove-item-btn').addEventListener('click', () => {
      state.experience = state.experience.filter((x) => x.id !== item.id);
      renderExperienceEditor();
      updateAll();
    });

    container.appendChild(card);
  });
}

function renderProjectsEditor() {
  const container = document.getElementById('projects-list');
  container.innerHTML = '';

  state.projects.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-card-header">
        <span class="item-card-title">Project #${index + 1}</span>
        <button type="button" class="remove-item-btn" data-id="${item.id}">Remove</button>
      </div>
      <div class="form-grid">
        <div class="form-group full">
          <label>Project Name</label>
          <input type="text" data-key="name" value="${escapeHTML(item.name)}" placeholder="Smart Traffic Analyzer" />
        </div>
        <div class="form-group">
          <label>Tech Stack</label>
          <input type="text" data-key="tech" value="${escapeHTML(item.tech)}" placeholder="React, Python, OpenCV" />
        </div>
        <div class="form-group">
          <label>Live / Repo Link</label>
          <input type="text" data-key="link" value="${escapeHTML(item.link)}" placeholder="github.com/user/repo" />
        </div>
        <div class="form-group full">
          <label>Key Highlights (One per line)</label>
          <textarea rows="3" data-key="bullets" placeholder="Designed architecture...">${escapeHTML(item.bullets)}</textarea>
        </div>
      </div>
    `;

    card.querySelectorAll('input, textarea').forEach((el) => {
      el.addEventListener('input', (e) => {
        item[e.target.dataset.key] = e.target.value;
        updateAll();
      });
    });

    card.querySelector('.remove-item-btn').addEventListener('click', () => {
      state.projects = state.projects.filter((x) => x.id !== item.id);
      renderProjectsEditor();
      updateAll();
    });

    container.appendChild(card);
  });
}

function renderEducationEditor() {
  const container = document.getElementById('education-list');
  container.innerHTML = '';

  state.education.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-card-header">
        <span class="item-card-title">Education #${index + 1}</span>
        <button type="button" class="remove-item-btn" data-id="${item.id}">Remove</button>
      </div>
      <div class="form-grid">
        <div class="form-group full">
          <label>Degree / Program</label>
          <input type="text" data-key="degree" value="${escapeHTML(item.degree)}" placeholder="B.E. Computer Science" />
        </div>
        <div class="form-group full">
          <label>Institution</label>
          <input type="text" data-key="institution" value="${escapeHTML(item.institution)}" placeholder="University / College Name" />
        </div>
        <div class="form-group">
          <label>Year / Duration</label>
          <input type="text" data-key="duration" value="${escapeHTML(item.duration)}" placeholder="2023 – 2027" />
        </div>
        <div class="form-group">
          <label>Grade / CGPA</label>
          <input type="text" data-key="score" value="${escapeHTML(item.score)}" placeholder="CGPA: 9.1 / 10" />
        </div>
      </div>
    `;

    card.querySelectorAll('input').forEach((el) => {
      el.addEventListener('input', (e) => {
        item[e.target.dataset.key] = e.target.value;
        updateAll();
      });
    });

    card.querySelector('.remove-item-btn').addEventListener('click', () => {
      state.education = state.education.filter((x) => x.id !== item.id);
      renderEducationEditor();
      updateAll();
    });

    container.appendChild(card);
  });
}

/* =========================================================
   LIVE RESUME PREVIEW RENDERER
   ========================================================= */
function formatBullets(text) {
  if (!text || !text.trim()) return '';
  const lines = text
    .split('\n')
    .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean);
  if (!lines.length) return '';
  return `<ul class="res-bullets">${lines.map((l) => `<li>${escapeHTML(l)}</li>`).join('')}</ul>`;
}

function renderPreview() {
  const sheet = document.getElementById('resume-preview');
  sheet.className = `resume-sheet template-${state.template}`;

  const b = state.basics;
  const contactItems = [b.email, b.phone, b.location, b.website, b.linkedin, b.github]
    .map((v) => v && v.trim())
    .filter(Boolean);

  const skillsArr = state.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const achievementsArr = state.achievements
    .split('\n')
    .map((a) => a.trim())
    .filter(Boolean);

  sheet.innerHTML = `
    <header class="res-header">
      <div class="res-name">${escapeHTML(b.fullName || 'Your Full Name')}</div>
      ${b.headline ? `<div class="res-headline">${escapeHTML(b.headline)}</div>` : ''}
      ${
        contactItems.length
          ? `<div class="res-contact">${contactItems.map((c) => `<span>${escapeHTML(c)}</span>`).join('')}</div>`
          : ''
      }
    </header>

    ${
      b.summary && b.summary.trim()
        ? `<section class="res-section">
            <h2 class="res-section-title">Professional Summary</h2>
            <p>${escapeHTML(b.summary)}</p>
          </section>`
        : ''
    }

    ${
      state.experience.length
        ? `<section class="res-section">
            <h2 class="res-section-title">Experience</h2>
            ${state.experience
              .map(
                (exp) => `
              <div class="res-entry">
                <div class="res-entry-top">
                  <div>
                    <span class="res-entry-title">${escapeHTML(exp.role || 'Role')}</span>
                    ${exp.company ? `<span class="res-entry-sub"> — ${escapeHTML(exp.company)}</span>` : ''}
                  </div>
                  <span class="res-entry-date">${escapeHTML(
                    [exp.duration, exp.location].filter(Boolean).join(' | ')
                  )}</span>
                </div>
                ${formatBullets(exp.bullets)}
              </div>`
              )
              .join('')}
          </section>`
        : ''
    }

    ${
      state.projects.length
        ? `<section class="res-section">
            <h2 class="res-section-title">Projects</h2>
            ${state.projects
              .map(
                (proj) => `
              <div class="res-entry">
                <div class="res-entry-top">
                  <div>
                    <span class="res-entry-title">${escapeHTML(proj.name || 'Project Name')}</span>
                    ${proj.tech ? `<span class="res-entry-sub"> (${escapeHTML(proj.tech)})</span>` : ''}
                  </div>
                  <span class="res-entry-date">${escapeHTML(proj.link || '')}</span>
                </div>
                ${formatBullets(proj.bullets)}
              </div>`
              )
              .join('')}
          </section>`
        : ''
    }

    ${
      state.education.length
        ? `<section class="res-section">
            <h2 class="res-section-title">Education</h2>
            ${state.education
              .map(
                (edu) => `
              <div class="res-entry">
                <div class="res-entry-top">
                  <div>
                    <span class="res-entry-title">${escapeHTML(edu.degree || 'Degree')}</span>
                    ${edu.institution ? `<span class="res-entry-sub"> — ${escapeHTML(edu.institution)}</span>` : ''}
                  </div>
                  <span class="res-entry-date">${escapeHTML(
                    [edu.duration, edu.score].filter(Boolean).join(' | ')
                  )}</span>
                </div>
              </div>`
              )
              .join('')}
          </section>`
        : ''
    }

    ${
      skillsArr.length
        ? `<section class="res-section">
            <h2 class="res-section-title">Technical Skills</h2>
            <div class="res-skills-grid">
              ${skillsArr.map((s) => `<span class="res-skill-pill">${escapeHTML(s)}</span>`).join('')}
            </div>
          </section>`
        : ''
    }

    ${
      achievementsArr.length
        ? `<section class="res-section">
            <h2 class="res-section-title">Achievements & Certifications</h2>
            <ul class="res-bullets">
              ${achievementsArr.map((a) => `<li>${escapeHTML(a)}</li>`).join('')}
            </ul>
          </section>`
        : ''
    }

    ${
      state.languages && state.languages.trim()
        ? `<section class="res-section">
            <h2 class="res-section-title">Languages</h2>
            <p>${escapeHTML(state.languages)}</p>
          </section>`
        : ''
    }
  `;
}

/* =========================================================
   SMART FEATURES: SCORE ENGINE, SUMMARY GENERATOR & ATS CHECK
   ========================================================= */
function evaluateSmartScore() {
  let score = 0;
  const tips = [];

  if (state.basics.fullName.trim() && state.basics.email.trim()) {
    score += 15;
  } else {
    tips.push('Add your full name and email address.');
  }

  if (state.basics.headline.trim()) {
    score += 10;
  } else {
    tips.push('Include a targeted professional headline.');
  }

  const summaryWords = state.basics.summary.trim().split(/\s+/).filter(Boolean).length;
  if (summaryWords >= 20 && summaryWords <= 65) {
    score += 15;
  } else {
    tips.push('Aim for a 20–60 word summary highlighting core strengths.');
  }

  if (state.experience.length > 0 || state.projects.length > 0) {
    score += 20;
  } else {
    tips.push('Add at least one experience role or major project.');
  }

  // Check quantified impact metrics (%, numbers, x)
  const allBullets = [
    ...state.experience.map((e) => e.bullets),
    ...state.projects.map((p) => p.bullets)
  ].join(' ');

  if (/\d+%?|\$\d+|\d+\+/.test(allBullets)) {
    score += 20;
  } else {
    tips.push('Quantify your impact with numbers or percentages (e.g., "by 30%").');
  }

  const skillCount = state.skills.split(',').filter((s) => s.trim()).length;
  if (skillCount >= 6) {
    score += 10;
  } else {
    tips.push('List at least 6 relevant technical or domain skills.');
  }

  if (state.education.length > 0) {
    score += 10;
  } else {
    tips.push('Add your educational background.');
  }

  document.getElementById('score-badge').textContent = `${score}%`;
  document.getElementById('score-bar').style.width = `${score}%`;

  const tipsEl = document.getElementById('smart-tips');
  tipsEl.innerHTML = tips.length
    ? tips.slice(0, 3).map((t) => `<li>${escapeHTML(t)}</li>`).join('')
    : '<li>Great job! Your resume covers all core recruiter benchmarks.</li>';
}

function generateSmartSummary() {
  const role = state.basics.headline.split('|')[0].trim() || 'Software Developer';
  const topSkills = state.skills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4)
    .join(', ');

  const projectCount = state.projects.length;
  const skillPhrase = topSkills ? `specializing in ${topSkills}` : 'focused on modern web technologies';
  const buildPhrase =
    projectCount > 0
      ? `Experienced in delivering end-to-end solutions across ${projectCount} technical project${projectCount > 1 ? 's' : ''}.`
      : 'Passionate about writing clean, maintainable code and solving real-world engineering problems.';

  state.basics.summary = `Detail-oriented ${role} ${skillPhrase}. ${buildPhrase} Strong collaborator committed to building performant, user-centric products.`;
  document.getElementById('summary').value = state.basics.summary;
  updateAll();
}

function analyzeJobDescription() {
  const jdText = document.getElementById('jd-input').value.toLowerCase();
  const resultsEl = document.getElementById('ats-results');

  if (!jdText.trim()) {
    resultsEl.innerHTML = '<span class="muted-text">Paste a job description above first.</span>';
    return;
  }

  const stopWords = new Set([
    'with', 'that', 'this', 'from', 'have', 'will', 'your', 'about', 'into', 'they',
    'their', 'what', 'when', 'where', 'which', 'while', 'were', 'been', 'being',
    'such', 'than', 'then', 'them', 'these', 'those', 'through', 'during', 'before',
    'after', 'above', 'below', 'between', 'under', 'again', 'further', 'once', 'here',
    'there', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other',
    'some', 'only', 'own', 'same', 'very', 'can', 'just', 'should', 'now', 'work',
    'team', 'experience', 'skills', 'role', 'ability', 'strong', 'using', 'years'
  ]);

  const words = jdText.match(/[a-z][a-z0-9+#.-]{2,}/g) || [];
  const freq = {};
  words.forEach((w) => {
    if (!stopWords.has(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  });

  const topKeywords = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14)
    .map(([word]) => word);

  const resumeCorpus = JSON.stringify(state).toLowerCase();

  resultsEl.innerHTML = topKeywords
    .map((kw) => {
      const found = resumeCorpus.includes(kw);
      return `<span class="kw-chip ${found ? 'kw-found' : 'kw-missing'}">${found ? '✓' : '+'} ${escapeHTML(kw)}</span>`;
    })
    .join('');
}

/* =========================================================
   UI CONTROLS, TABS, IMPORT/EXPORT & INIT
   ========================================================= */
function updateAll() {
  saveState();
  renderPreview();
  evaluateSmartScore();
}

function setupControls() {
  // Tab switching
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // Add buttons
  document.getElementById('add-exp-btn').addEventListener('click', () => {
    state.experience.push({
      id: `exp-${Date.now()}`,
      role: '',
      company: '',
      duration: '',
      location: '',
      bullets: ''
    });
    renderExperienceEditor();
    updateAll();
  });

  document.getElementById('add-proj-btn').addEventListener('click', () => {
    state.projects.push({
      id: `proj-${Date.now()}`,
      name: '',
      tech: '',
      link: '',
      bullets: ''
    });
    renderProjectsEditor();
    updateAll();
  });

  document.getElementById('add-edu-btn').addEventListener('click', () => {
    state.education.push({
      id: `edu-${Date.now()}`,
      degree: '',
      institution: '',
      duration: '',
      score: ''
    });
    renderEducationEditor();
    updateAll();
  });

  // Power verb copy helper
  document.querySelectorAll('.verb-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      navigator.clipboard?.writeText(chip.textContent);
      const original = chip.textContent;
      chip.textContent = 'Copied!';
      setTimeout(() => (chip.textContent = original), 900);
    });
  });

  // Smart tools
  document.getElementById('smart-summary-btn').addEventListener('click', generateSmartSummary);
  document.getElementById('analyze-jd-btn').addEventListener('click', analyzeJobDescription);

  // Print / PDF
  document.getElementById('print-btn').addEventListener('click', () => window.print());

  // Sample & Reset
  document.getElementById('load-sample-btn').addEventListener('click', () => {
    state = structuredClone(sampleState);
    populateFormFromState();
    updateAll();
  });

  document.getElementById('reset-btn').addEventListener('click', () => {
    if (confirm('Clear all resume fields?')) {
      state = structuredClone(defaultState);
      populateFormFromState();
      updateAll();
    }
  });

  // Export JSON
  document.getElementById('export-json-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(state.basics.fullName || 'resume').toLowerCase().replace(/\s+/g, '-')}-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Import JSON
  document.getElementById('import-json-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        state = { ...defaultState, ...imported };
        populateFormFromState();
        updateAll();
      } catch {
        alert('Invalid JSON backup file.');
      }
    };
    reader.readAsText(file);
  });

  // Zoom controls
  const wrapper = document.querySelector('.paper-wrapper');
  const zoomLabel = document.getElementById('zoom-level');
  document.getElementById('zoom-in').addEventListener('click', () => {
    currentZoom = Math.min(1.3, +(currentZoom + 0.1).toFixed(1));
    wrapper.style.transform = `scale(${currentZoom})`;
    zoomLabel.textContent = `${Math.round(currentZoom * 100)}%`;
  });
  document.getElementById('zoom-out').addEventListener('click', () => {
    currentZoom = Math.max(0.6, +(currentZoom - 0.1).toFixed(1));
    wrapper.style.transform = `scale(${currentZoom})`;
    zoomLabel.textContent = `${Math.round(currentZoom * 100)}%`;
  });
}

// Initialize App
populateFormFromState();
bindStaticInputs();
setupControls();
updateAll();
