/**
 * HirePulse — script.js
 * Session-aware SPA with Auth, Job Listings, Detail, Candidate & Employer views
 */

let currentJobId = null;
let selectedFile = null;
let currentUser = JSON.parse(localStorage.getItem('hp_user') || 'null');

document.addEventListener('DOMContentLoaded', () => {
  buildNav();
  initFilters();
  initDropzone();
  if (currentUser) {
    navigate('jobs');
  } else {
    navigate('jobs');
  }
});

/* ================================================================
   NAVIGATION & SESSION
   ================================================================ */
function navigate(viewId) {
  document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('view-' + viewId);
  if (el) el.classList.add('active');
  buildNav();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (viewId === 'jobs') loadJobs();
  if (viewId === 'candidate') loadCandidateApps();
  if (viewId === 'employer') loadKanban();
}

function buildNav() {
  const menu = document.getElementById('nav-menu');
  const active = document.querySelector('.view-panel.active')?.id?.replace('view-', '') || 'jobs';
  let html = '';

  html += `<li><button class="nav-btn ${active==='jobs'?'active':''}" onclick="navigate('jobs')">Explore Jobs</button></li>`;

  if (currentUser) {
    if (currentUser.role === 'CANDIDATE') {
      html += `<li><button class="nav-btn ${active==='candidate'?'active':''}" onclick="navigate('candidate')">My Applications</button></li>`;
    }
    if (currentUser.role === 'EMPLOYER') {
      html += `<li><button class="nav-btn ${active==='employer'?'active':''}" onclick="navigate('employer')">Applicant Board</button></li>`;
      html += `<li><button class="nav-btn accent" onclick="openPostJobModal()">+ Post a Job</button></li>`;
    }
    html += `<li><div class="nav-avatar" title="${esc(currentUser.name)} (${currentUser.role})" onclick="handleLogout()">${currentUser.name.charAt(0).toUpperCase()}</div></li>`;
  } else {
    html += `<li><button class="nav-btn ghost" onclick="navigate('login')">Sign In</button></li>`;
    html += `<li><button class="nav-btn accent" onclick="navigate('register')">Sign Up</button></li>`;
  }
  menu.innerHTML = html;
}

function setSession(user, token) {
  currentUser = user;
  localStorage.setItem('hp_user', JSON.stringify(user));
  if (token) localStorage.setItem('jwt_token', token);
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem('hp_user');
  localStorage.removeItem('jwt_token');
  toast('Signed out successfully', 'success');
  navigate('jobs');
}

/* ================================================================
   AUTH — LOGIN
   ================================================================ */
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  const btn = document.getElementById('login-btn');
  errEl.textContent = '';
  btn.disabled = true;
  btn.querySelector('span').textContent = 'Signing in...';

  try {
    const res = await fetch('http://localhost:8080/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Invalid credentials');

    setSession(data.user, data.accessToken);
    toast(`Welcome back, ${data.user.name}!`, 'success');
    navigate(data.user.role === 'EMPLOYER' ? 'employer' : 'jobs');
  } catch (err) {
    errEl.textContent = err.message || 'Login failed. Check your credentials.';
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Sign In';
  }
}

function fillDemo(email, password) {
  document.getElementById('login-email').value = email;
  document.getElementById('login-password').value = password;
}

/* ================================================================
   AUTH — REGISTER
   ================================================================ */
async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const role = document.querySelector('input[name="role"]:checked').value;
  const errEl = document.getElementById('register-error');
  const btn = document.getElementById('register-btn');
  errEl.textContent = '';
  btn.disabled = true;
  btn.querySelector('span').textContent = 'Creating account...';

  try {
    const res = await fetch('http://localhost:8080/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();
    if (!res.ok) {
      const msg = data.errors ? Object.values(data.errors).join('. ') : data.message;
      throw new Error(msg || 'Registration failed');
    }

    toast('Account created! Please sign in.', 'success');
    navigate('login');
  } catch (err) {
    errEl.textContent = err.message || 'Registration failed.';
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Create Account';
  }
}

