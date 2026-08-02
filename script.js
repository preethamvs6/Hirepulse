/**
 * HirePulse Job Portal — Main Application Script (script.js)
 * Implements SPA View Switching, Reactive Filters, Skeleton Shimmer Loaders,
 * Drag-and-Drop Resume Uploads, and HTML5 Drag-and-Drop Employer Kanban Board.
 */

let currentJobId = null;
let selectedFile = null;

// Application Initialization
document.addEventListener('DOMContentLoaded', () => {
  initEventListeners();
  renderJobListings();
});

// View Navigation Manager
function switchView(viewId) {
  document.querySelectorAll('.view-panel').forEach(panel => {
    panel.classList.remove('active');
  });

  const activePanel = document.getElementById(viewId);
  if (activePanel) {
    activePanel.classList.add('active');
  }

  // Update Nav Buttons State
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  if (viewId === 'view-job-listings') document.getElementById('nav-jobs')?.classList.add('active');
  if (viewId === 'view-candidate-dashboard') document.getElementById('nav-candidate')?.classList.add('active');
  if (viewId === 'view-employer-dashboard') document.getElementById('nav-employer')?.classList.add('active');

  // Trigger View-Specific Render Actions
  if (viewId === 'view-job-listings') renderJobListings();
  if (viewId === 'view-candidate-dashboard') renderCandidateDashboard();
  if (viewId === 'view-employer-dashboard') renderEmployerKanban();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --------------------------------------------------------------------------
// VIEW 1: JOB LISTINGS & FILTER LOGIC
// --------------------------------------------------------------------------

function initEventListeners() {
  const searchInput = document.getElementById('search-input');
  const locSelect = document.getElementById('filter-location');
  const typeSelect = document.getElementById('filter-jobtype');
  const expSelect = document.getElementById('filter-experience');

  let debounceTimer;
  searchInput?.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => renderJobListings(), 300);
  });

  locSelect?.addEventListener('change', () => renderJobListings());
  typeSelect?.addEventListener('change', () => renderJobListings());
  expSelect?.addEventListener('change', () => renderJobListings());

  setupDropzone();
}

function resetFilters() {
  document.getElementById('search-input').value = '';
  document.getElementById('filter-location').value = 'ALL';
  document.getElementById('filter-jobtype').value = 'ALL';
  document.getElementById('filter-experience').value = 'ALL';
  renderJobListings();
}

