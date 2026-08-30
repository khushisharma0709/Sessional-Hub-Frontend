document.addEventListener('DOMContentLoaded', () => {
  initializeSidebar();
  initializeQuickActions();
  initializeProfile();
  loadStudentDashboard();
});

function initializeSidebar() {
  document.querySelectorAll('.sidebar li').forEach((item) => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.sidebar li').forEach((link) => link.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

function initializeQuickActions() {
  document.querySelectorAll('.action-card').forEach((card) => {
    card.addEventListener('click', () => {
      const text = card.innerText.trim();
      if (text === 'Evaluate Answer Sheet') window.location.href = 'evaluate-answer.html';
      if (text === 'View Notes') showSection('notesSection', document.querySelectorAll('.sidebar a')[5]);
      if (text === 'View PYQs') showSection('pyqSection', document.querySelectorAll('.sidebar a')[6]);
    });
  });
}

function initializeProfile() {
  const profile = document.querySelector('.profile');
  if (!profile) return;
  profile.style.cursor = 'pointer';
  profile.addEventListener('click', () => document.getElementById('profileModal').classList.toggle('show'));
}

function showSection(sectionId, element) {
  document.querySelectorAll('.content-section').forEach((section) => section.classList.add('hidden'));
  document.getElementById(sectionId).classList.remove('hidden');
  document.querySelectorAll('.sidebar li').forEach((item) => item.classList.remove('active'));
  if (element) element.parentElement.classList.add('active');
}

async function loadStudentDashboard() {
  const [stats, subjects, notes, pyqs, syllabus] = await Promise.all([
    fetch('/api/student/dashboard').then((res) => res.json()),
    fetch('/api/student/subjects').then((res) => res.json()),
    fetch('/api/student/notes').then((res) => res.json()),
    fetch('/api/student/pyqs').then((res) => res.json()),
    fetch('/api/student/syllabus').then((res) => res.json()),
  ]);

  document.getElementById('subjectsCount').textContent = stats.subjects;
  document.getElementById('notesCount').textContent = stats.notes;
  document.getElementById('pyqsCount').textContent = stats.pyqs;
  document.getElementById('papersCount').textContent = stats.syllabus;

  renderSimpleList('subjectsSection', subjects.subjects, (subject) => `${subject.name} · ${subject.code || 'No code'}`);
  renderSimpleList('notesSection', notes.items, contentLink);
  renderSimpleList('pyqSection', pyqs.items, contentLink);
  renderSimpleList('syllabusSection', syllabus.syllabus, (item) => {
    const link = item.file_url ? ` · <a href="${item.file_url}" target="_blank">Open file</a>` : '';
    return `${item.subject} · ${item.title}${link}<p>${item.description || ''}</p>`;
  });
}

function contentLink(item) {
  return `<a href="${item.file_url}" target="_blank">${item.title}</a> · ${item.subject} · ${item.unit || item.year || 'General'}`;
}

function renderSimpleList(sectionId, items, formatter) {
  const box = document.querySelector(`#${sectionId} .activity-box`);
  if (!box) return;
  box.innerHTML = items.length ? '' : '<p>No content available yet.</p>';
  items.forEach((item) => {
    const row = document.createElement('p');
    row.innerHTML = formatter(item);
    box.appendChild(row);
  });
}

function logout() {
  if (!confirm('Are you sure you want to logout?')) return;
  localStorage.removeItem('access_token');
  window.location.href = 'login.html';
}
