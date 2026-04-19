const API = '/api';

const quotes = [
  'Small daily progress compounds into extraordinary results.',
  'Discipline is choosing what you want most over what you want now.',
  'Success is the sum of small efforts, repeated day in and day out.',
  'Today is your chance to build the tomorrow you want.',
  'Stay patient and trust your journey.'
];

function getDailyQuote() {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
  return quotes[dayOfYear % quotes.length];
}

async function fetchStudents() {
  const res = await fetch(`${API}/students`);
  return res.json();
}

async function incrementChapter(id) {
  await fetch(`${API}/students/${id}/increment`, { method: 'PATCH' });
}

async function deleteStudent(id) {
  await fetch(`${API}/students/${id}`, { method: 'DELETE' });
}

async function fetchLogs(studentId) {
  const res = await fetch(`${API}/logs/${studentId}`);
  return res.json();
}

async function createStudent(payload) {
  const res = await fetch(`${API}/students`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

async function updateStudent(id, payload) {
  const res = await fetch(`${API}/students/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

async function createLog(payload) {
  const res = await fetch(`${API}/logs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

async function loadDashboard() {
  const quoteEl = document.querySelector('#dailyQuote');
  const grid = document.querySelector('#studentGrid');
  const inactiveList = document.querySelector('#inactiveList');
  if (!grid) return;

  quoteEl.textContent = getDailyQuote();
  const students = await fetchStudents();

  grid.innerHTML = students.map((s) => `
    <article class="card ${s.atRisk ? 'at-risk' : ''}">
      <h3>${s.name}</h3>
      <p class="small">${s.completedChapters} / ${s.totalChapters} chapters</p>
      <div class="progress-wrap">
        <div class="progress-bar" style="width:${s.progressPercent}%"></div>
      </div>
      <p class="small">Progress: ${s.progressPercent}% ${s.atRisk ? '⚠️ At Risk' : ''}</p>
      <p class="small">Total Study Hours: ${s.totalHoursStudied || 0}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
        <button class="btn btn-accent" data-inc="${s._id}">+1 Chapter</button>
        <button class="btn" data-log="${s._id}">View Logs</button>
      </div>
      <div id="log-${s._id}" class="small" style="margin-top:8px;"></div>
    </article>`).join('');

  grid.querySelectorAll('[data-inc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await incrementChapter(btn.dataset.inc);
      await loadDashboard();
    });
  });

  grid.querySelectorAll('[data-log]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const data = await fetchLogs(btn.dataset.log);
      document.querySelector(`#log-${btn.dataset.log}`).textContent =
        `Weekly hours: ${data.weeklyHours || 0} | Streak: ${data.streak || 0} days`;
    });
  });

  const inactive = await fetch(`${API}/reminders/inactive`).then((r) => r.json());
  inactiveList.textContent = inactive.length
    ? `Inactive today: ${inactive.map((s) => s.name).join(', ')}`
    : 'Everyone has logged study time today 🎉';
}

async function loadStudentsPage() {
  const studentList = document.querySelector('#studentList');
  const form = document.querySelector('#studentForm');
  const logForm = document.querySelector('#logForm');
  if (!studentList || !form || !logForm) return;

  let editingId = null;

  async function render() {
    const students = await fetchStudents();
    studentList.innerHTML = students.map((s) => `
      <div class="card">
        <h3>${s.name}</h3>
        <p class="small">Subjects: ${(s.subjects || []).join(', ') || '—'}</p>
        <p class="small">Chapters: ${s.completedChapters}/${s.totalChapters}</p>
        <button class="btn" data-edit="${s._id}">Edit</button>
        <button class="btn btn-danger" data-del="${s._id}">Delete</button>
      </div>
    `).join('');

    studentList.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await deleteStudent(btn.dataset.del);
        await render();
      });
    });

    studentList.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const s = students.find((x) => x._id === btn.dataset.edit);
        editingId = s._id;
        form.name.value = s.name;
        form.subjects.value = (s.subjects || []).join(', ');
        form.totalChapters.value = s.totalChapters;
        form.completedChapters.value = s.completedChapters;
        form.querySelector('button').textContent = 'Update Student';
      });
    });

    logForm.studentId.innerHTML = students
      .map((s) => `<option value="${s._id}">${s.name}</option>`)
      .join('');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.value.trim(),
      subjects: form.subjects.value.split(',').map((s) => s.trim()).filter(Boolean),
      totalChapters: Number(form.totalChapters.value),
      completedChapters: Number(form.completedChapters.value || 0)
    };

    if (editingId) {
      await updateStudent(editingId, payload);
      editingId = null;
      form.querySelector('button').textContent = 'Create Student';
    } else {
      await createStudent(payload);
    }

    form.reset();
    await render();
  });

  logForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await createLog({
      studentId: logForm.studentId.value,
      subject: logForm.subject.value,
      hoursStudied: Number(logForm.hoursStudied.value),
      date: logForm.date.value || new Date().toISOString()
    });
    logForm.reset();
    alert('Study log added');
  });

  await render();
}

async function loadLeaderboard() {
  const tableBody = document.querySelector('#leaderboardBody');
  const canvas = document.querySelector('#weekChart');
  if (!tableBody) return;

  const data = await fetch(`${API}/leaderboard`).then((r) => r.json());
  tableBody.innerHTML = data.map((s, i) => `
    <tr>
      <td>#${i + 1}</td>
      <td>${s.name}</td>
      <td>${s.totalHours || 0}</td>
      <td>${s.completionPercentage || 0}%</td>
    </tr>
  `).join('');

  if (canvas && window.Chart) {
    new Chart(canvas, {
      type: 'bar',
      data: {
        labels: data.map((s) => s.name),
        datasets: [{
          label: 'Total Hours Studied',
          data: data.map((s) => s.totalHours || 0),
          backgroundColor: '#60a5fa'
        }]
      },
      options: { plugins: { legend: { labels: { color: '#dbeafe' } } }, scales: { y: { ticks: { color: '#dbeafe' } }, x: { ticks: { color: '#dbeafe' } } } }
    });
  }
}

loadDashboard();
loadStudentsPage();
loadLeaderboard();