async function renderJobListings() {
  const container = document.getElementById('jobs-grid-container');
  if (!container) return;

  // 1. Render Skeleton Shimmer Placeholders
  container.innerHTML = Array(6).fill(0).map(() => `
    <div class="skeleton-card">
      <div class="skeleton-line company"></div>
      <div class="skeleton-line title"></div>
      <div class="skeleton-line meta"></div>
      <div class="skeleton-line footer"></div>
    </div>
  `).join('');

  // Extract Filters
  const filters = {
    keyword: document.getElementById('search-input')?.value || '',
    location: document.getElementById('filter-location')?.value || 'ALL',
    jobType: document.getElementById('filter-jobtype')?.value || 'ALL',
    experienceLevel: document.getElementById('filter-experience')?.value || 'ALL'
  };

  // 2. Fetch Data from API
  const response = await window.JobPortalApi.getJobs(filters);
  const jobs = response.content || [];

  // 3. Render Empty State or Cards
  if (jobs.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <h3>No matching jobs found</h3>
        <p>We couldn't find any opportunities matching your current filters.</p>
        <button class="btn-primary" style="width: auto; padding: 0.6rem 1.5rem;" onclick="resetFilters()">
          Reset Search Filters
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = jobs.map(job => `
    <div class="job-card" onclick="openJobDetail(${job.id})">
      <div>
        <div class="job-header">
          <div class="company-name">${escapeHtml(job.company || "Tech Enterprise")}</div>
          <h2 class="job-title">${escapeHtml(job.title)}</h2>
        </div>

        <div class="job-meta">
          <span>📍 ${escapeHtml(job.location)}</span>
          <span class="badge ${getJobTypeBadgeClass(job.jobType)}">${formatJobType(job.jobType)}</span>
          <span>🎯 ${formatExpLevel(job.experienceLevel)}</span>
        </div>
      </div>

      <div class="job-footer">
        <span class="salary-range">${formatSalary(job.salaryMin, job.salaryMax)}</span>
        <span>${formatTimeAgo(job.postedDate)}</span>
      </div>
    </div>
  `).join('');
}

// --------------------------------------------------------------------------
// VIEW 2: JOB DETAIL & APPLY MODAL
// --------------------------------------------------------------------------

async function openJobDetail(jobId) {
  currentJobId = jobId;
  switchView('view-job-detail');

  const job = await window.JobPortalApi.getJobById(jobId);

  document.getElementById('detail-company').innerText = job.company || 'Tech Enterprise';
  document.getElementById('detail-title').innerText = job.title;
  document.getElementById('detail-location').innerText = `📍 ${job.location}`;
  document.getElementById('detail-posted').innerText = formatTimeAgo(job.postedDate);

  const typeBadge = document.getElementById('detail-type-badge');
  typeBadge.innerText = formatJobType(job.jobType);
  typeBadge.className = `badge ${getJobTypeBadgeClass(job.jobType)}`;

  document.getElementById('detail-experience').innerText = `🎯 ${formatExpLevel(job.experienceLevel)}`;
  document.getElementById('detail-description').innerText = job.description;
  document.getElementById('detail-requirements').innerText = job.requirements || "Standard engineering requirements apply.";

  // Populate Sidebar Company Profile
  const companyProfile = job.companyProfile || {};
  document.getElementById('sidebar-company-name').innerText = companyProfile.companyName || job.company || "Tech Enterprise";
  document.getElementById('sidebar-company-desc').innerText = companyProfile.description || "Leading global organization delivering innovative technology solutions.";
  document.getElementById('sidebar-company-location').innerText = companyProfile.location || job.location;

  const websiteElem = document.getElementById('sidebar-company-website');
  websiteElem.href = companyProfile.website || "#";
  websiteElem.innerText = companyProfile.website ? companyProfile.website.replace('https://', '') : "company.com";
}

function openApplyModal() {
  if (!currentJobId) return;
  const modal = document.getElementById('apply-modal');
  document.getElementById('modal-job-title').innerText = `Apply for Position #${currentJobId}`;
  modal.classList.add('active');
}

function closeApplyModal() {
  document.getElementById('apply-modal').classList.remove('active');
  selectedFile = null;
  document.getElementById('file-name-display').innerText = '';
  document.getElementById('cover-note-input').value = '';
}

// Native File API Drag-and-Drop Setup
function setupDropzone() {
  const dropzone = document.getElementById('dropzone');
  if (!dropzone) return;

  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, () => dropzone.classList.add('dragover'), false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, () => dropzone.classList.remove('dragover'), false);
  });

  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length > 0) {
      handleFileSelected(files[0]);
    }
  });
}