/* ================================================================
   VIEW 1: JOB LISTINGS
   ================================================================ */
function initFilters() {
  const si = document.getElementById('search-input');
  let t;
  si?.addEventListener('input', () => { clearTimeout(t); t = setTimeout(loadJobs, 300); });
  document.getElementById('filter-location')?.addEventListener('change', loadJobs);
  document.getElementById('filter-jobtype')?.addEventListener('change', loadJobs);
  document.getElementById('filter-experience')?.addEventListener('change', loadJobs);
}

function resetFilters() {
  document.getElementById('search-input').value = '';
  document.getElementById('filter-location').value = 'ALL';
  document.getElementById('filter-jobtype').value = 'ALL';
  document.getElementById('filter-experience').value = 'ALL';
  loadJobs();
}

async function loadJobs() {
  const grid = document.getElementById('jobs-grid');
  if (!grid) return;

  grid.innerHTML = Array(6).fill(0).map(() => `
    <div class="skel">
      <div class="skel-line w40"></div>
      <div class="skel-line w70 h20"></div>
      <div class="skel-line w90"></div>
      <div class="skel-line w50"></div>
    </div>`).join('');

  const data = await JobPortalApi.getJobs({
    keyword: document.getElementById('search-input')?.value || '',
    location: document.getElementById('filter-location')?.value || 'ALL',
    jobType: document.getElementById('filter-jobtype')?.value || 'ALL',
    experienceLevel: document.getElementById('filter-experience')?.value || 'ALL'
  });

  const jobs = data.content || [];
  if (!jobs.length) {
    grid.innerHTML = `<div class="empty-state">
      <div class="empty-icon">🔍</div>
      <h3>No matching jobs</h3>
      <p>Try adjusting your search or filters.</p>
      <button class="btn-ghost" onclick="resetFilters()">Clear Filters</button>
    </div>`;
    return;
  }

  grid.innerHTML = jobs.map(j => `
    <div class="job-card" onclick="openDetail(${j.id})">
      <div>
        <div class="card-company">${esc(j.company)}</div>
        <h2 class="card-title">${esc(j.title)}</h2>
        <div class="card-tags">
          <span class="tag ${tagClass(j.jobType)}">${fmtType(j.jobType)}</span>
          <span class="tag tag-loc">${esc(j.location)}</span>
        </div>
      </div>
      <div class="card-footer">
        <span class="card-salary">${fmtSalary(j.salaryMin,j.salaryMax)}</span>
        <span class="card-date">${timeAgo(j.postedDate)}</span>
      </div>
    </div>`).join('');
}

/* ================================================================
   VIEW 2: JOB DETAIL
   ================================================================ */
async function openDetail(id) {
  currentJobId = id;
  navigate('job-detail');

  const j = await JobPortalApi.getJobById(id);

  document.getElementById('det-company').textContent = j.company;
  document.getElementById('det-title').textContent = j.title;
  document.getElementById('det-tags').innerHTML = `
    <span class="tag ${tagClass(j.jobType)}">${fmtType(j.jobType)}</span>
    <span class="tag tag-loc">${esc(j.location)}</span>
    <span class="tag" style="background:var(--bg-input);color:var(--text-2)">${fmtExp(j.experienceLevel)}</span>`;
  document.getElementById('det-description').textContent = j.description;
  document.getElementById('det-requirements').textContent = j.requirements || 'No specific requirements listed.';

  const cp = j.companyProfile || {};
  document.getElementById('aside-company-name').textContent = cp.companyName || j.company;
  document.getElementById('aside-company-desc').textContent = cp.description || 'A forward-thinking technology company.';
  document.getElementById('aside-location').textContent = cp.location || j.location;
  document.getElementById('aside-posted').textContent = timeAgo(j.postedDate);
  document.getElementById('aside-salary').textContent = fmtSalary(j.salaryMin, j.salaryMax);

  const applyBtn = document.getElementById('btn-apply-now');
  if (!currentUser || currentUser.role !== 'CANDIDATE') {
    applyBtn.textContent = currentUser ? 'Candidates Only' : 'Sign In to Apply';
    applyBtn.onclick = () => navigate(currentUser ? 'jobs' : 'login');
  } else {
    applyBtn.textContent = 'Apply Now';
    applyBtn.onclick = openApplyModal;
  }
}

