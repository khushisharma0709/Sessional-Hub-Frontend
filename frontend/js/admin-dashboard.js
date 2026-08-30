const API_BASE_URL = '';

document.addEventListener('DOMContentLoaded', () => {
  initializeNavigation();
  initializeLogout();
  buildAdminManager();
  loadAdminData();
});

function initializeNavigation() {
  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', (event) => {
      event.preventDefault();
      document.querySelectorAll('.nav-item').forEach((nav) => nav.classList.remove('active'));
      item.classList.add('active');
      showAdminPanel(item.textContent.trim().toLowerCase());
    });
  });
}

function initializeLogout() {
  const logoutButton = document.querySelector('.logout-btn');
  if (!logoutButton) return;

  logoutButton.addEventListener('click', () => {
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('access_token');
      window.location.href = 'login.html';
    }
  });
}

function buildAdminManager() {
  const content = document.querySelector('.dashboard-content');
  if (!content) return;

  const manager = document.createElement('section');
  manager.id = 'adminManager';
  manager.className = 'content-grid';
  manager.style.marginTop = '24px';
  manager.innerHTML = `
    <div class="content-card admin-panel" data-panel="students">
      <div class="card-header"><h3>Students</h3></div>
      <form class="admin-form" data-role="student">
        <input name="full_name" placeholder="Full name" required />
        <input name="username" placeholder="Username" required />
        <input name="gmail" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required />
        <button class="action-btn" type="submit">Add Student</button>
      </form>
      <div id="studentsList" class="activity-list"></div>
    </div>

    <div class="content-card admin-panel" data-panel="teachers">
      <div class="card-header"><h3>Teachers</h3></div>
      <form class="admin-form" data-role="teacher">
        <input name="full_name" placeholder="Full name" required />
        <input name="username" placeholder="Username" required />
        <input name="gmail" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required />
        <button class="action-btn" type="submit">Add Teacher</button>
      </form>
      <div id="teachersList" class="activity-list"></div>
    </div>

    <div class="content-card admin-panel" data-panel="subjects">
      <div class="card-header"><h3>Subjects</h3></div>
      <form id="subjectForm" class="admin-form">
        <input name="name" placeholder="Subject name" required />
        <input name="code" placeholder="Code" />
        <input name="units" type="number" min="0" value="5" />
        <label><input name="enabled" type="checkbox" checked /> Enabled</label>
        <button class="action-btn" type="submit">Save Subject</button>
      </form>
      <div id="subjectsList" class="activity-list"></div>
    </div>

    <div class="content-card admin-panel" data-panel="syllabus">
      <div class="card-header"><h3>Syllabus</h3></div>
      <form id="syllabusForm" class="admin-form">
        <input name="subject" placeholder="Subject" required />
        <input name="title" placeholder="Syllabus title" required />
        <textarea name="description" placeholder="Units / topics"></textarea>
        <button class="action-btn" type="submit">Add Syllabus</button>
      </form>
      <div id="syllabusList" class="activity-list"></div>
    </div>
  `;

  content.appendChild(manager);

  document.querySelectorAll('.admin-form[data-role]').forEach((form) => {
    form.addEventListener('submit', createUser);
  });
  document.getElementById('subjectForm').addEventListener('submit', saveSubject);
  document.getElementById('syllabusForm').addEventListener('submit', saveSyllabus);
}

function showAdminPanel(target) {
  document.querySelectorAll('.admin-panel').forEach((panel) => {
    panel.style.display = ['dashboard', panel.dataset.panel].includes(target) ? '' : 'none';
  });
}

async function requestJson(url, options = {}) {
  const response = await fetch(API_BASE_URL + url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || 'Request failed');
  return data;
}

async function loadAdminData() {
  const [summary, students, teachers, subjects, syllabus] = await Promise.all([
    requestJson('/api/admin/summary'),
    requestJson('/api/admin/users?role=student'),
    requestJson('/api/admin/users?role=teacher'),
    requestJson('/api/admin/subjects'),
    requestJson('/api/admin/syllabus'),
  ]);

  setStat('Total Students', summary.students);
  setStat('Total Teachers', summary.teachers);
  setStat('Papers Generated', summary.notes + summary.pyqs);
  setStat('Evaluations Done', summary.syllabus);

  renderUsers('studentsList', students.users);
  renderUsers('teachersList', teachers.users);
  renderSubjects(subjects.subjects);
  renderSyllabus(syllabus.syllabus);
}

function setStat(label, value) {
  document.querySelectorAll('.stats-card').forEach((card) => {
    if (card.querySelector('.stats-label')?.textContent.trim() === label) {
      card.querySelector('.stats-number').textContent = value;
    }
  });
}

async function createUser(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.role = form.dataset.role;
  await requestJson('/api/admin/users', { method: 'POST', body: JSON.stringify(payload) });
  form.reset();
  loadAdminData();
}

async function saveSubject(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const payload = {
    name: data.get('name'),
    code: data.get('code'),
    units: Number(data.get('units') || 0),
    enabled: data.get('enabled') === 'on',
  };
  await requestJson('/api/admin/subjects', { method: 'POST', body: JSON.stringify(payload) });
  form.reset();
  loadAdminData();
}

async function saveSyllabus(event) {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
  await requestJson('/api/admin/syllabus', { method: 'POST', body: JSON.stringify(payload) });
  event.currentTarget.reset();
  loadAdminData();
}

function renderUsers(targetId, users) {
  const target = document.getElementById(targetId);
  target.innerHTML = users.length ? '' : '<div class="activity-item">No records yet</div>';
  users.forEach((user) => {
    target.appendChild(row(`${user.full_name} (${user.username})`, () => deleteItem(`/api/admin/users/${user.id}`)));
  });
}

function renderSubjects(subjects) {
  const target = document.getElementById('subjectsList');
  target.innerHTML = subjects.length ? '' : '<div class="activity-item">No subjects yet</div>';
  subjects.forEach((subject) => {
    target.appendChild(row(`${subject.name} · ${subject.code || 'No code'} · ${subject.units} units`, () => deleteItem(`/api/admin/subjects/${subject.id}`)));
  });
}

function renderSyllabus(items) {
  const target = document.getElementById('syllabusList');
  target.innerHTML = items.length ? '' : '<div class="activity-item">No syllabus yet</div>';
  items.forEach((item) => {
    target.appendChild(row(`${item.subject} · ${item.title}`, () => deleteItem(`/api/admin/syllabus/${item.id}`)));
  });
}

function row(text, onDelete) {
  const item = document.createElement('div');
  item.className = 'activity-item';
  item.style.display = 'flex';
  item.style.justifyContent = 'space-between';
  item.style.gap = '12px';
  item.innerHTML = `<span>${text}</span><button class="action-btn" type="button">Remove</button>`;
  item.querySelector('button').addEventListener('click', onDelete);
  return item;
}

async function deleteItem(url) {
  if (!confirm('Remove this item?')) return;
  await fetch(url, { method: 'DELETE' });
  loadAdminData();
}