function handleFileSelected(file) {
  if (!file) return;

  // Validate File Extension (.pdf, .doc, .docx)
  const allowed = ['pdf', 'doc', 'docx'];
  const ext = file.name.split('.').pop().toLowerCase();
  if (!allowed.includes(ext)) {
    alert('Invalid file format. Please upload a PDF, DOC, or DOCX document.');
    return;
  }

  // Validate File Size (Max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    alert('File size exceeds maximum limit of 5MB.');
    return;
  }

  selectedFile = file;
  document.getElementById('file-name-display').innerText = `Selected: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
}

async function handleApplicationSubmit(e) {
  e.preventDefault();
  if (!selectedFile) {
    alert('Please attach your resume document before submitting.');
    return;
  }

  const formData = new FormData();
  formData.append('resume', selectedFile);
  formData.append('coverNote', document.getElementById('cover-note-input').value);

  try {
    await window.JobPortalApi.applyToJob(currentJobId, formData);
    closeApplyModal();
    alert('🎉 Application submitted successfully!');
    switchView('view-candidate-dashboard');
  } catch (err) {
    alert('Failed to submit application: ' + err.message);
  }
}

// --------------------------------------------------------------------------
// VIEW 3: CANDIDATE DASHBOARD
// --------------------------------------------------------------------------

async function renderCandidateDashboard() {
  const container = document.getElementById('applications-list-container');
  if (!container) return;

  container.innerHTML = '<div style="color: var(--text-muted);">Loading applications...</div>';

  const apps = await window.JobPortalApi.getMyApplications();

  if (apps.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📋</div>
        <h3>No applications yet</h3>
        <p>Explore job listings and submit your first application today!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = apps.map(app => `
    <div class="application-card">
      <div>
        <h3 style="font-size: 1.15rem; font-weight: 700; margin-bottom: 0.2rem;">${escapeHtml(app.jobTitle || "Job Position")}</h3>
        <div style="font-size: 0.9rem; color: var(--text-secondary); mb-1">${escapeHtml(app.company || "Tech Corp")}</div>
        <div style="font-size: 0.8rem; color: var(--text-muted);">Applied on ${formatDate(app.appliedDate)}</div>
      </div>

      <div>
        <span class="app-status ${app.status}">${app.status}</span>
      </div>
    </div>
  `).join('');
}

// --------------------------------------------------------------------------
// VIEW 4: EMPLOYER KANBAN BOARD (HTML5 Drag & Drop)
// --------------------------------------------------------------------------

async function renderEmployerKanban() {
  const statuses = ['APPLIED', 'SHORTLISTED', 'HIRED', 'REJECTED'];
  const columns = {};

  statuses.forEach(s => {
    const colElem = document.getElementById(`col-${s}`);
    if (colElem) {
      colElem.innerHTML = '';
      columns[s] = colElem;
    }
  });

  const apps = await window.JobPortalApi.getMyApplications();

  // Populate Kanban Cards
  const counts = { APPLIED: 0, SHORTLISTED: 0, HIRED: 0, REJECTED: 0 };

  apps.forEach(app => {
    const status = app.status || 'APPLIED';
    counts[status] = (counts[status] || 0) + 1;

    const card = document.createElement('div');
    card.className = 'applicant-card';
    card.setAttribute('draggable', 'true');
    card.setAttribute('data-app-id', app.id);

    card.innerHTML = `
      <div class="applicant-name">${escapeHtml(app.candidateName || "Candidate")}</div>
      <div class="applicant-job">${escapeHtml(app.jobTitle)}</div>
      <div class="applicant-email">✉️ ${escapeHtml(app.candidateEmail || "email@candidate.com")}</div>
    `;

    // Attach HTML5 Drag Events to Applicant Cards
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', app.id);
      card.classList.add('dragging');
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });

    if (columns[status]) {
      columns[status].appendChild(card);
    }
  });

  // Update Badge Counts
  statuses.forEach(s => {
    const countBadge = document.getElementById(`count-${s}`);
    if (countBadge) countBadge.innerText = counts[s] || 0;
  });

  // Setup Column Dropzone Listeners
  setupKanbanDropzones();
}

function setupKanbanDropzones() {
  const columns = document.querySelectorAll('.kanban-column');

  columns.forEach(col => {
    col.addEventListener('dragover', (e) => {
      e.preventDefault();
      col.classList.add('drag-over');
    });

    col.addEventListener('dragleave', () => {
      col.classList.remove('drag-over');
    });

    col.addEventListener('drop', async (e) => {
      e.preventDefault();
      col.classList.remove('drag-over');

      const appId = e.dataTransfer.getData('text/plain');
      const targetStatus = col.getAttribute('data-status');

      if (appId && targetStatus) {
        try {
          await window.JobPortalApi.updateApplicationStatus(appId, targetStatus);
          // Re-render Kanban Board dynamically
          renderEmployerKanban();
        } catch (err) {
          alert('Status transition not allowed: ' + err.message);
        }
      }
    });
  });
}

// --------------------------------------------------------------------------
// UTILITY HELPERS
// --------------------------------------------------------------------------

function getJobTypeBadgeClass(type) {
  switch (type) {
    case 'FULL_TIME': return 'badge-full-time';
    case 'REMOTE': return 'badge-remote';
    case 'INTERNSHIP': return 'badge-internship';
    default: return 'badge-full-time';
  }
}

function formatJobType(type) {
  if (!type) return 'Full Time';
  return type.replace('_', ' ');
}

function formatExpLevel(exp) {
  switch (exp) {
    case 'FRESHER': return 'Fresher';
    case 'ONE_TO_THREE_YEARS': return '1-3 Years';
    case 'THREE_TO_FIVE_YEARS': return '3-5 Years';
    default: return exp || 'Entry';
  }
}

function formatSalary(min, max) {
  if (!min && !max) return 'Salary Undisclosed';
  if (min && max) return `$${(min/1000).toFixed(0)}k - $${(max/1000).toFixed(0)}k`;
  if (min) return `From $${(min/1000).toFixed(0)}k`;
  return `Up to $${(max/1000).toFixed(0)}k`;
}

function formatTimeAgo(isoDate) {
  if (!isoDate) return 'Posted recently';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Posted today';
  if (days === 1) return 'Posted yesterday';
  return `Posted ${days} days ago`;
}

function formatDate(isoDate) {
  if (!isoDate) return 'N/A';
  return new Date(isoDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, match => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return map[match];
  });
}