/* ================================================================
   POST JOB MODAL (EMPLOYER)
   ================================================================ */
function openPostJobModal() {
  if (!currentUser || currentUser.role !== 'EMPLOYER') return;
  document.getElementById('post-job-modal').classList.add('active');
  document.getElementById('post-job-error').textContent = '';
}

function closePostJobModal() {
  document.getElementById('post-job-modal').classList.remove('active');
  document.getElementById('post-job-form').reset();
}

async function handlePostJob(e) {
  e.preventDefault();
  const errEl = document.getElementById('post-job-error');
  const btn = document.getElementById('post-job-btn');
  errEl.textContent = '';
  btn.disabled = true;
  btn.querySelector('span').textContent = 'Publishing...';

  const payload = {
    title: document.getElementById('pj-title').value.trim(),
    jobType: document.getElementById('pj-type').value,
    experienceLevel: document.getElementById('pj-exp').value,
    location: document.getElementById('pj-location').value.trim(),
    salaryMin: document.getElementById('pj-sal-min').value ? parseFloat(document.getElementById('pj-sal-min').value) : null,
    salaryMax: document.getElementById('pj-sal-max').value ? parseFloat(document.getElementById('pj-sal-max').value) : null,
    description: document.getElementById('pj-desc').value.trim(),
    requirements: document.getElementById('pj-req').value.trim()
  };

  try {
    const token = localStorage.getItem('jwt_token');
    const res = await fetch('http://localhost:8080/api/jobs', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to create job posting');
    }
    closePostJobModal();
    toast('Job opening published successfully! 🚀', 'success');
    loadJobs();
  } catch (err) {
    errEl.textContent = err.message;
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Publish Job Opening';
  }
}

/* ================================================================
   APPLY MODAL
   ================================================================ */
function openApplyModal() {
  if (!currentJobId || !currentUser) return;
  document.getElementById('modal-title').textContent = 'Submit Application';
  document.getElementById('apply-modal').classList.add('active');
  document.getElementById('apply-error').textContent = '';
  
  if (currentUser) {
    const nameEl = document.getElementById('apply-name');
    if (nameEl && !nameEl.value) nameEl.value = currentUser.name || '';
  }
}

function closeApplyModal() {
  document.getElementById('apply-modal').classList.remove('active');
  selectedFile = null;
  document.getElementById('file-display').textContent = '';
  document.getElementById('cover-note').value = '';
  if (document.getElementById('apply-name')) document.getElementById('apply-name').value = '';
  if (document.getElementById('apply-phone')) document.getElementById('apply-phone').value = '';
  if (document.getElementById('apply-location')) document.getElementById('apply-location').value = '';
  if (document.getElementById('apply-experience')) document.getElementById('apply-experience').value = '';
}

function initDropzone() {
  const dz = document.getElementById('dropzone');
  const fi = document.getElementById('file-input');
  if (!dz || !fi) return;

  dz.addEventListener('click', () => fi.click());
  ['dragenter','dragover'].forEach(e => dz.addEventListener(e, ev => { ev.preventDefault(); dz.classList.add('dragover'); }));
  ['dragleave','drop'].forEach(e => dz.addEventListener(e, ev => { ev.preventDefault(); dz.classList.remove('dragover'); }));
  dz.addEventListener('drop', e => { if(e.dataTransfer.files.length) pickFile(e.dataTransfer.files[0]); });
  fi.addEventListener('change', () => { if(fi.files.length) pickFile(fi.files[0]); });
}

function pickFile(f) {
  const ext = f.name.split('.').pop().toLowerCase();
  if (!['pdf','doc','docx'].includes(ext)) { toast('Only PDF, DOC, DOCX allowed', 'error'); return; }
  if (f.size > 5*1024*1024) { toast('File must be under 5MB', 'error'); return; }
  selectedFile = f;
  document.getElementById('file-display').textContent = `✓ ${f.name} (${(f.size/1024/1024).toFixed(1)} MB)`;
}

async function handleApply(e) {
  e.preventDefault();
  const errEl = document.getElementById('apply-error');
  if (!selectedFile) { errEl.textContent = 'Please attach your resume.'; return; }

  const btn = document.getElementById('apply-btn');
  btn.disabled = true;
  btn.querySelector('span').textContent = 'Submitting...';

  const name = document.getElementById('apply-name')?.value || '';
  const phone = document.getElementById('apply-phone')?.value || '';
  const location = document.getElementById('apply-location')?.value || '';
  const exp = document.getElementById('apply-experience')?.value || '';
  const note = document.getElementById('cover-note')?.value || '';

  const fullCoverNote = `Candidate: ${name}\nPhone: ${phone}\nLocation: ${location}\nExperience: ${exp} Yrs\n\n${note}`.trim();

  const fd = new FormData();
  fd.append('resume', selectedFile);
  fd.append('coverNote', fullCoverNote);

  try {
    const token = localStorage.getItem('jwt_token');
    const res = await fetch(`http://localhost:8080/api/jobs/${currentJobId}/apply`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: fd
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.message || 'Application failed');
    }
    closeApplyModal();
    toast('Application submitted! 🎉', 'success');
    navigate('candidate');
  } catch (err) {
    errEl.textContent = err.message;
  } finally {
    btn.disabled = false;
    btn.querySelector('span').textContent = 'Submit Application';
  }
}

/* ================================================================
   VIEW 3: CANDIDATE DASHBOARD
   ================================================================ */
async function loadCandidateApps() {
  if (!currentUser) { navigate('login'); return; }
  const list = document.getElementById('applications-list');
  const stats = document.getElementById('candidate-stats');
  if (!list) return;

  list.innerHTML = '<div style="color:var(--text-3)">Loading...</div>';

  try {
    const token = localStorage.getItem('jwt_token');
    const res = await fetch('http://localhost:8080/api/applications/me?size=50', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('Failed to load');
    const data = await res.json();
    const apps = data.content || [];

    if (!apps.length) {
      list.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><h3>No applications yet</h3><p>Browse jobs and submit your first application!</p></div>`;
      if (stats) stats.innerHTML = '';
      return;
    }

    const counts = {};
    apps.forEach(a => counts[a.status] = (counts[a.status]||0)+1);
    if (stats) {
      stats.innerHTML = Object.entries(counts).map(([s,c]) =>
        `<span class="stat-chip status-${s}">${c} ${s.toLowerCase()}</span>`
      ).join('');
    }

    list.innerHTML = apps.map(a => `
      <div class="app-row">
        <div class="app-info">
          <h3>${esc(a.jobTitle)}</h3>
          <div class="app-company">${esc(a.candidateName || currentUser.name)}</div>
          <div class="app-date">Applied ${fmtDate(a.appliedDate)}</div>
        </div>
        <span class="status-badge status-${a.status}">${a.status}</span>
      </div>`).join('');
  } catch(err) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">⚠️</div><h3>Could not load</h3><p>${err.message}</p></div>`;
  }
}

/* ================================================================
   VIEW 4: EMPLOYER KANBAN
   ================================================================ */
async function loadKanban() {
  if (!currentUser) { navigate('login'); return; }
  const statuses = ['APPLIED','SHORTLISTED','HIRED','REJECTED'];
  const cols = {};
  statuses.forEach(s => {
    const el = document.getElementById('kl-'+s);
    if (el) { el.innerHTML = ''; cols[s] = el; }
  });

  try {
    const token = localStorage.getItem('jwt_token');
    // Get employer's jobs first, then applications for each
    const jobsRes = await fetch('http://localhost:8080/api/jobs?size=50', {});
    const jobsData = await jobsRes.json();
    const myJobs = (jobsData.content || []).filter(j => j.employerId === currentUser.id);

    let allApps = [];
    for (const job of myJobs) {
      try {
        const appRes = await fetch(`http://localhost:8080/api/jobs/${job.id}/applications?size=50`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (appRes.ok) {
          const appData = await appRes.json();
          allApps = allApps.concat(appData.content || []);
        }
      } catch(e) { /* skip */ }
    }

    const counts = { APPLIED:0, SHORTLISTED:0, HIRED:0, REJECTED:0 };
    const seenAppIds = new Set();
    allApps.forEach(app => {
      if (seenAppIds.has(app.id)) return;
      seenAppIds.add(app.id);

      const s = app.status || 'APPLIED';
      counts[s] = (counts[s]||0)+1;

      const card = document.createElement('div');
      card.className = 'k-card';
      card.draggable = true;
      card.dataset.appId = app.id;
      card.innerHTML = `<div class="k-card-name">${esc(app.candidateName||'Candidate')}</div>
        <div class="k-card-job">${esc(app.jobTitle)}</div>
        <div class="k-card-email">${esc(app.candidateEmail||'')}</div>`;

      card.addEventListener('dragstart', e => {
        e.dataTransfer.setData('text/plain', app.id);
        card.classList.add('dragging');
      });
      card.addEventListener('dragend', () => card.classList.remove('dragging'));
      if (cols[s]) cols[s].appendChild(card);
    });

    statuses.forEach(s => {
      const ce = document.getElementById('kc-'+s);
      if (ce) ce.textContent = counts[s];
    });

    setupKanbanDrop();
  } catch(err) {
    toast('Failed to load applicants: ' + err.message, 'error');
  }
}

function setupKanbanDrop() {
  document.querySelectorAll('.kanban-col').forEach(col => {
    col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drag-over'); });
    col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
    col.addEventListener('drop', async e => {
      e.preventDefault();
      col.classList.remove('drag-over');
      const appId = e.dataTransfer.getData('text/plain');
      const status = col.dataset.status;
      if (!appId || !status) return;

      try {
        const token = localStorage.getItem('jwt_token');
        const res = await fetch(`http://localhost:8080/api/applications/${appId}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ status })
        });
        if (!res.ok) {
          const d = await res.json();
          throw new Error(d.message || 'Invalid transition');
        }
        toast(`Status updated to ${status}`, 'success');
        loadKanban();
      } catch(err) {
        toast(err.message, 'error');
        loadKanban();
      }
    });
  });
}

/* ================================================================
   UTILITIES
   ================================================================ */
function tagClass(t) { return t==='FULL_TIME'?'tag-ft':t==='REMOTE'?'tag-remote':t==='INTERNSHIP'?'tag-intern':'tag-ft'; }
function fmtType(t) { if(!t) return 'Full Time'; return t.replace(/_/g,' '); }
function fmtExp(e) { return e==='FRESHER'?'Fresher':e==='ONE_TO_THREE_YEARS'?'1-3 Yrs':e==='THREE_TO_FIVE_YEARS'?'3-5 Yrs':(e||'Entry'); }
function fmtSalary(min,max) { if(!min&&!max) return 'Undisclosed'; const lpa=v=>(v/100000).toFixed(1).replace(/\.0$/,''); if(min&&max){if(min<100000)return `₹${(min/1000)|0}k – ₹${(max/1000)|0}k/mo`;return `₹${lpa(min)} – ${lpa(max)} LPA`} return min?`From ₹${lpa(min)} LPA`:`Up to ₹${lpa(max)} LPA`; }
function timeAgo(d) { if(!d) return 'Recently'; const days=Math.floor((Date.now()-new Date(d))/(864e5)); return days<=0?'Today':days===1?'Yesterday':`${days}d ago`; }
function fmtDate(d) { if(!d) return ''; return new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }
function esc(s) { if(!s)return''; const d=document.createElement('div');d.textContent=s;return d.innerHTML; }

function toast(msg, type='success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show ' + type;
  setTimeout(() => t.className = 'toast', 3000);
}
