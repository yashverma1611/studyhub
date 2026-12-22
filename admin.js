import {
  signInWithEmailAndPassword,
  signOut,
} from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-auth.js';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  deleteDoc,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-storage.js';

import { auth, db, storage, isAdminRoute } from './firebase-init.js';
import { SEMESTERS } from './syllabus-data.js';
import { getSubjectUnits } from './revision-helpers.js';

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const MAX_INLINE_PDF_BYTES = 650 * 1024;
const MAX_STORAGE_PDF_BYTES = 50 * 1024 * 1024;

const adminState = {
  adminProfile: null,
  pendingOtpHash: null,
  pendingOtpExpiresAt: 0,
  pendingOtpAttempts: 0,
  otpVerified: false,
  users: [],
  membersBySem: {},
  attemptsBySem: {},
  pdfs: [],
  activeTab: 'students',
};

const el = (id) => document.getElementById(id);

function maskEmail(email) {
  const [local, domain] = String(email || '').split('@');
  if (!local || !domain) return 'your registered email';
  const head = local.slice(0, 2);
  return `${head}${'*'.repeat(Math.max(2, local.length - 2))}@${domain}`;
}

function adminAuthEmail(username) {
  const clean = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  return clean ? `${clean}@admin.study-tracker.local` : '';
}

async function sha256Hex(text) {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSixDigitOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

function formatDuration(sec) {
  const s = Number(sec || 0);
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const rem = String(s % 60).padStart(2, '0');
  return `${m}:${rem}`;
}

function semMeta(semNum) {
  return SEMESTERS.find((s) => s.semester === Number(semNum)) || SEMESTERS[0];
}

function showAdminScreen(mode) {
  el('adminPortalScreen').hidden = mode !== 'login';
  el('adminApp').hidden = mode !== 'dashboard';
}

function hideAllStudentViewsForAdmin() {
  el('authScreen').hidden = true;
  el('onboardingScreen').hidden = true;
  el('app').hidden = true;
}

async function dispatchEmailOtp(adminDoc, otpCode) {
  const recipient = (adminDoc.email || '').trim();
  if (!recipient) {
    throw new Error('No admin email configured in Firestore admins/{uid}.');
  }

  // Option A: EmailJS (designed for browser/static GitHub Pages, public key only)
  if (adminDoc.emailjsServiceId && adminDoc.emailjsTemplateId && adminDoc.emailjsPublicKey) {
    const resp = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: adminDoc.emailjsServiceId,
        template_id: adminDoc.emailjsTemplateId,
        user_id: adminDoc.emailjsPublicKey,
        template_params: {
          to_email: recipient,
          email: recipient,
          otp_code: otpCode,
          passcode: otpCode,
          admin_username: adminDoc.username,
          expires_minutes: '5',
        },
      }),
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`EmailJS failed (${resp.status}): ${txt || 'Check your EmailJS IDs and template.'}`);
    }
    return;
  }

  // Option B: Optional custom Apps Script / webhook endpoint configured in admins/{uid}
  if (adminDoc.otpWebhookUrl) {
    const resp = await fetch(adminDoc.otpWebhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to_email: recipient,
        otp_code: otpCode,
        username: adminDoc.username,
      }),
    });
    if (!resp.ok) {
      throw new Error(`OTP delivery webhook failed (${resp.status}).`);
    }
    return;
  }

  throw new Error(
    'Email OTP delivery is not configured on admins/{uid}. Add emailjsServiceId, emailjsTemplateId & emailjsPublicKey (or otpWebhookUrl) in Firestore.'
  );
}

async function issueNewOtp() {
  const otp = generateSixDigitOtp();
  adminState.pendingOtpHash = await sha256Hex(otp);
  adminState.pendingOtpExpiresAt = Date.now() + OTP_TTL_MS;
  adminState.pendingOtpAttempts = 0;

  await dispatchEmailOtp(adminState.adminProfile, otp);
  el('adminOtpHint').textContent = `A 6-digit OTP was sent to ${maskEmail(adminState.adminProfile.email)} (valid for 5 minutes).`;
}

function resetAdminAuthUI() {
  adminState.adminProfile = null;
  adminState.pendingOtpHash = null;
  adminState.pendingOtpExpiresAt = 0;
  adminState.pendingOtpAttempts = 0;
  adminState.otpVerified = false;
  el('adminPasswordForm').hidden = false;
  el('adminOtpForm').hidden = true;
  el('adminPassword').value = '';
  el('adminOtpInput').value = '';
  el('adminAuthError').textContent = '';
}

function populateAdminSemesterFilters() {
  const stuSem = el('adminFilterSemester');
  const lbSem = el('adminLbSemester');
  const pdfSem = el('adminPdfSemester');
  const pdfFilterSem = el('adminPdfFilterSem');
  [stuSem, lbSem, pdfSem, pdfFilterSem].forEach((sel) => {
    if (!sel) return;
    sel.innerHTML = '';
    if (sel === stuSem || sel === pdfFilterSem) {
      const allOpt = document.createElement('option');
      allOpt.value = 'all';
      allOpt.textContent = 'All Semesters (1–6)';
      sel.appendChild(allOpt);
    }
    SEMESTERS.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = String(s.semester);
      opt.textContent = s.title;
      sel.appendChild(opt);
    });
  });
  populateAdminPdfSubjectSelect();
}

function populateAdminPdfSubjectSelect() {
  const sem = Number(el('adminPdfSemester')?.value || 1);
  const meta = semMeta(sem);
  const sel = el('adminPdfSubject');
  if (!sel) return;
  sel.innerHTML = '';
  meta.subjects.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.code;
    opt.textContent = s.paper_code ? `${s.paper_code} · ${s.name}` : s.name;
    sel.appendChild(opt);
  });
}

/* ======================== ADMIN AUTH HANDLERS ======================== */

el('adminPasswordForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  el('adminAuthError').textContent = '';

  const username = el('adminUsername').value.trim();
  const password = el('adminPassword').value;
  if (!username || !password) {
    el('adminAuthError').textContent = 'Enter your admin username and password.';
    return;
  }

  const emailId = adminAuthEmail(username);
  if (!emailId) {
    el('adminAuthError').textContent = 'Enter a valid admin username.';
    return;
  }

  const btn = el('adminStep1Btn');
  btn.disabled = true;
  btn.textContent = 'Verifying…';

  try {
    const cred = await signInWithEmailAndPassword(auth, emailId, password);
    const snap = await getDoc(doc(db, 'admins', cred.user.uid));
    if (!snap.exists() || snap.data().active !== true) {
      await signOut(auth);
      throw new Error('This account is not authorized in admins/{uid}.');
    }
    adminState.adminProfile = { uid: cred.user.uid, ...snap.data() };
    await issueNewOtp();
    el('adminPassword').value = '';
    el('adminPasswordForm').hidden = true;
    el('adminOtpForm').hidden = false;
    el('adminOtpInput').focus();
  } catch (err) {
    const msg =
      err?.code === 'auth/invalid-credential' ||
      err?.code === 'auth/user-not-found' ||
      err?.code === 'auth/wrong-password'
        ? 'Incorrect admin username or password.'
        : (err?.message || 'Admin login failed.').replace('Firebase: ', '');
    el('adminAuthError').textContent = msg;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Continue to Email OTP';
  }
});

el('adminOtpForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  el('adminAuthError').textContent = '';

  const code = el('adminOtpInput').value.trim();
  if (!/^\d{6}$/.test(code)) {
    el('adminAuthError').textContent = 'Enter the 6-digit numeric OTP from your email.';
    return;
  }
  if (!adminState.pendingOtpHash || Date.now() > adminState.pendingOtpExpiresAt) {
    el('adminAuthError').textContent = 'OTP expired. Click Resend OTP.';
    return;
  }
  if (adminState.pendingOtpAttempts >= MAX_OTP_ATTEMPTS) {
    el('adminAuthError').textContent = 'Too many wrong attempts. Request a new OTP.';
    return;
  }

  adminState.pendingOtpAttempts += 1;
  const candidateHash = await sha256Hex(code);
  if (candidateHash !== adminState.pendingOtpHash) {
    const left = MAX_OTP_ATTEMPTS - adminState.pendingOtpAttempts;
    el('adminAuthError').textContent = `Invalid OTP. ${left} attempt(s) remaining.`;
    return;
  }

  adminState.otpVerified = true;
  adminState.pendingOtpHash = null;
  el('adminOtpInput').value = '';
  await enterAdminDashboard();
});

el('adminResendOtpBtn').addEventListener('click', async () => {
  el('adminAuthError').textContent = '';
  if (!adminState.adminProfile) return;
  try {
    await issueNewOtp();
  } catch (err) {
    el('adminAuthError').textContent = err.message || 'Could not resend OTP.';
  }
});

el('adminBackToStep1Btn').addEventListener('click', async () => {
  await signOut(auth);
  resetAdminAuthUI();
});

el('adminSignOutBtn').addEventListener('click', async () => {
  await signOut(auth);
  resetAdminAuthUI();
  showAdminScreen('login');
});

el('adminBackStudentBtn').addEventListener('click', () => {
  window.location.hash = '';
});

/* ======================== ADMIN DASHBOARD DATA & RENDERING ======================== */

async function enterAdminDashboard() {
  hideAllStudentViewsForAdmin();
  showAdminScreen('dashboard');
  el('adminChip').textContent = `Admin: @${adminState.adminProfile.username}`;
  populateAdminSemesterFilters();
  switchAdminTab('students');
  await refreshAdminData();
}

async function refreshAdminData() {
  el('adminStatusLine').textContent = 'Loading all 6 semesters, students, and scoreboards…';

  try {
    const usersSnap = await getDocs(collection(db, 'users'));
    adminState.users = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    const membersBySem = {};
    const attemptsBySem = {};
    await Promise.all(
      SEMESTERS.map(async (s) => {
        const semKey = String(s.semester);
        const [memSnap, attSnap] = await Promise.all([
          getDocs(collection(db, 'semesters', semKey, 'members')),
          getDocs(collection(db, 'semesters', semKey, 'quizAttempts')),
        ]);
        membersBySem[semKey] = {};
        memSnap.docs.forEach((d) => {
          membersBySem[semKey][d.id] = d.data();
        });
        attemptsBySem[semKey] = attSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      })
    );
    adminState.membersBySem = membersBySem;
    adminState.attemptsBySem = attemptsBySem;

    renderAdminTopStats();
    populateClassLabelFilter();
    renderAdminStudentsTable();
    initAdminUnitLeaderboardSelectors();
    renderAdminScoreboards();
    await loadAdminPdfs();
    el('adminStatusLine').textContent = `Loaded ${adminState.users.length} student(s) across 6 semesters · ${new Date().toLocaleTimeString()}`;
  } catch (err) {
    el('adminStatusLine').textContent = `Load error: ${err.message || err}`;
  }
}

function getMergedStudentRows() {
  return adminState.users
    .map((u) => {
      const semKey = String(u.semester || 1);
      const member = adminState.membersBySem[semKey]?.[u.uid] || {};
      return {
        ...u,
        topicsDone: member.topicsDone ?? 0,
        topicsTotal: member.topicsTotal ?? 0,
        syllabusPct: member.syllabusPct ?? 0,
        totalQuizScore: member.totalQuizScore ?? 0,
        totalQuizPossible: member.totalQuizPossible ?? 0,
        unitsQuizzed: member.unitsQuizzed ?? 0,
        avgQuizPct: member.avgQuizPct ?? 0,
        unitBestScores: member.unitBestScores || {},
      };
    })
    .sort((a, b) => {
      if (Number(a.semester) !== Number(b.semester)) return Number(a.semester) - Number(b.semester);
      return (a.fullName || '').localeCompare(b.fullName || '');
    });
}

function renderAdminTopStats() {
  const rows = getMergedStudentRows();
  el('adminTotalStudents').textContent = String(rows.length);

  let totalQuizzes = 0;
  Object.values(adminState.attemptsBySem).forEach((arr) => {
    totalQuizzes += arr.length;
  });
  el('adminTotalQuizzes').textContent = String(totalQuizzes);

  const uniqueClasses = new Set(rows.map((r) => `${r.semester}:${r.classLabel || ''}`));
  el('adminClassCount').textContent = String(uniqueClasses.size);

  const pillsWrap = el('adminSemDistribution');
  pillsWrap.innerHTML = '';
  SEMESTERS.forEach((s) => {
    const cnt = rows.filter((r) => Number(r.semester) === s.semester).length;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'rev-unit-pill';
    pill.textContent = `Sem ${s.semester}: ${cnt} student${cnt === 1 ? '' : 's'}`;
    pill.addEventListener('click', () => {
      switchAdminTab('students');
      el('adminFilterSemester').value = String(s.semester);
      populateClassLabelFilter();
      renderAdminStudentsTable();
    });
    pillsWrap.appendChild(pill);
  });
}

function populateClassLabelFilter() {
  const semFilter = el('adminFilterSemester').value;
  const clsSel = el('adminFilterClass');
  const prev = clsSel.value;
  clsSel.innerHTML = '';

  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = 'All Classes / Sections';
  clsSel.appendChild(allOpt);

  const labels = new Set();
  adminState.users.forEach((u) => {
    if (semFilter === 'all' || String(u.semester) === semFilter) {
      if (u.classLabel) labels.add(u.classLabel);
    }
  });
  Array.from(labels)
    .sort()
    .forEach((lbl) => {
      const opt = document.createElement('option');
      opt.value = lbl;
      opt.textContent = lbl;
      clsSel.appendChild(opt);
    });
  if (prev && Array.from(labels).includes(prev)) {
    clsSel.value = prev;
  }
}

function filteredStudents() {
  const semFilter = el('adminFilterSemester').value;
  const clsFilter = el('adminFilterClass').value;
  const q = el('adminSearchInput').value.trim().toLowerCase();

  return getMergedStudentRows().filter((r) => {
    if (semFilter !== 'all' && String(r.semester) !== semFilter) return false;
    if (clsFilter !== 'all' && r.classLabel !== clsFilter) return false;
    if (q) {
      const hay = `${r.fullName} ${r.username} ${r.contactEmail} ${r.phone} ${r.classLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function renderAdminStudentsTable() {
  const tbody = el('adminStudentsBody');
  tbody.innerHTML = '';
  const list = filteredStudents();

  if (list.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 8;
    td.style.color = 'var(--text-faint)';
    td.textContent = 'No students match the selected class/semester filter.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  list.forEach((s) => {
    const tr = document.createElement('tr');

    const tdName = document.createElement('td');
    tdName.textContent = `${s.fullName} (@${s.username})`;

    const tdClass = document.createElement('td');
    tdClass.textContent = `Sem ${s.semester} · ${s.classLabel}`;

    const tdDob = document.createElement('td');
    tdDob.textContent = s.dob || '—';

    const tdPhone = document.createElement('td');
    tdPhone.textContent = s.phone || '—';

    const tdEmail = document.createElement('td');
    tdEmail.textContent = s.contactEmail || '—';

    const tdSyl = document.createElement('td');
    tdSyl.textContent = `${s.syllabusPct}% (${s.topicsDone}/${s.topicsTotal})`;

    const tdQuiz = document.createElement('td');
    tdQuiz.textContent = s.totalQuizPossible
      ? `${s.totalQuizScore}/${s.totalQuizPossible} (${s.avgQuizPct}%)`
      : '0';

    const tdAct = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-secondary-sm';
    btn.textContent = 'View Details';
    btn.addEventListener('click', () => openStudentDetailsModal(s));
    tdAct.appendChild(btn);

    tr.appendChild(tdName);
    tr.appendChild(tdClass);
    tr.appendChild(tdDob);
    tr.appendChild(tdPhone);
    tr.appendChild(tdEmail);
    tr.appendChild(tdSyl);
    tr.appendChild(tdQuiz);
    tr.appendChild(tdAct);
    tbody.appendChild(tr);
  });
}

async function openStudentDetailsModal(student) {
  el('adminStuModalName').textContent = `${student.fullName} (@${student.username})`;
  el('adminStuModalSub').textContent = `BCA Semester ${student.semester} · ${student.classLabel}`;

  const body = el('adminStuModalBody');
  body.innerHTML = '';

  const infoGrid = document.createElement('div');
  infoGrid.className = 'admin-detail-grid';
  const fields = [
    ['Full Name', student.fullName],
    ['Username', `@${student.username}`],
    ['Semester', `BCA Semester ${student.semester}`],
    ['Class / Section', student.classLabel],
    ['Date of Birth', student.dob],
    ['Phone Number', student.phone],
    ['Email', student.contactEmail],
    ['Student UID', student.uid],
    ['Syllabus Progress', `${student.syllabusPct}% (${student.topicsDone}/${student.topicsTotal} topics)`],
    ['Total Quiz Score', `${student.totalQuizScore} / ${student.totalQuizPossible} (Avg ${student.avgQuizPct}%)`],
  ];
  fields.forEach(([label, val]) => {
    const box = document.createElement('div');
    box.className = 'admin-detail-box';
    const k = document.createElement('div');
    k.className = 'admin-detail-k';
    k.textContent = label;
    const v = document.createElement('div');
    v.className = 'admin-detail-v';
    v.textContent = String(val || '—');
    box.appendChild(k);
    box.appendChild(v);
    infoGrid.appendChild(box);
  });
  body.appendChild(infoGrid);

  // Fetch per-subject progress directly (permitted by isAdmin() rule)
  const progHeading = document.createElement('h3');
  progHeading.style.margin = '16px 0 8px';
  progHeading.textContent = 'Subject-Wise Progress';
  body.appendChild(progHeading);

  const progContainer = document.createElement('div');
  progContainer.textContent = 'Loading subject progress…';
  body.appendChild(progContainer);

  try {
    const progSnap = await getDoc(doc(db, 'semesters', String(student.semester), 'progress', student.uid));
    const subjectsData = progSnap.exists() ? progSnap.data().subjects || {} : {};
    const meta = semMeta(student.semester);
    progContainer.innerHTML = '';

    meta.subjects.forEach((subj) => {
      const subjProg = subjectsData[subj.code] || {};
      let done = 0;
      subj.topics.forEach((_, idx) => {
        if (subjProg[String(idx + 1)]?.done) done += 1;
      });
      const pct = subj.topics.length ? Math.round((done / subj.topics.length) * 100) : 0;

      const row = document.createElement('div');
      row.className = 'qa-preview-item';
      row.textContent = `${subj.paper_code ? subj.paper_code + ' · ' : ''}${subj.name}: ${done} / ${subj.topics.length} topics (${pct}%)`;
      progContainer.appendChild(row);
    });
  } catch (err) {
    progContainer.textContent = `Could not load subject breakdown: ${err.message}`;
  }

  // Unit quiz history
  const attemptsHeading = document.createElement('h3');
  attemptsHeading.style.margin = '16px 0 8px';
  attemptsHeading.textContent = 'Quiz History';
  body.appendChild(attemptsHeading);

  const attempts = (adminState.attemptsBySem[String(student.semester)] || []).filter(
    (a) => a.uid === student.uid
  );
  if (attempts.length === 0) {
    const p = document.createElement('p');
    p.className = 'muted-sub';
    p.textContent = 'No unit quizzes completed yet.';
    body.appendChild(p);
  } else {
    attempts.forEach((a) => {
      const item = document.createElement('div');
      item.className = 'qa-preview-item';
      item.textContent = `${a.subjectCode.toUpperCase()} · Unit ${Number(a.unitIndex) + 1} — ${a.score}/${a.totalQuestions} (${a.percentage}%) in ${formatDuration(a.timeTakenSec)}`;
      body.appendChild(item);
    });
  }

  el('adminStudentDialog').showModal();
}

/* ======================== ADMIN SCOREBOARDS ======================== */

function initAdminUnitLeaderboardSelectors() {
  const sem = Number(el('adminLbSemester').value || 1);
  const meta = semMeta(sem);
  const subjSel = el('adminLbSubject');
  const prevSubj = subjSel.value;
  subjSel.innerHTML = '';
  meta.subjects.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.code;
    opt.textContent = `${s.paper_code ? s.paper_code + ' · ' : ''}${s.name}`;
    subjSel.appendChild(opt);
  });
  if (prevSubj && meta.subjects.some((s) => s.code === prevSubj)) {
    subjSel.value = prevSubj;
  }
  populateAdminUnitSelect(sem, subjSel.value);
}

function populateAdminUnitSelect(sem, subjCode) {
  const unitSel = el('adminLbUnit');
  const prev = unitSel.value;
  unitSel.innerHTML = '';
  const { units } = getSubjectUnits(sem, subjCode);
  units.forEach((u) => {
    const opt = document.createElement('option');
    opt.value = String(u.unitIndex);
    opt.textContent = u.unitName;
    unitSel.appendChild(opt);
  });
  if (prev && units.some((u) => String(u.unitIndex) === prev)) {
    unitSel.value = prev;
  }
}

function renderAdminScoreboards() {
  const sem = Number(el('adminLbSemester').value || 1);
  const semKey = String(sem);
  const members = Object.values(adminState.membersBySem[semKey] || {});

  // 1. Semester Scoreboard
  const semBody = el('adminSemScoreboardBody');
  semBody.innerHTML = '';
  const rankedSem = [...members].sort((a, b) => {
    if ((b.totalQuizScore || 0) !== (a.totalQuizScore || 0)) {
      return (b.totalQuizScore || 0) - (a.totalQuizScore || 0);
    }
    if ((b.avgQuizPct || 0) !== (a.avgQuizPct || 0)) {
      return (b.avgQuizPct || 0) - (a.avgQuizPct || 0);
    }
    return (b.topicsDone || 0) - (a.topicsDone || 0);
  });

  if (rankedSem.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.style.color = 'var(--text-faint)';
    td.textContent = `No students enrolled in BCA Semester ${sem} yet.`;
    tr.appendChild(td);
    semBody.appendChild(tr);
  } else {
    rankedSem.forEach((r, idx) => {
      const tr = document.createElement('tr');
      const tdRank = document.createElement('td');
      tdRank.className = 'rank-badge';
      tdRank.textContent = `#${idx + 1}`;
      const tdName = document.createElement('td');
      tdName.textContent = `${r.fullName} (@${r.username})`;
      const tdCls = document.createElement('td');
      tdCls.textContent = r.classLabel || `BCA Semester ${sem}`;
      const tdScore = document.createElement('td');
      tdScore.textContent = r.totalQuizPossible ? `${r.totalQuizScore}/${r.totalQuizPossible}` : '0';
      const tdAvg = document.createElement('td');
      tdAvg.textContent = `${r.avgQuizPct || 0}% (${r.unitsQuizzed || 0} units)`;
      const tdSyl = document.createElement('td');
      tdSyl.textContent = `${r.syllabusPct || 0}% (${r.topicsDone || 0}/${r.topicsTotal || 0})`;

      tr.appendChild(tdRank);
      tr.appendChild(tdName);
      tr.appendChild(tdCls);
      tr.appendChild(tdScore);
      tr.appendChild(tdAvg);
      tr.appendChild(tdSyl);
      semBody.appendChild(tr);
    });
  }

  // 2. Unit Individual Leaderboard
  const subjCode = el('adminLbSubject').value;
  const unitIdx = el('adminLbUnit').value;
  const unitKey = `${subjCode}_${unitIdx}`;
  const unitBody = el('adminUnitLeaderboardBody');
  unitBody.innerHTML = '';

  const unitRows = [];
  members.forEach((m) => {
    const best = m.unitBestScores?.[unitKey];
    if (best) {
      unitRows.push({
        fullName: m.fullName,
        username: m.username,
        classLabel: m.classLabel,
        ...best,
      });
    }
  });
  unitRows.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.timeSec - b.timeSec;
  });

  if (unitRows.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.style.color = 'var(--text-faint)';
    td.textContent = 'No unit quiz attempts recorded for this unit yet.';
    tr.appendChild(td);
    unitBody.appendChild(tr);
  } else {
    unitRows.forEach((r, idx) => {
      const tr = document.createElement('tr');
      const tdRank = document.createElement('td');
      tdRank.className = 'rank-badge';
      tdRank.textContent = `#${idx + 1}`;
      const tdName = document.createElement('td');
      tdName.textContent = `${r.fullName} (@${r.username})`;
      const tdScore = document.createElement('td');
      tdScore.textContent = `${r.score}/${r.total} (${r.pct}%)`;
      const tdTime = document.createElement('td');
      tdTime.textContent = formatDuration(r.timeSec);
      const tdAtt = document.createElement('td');
      tdAtt.textContent = String(r.attempts || 1);

      tr.appendChild(tdRank);
      tr.appendChild(tdName);
      tr.appendChild(tdScore);
      tr.appendChild(tdTime);
      tr.appendChild(tdAtt);
      unitBody.appendChild(tr);
    });
  }
}

/* ======================== ADMIN PDF UPLOAD & MANAGEMENT ======================== */

function pdfUnitLabel(unitIndex) {
  const idx = Number(unitIndex);
  if (idx === -1) return 'Full Subject';
  const roman = ['I', 'II', 'III', 'IV', 'V'];
  return roman[idx] ? `Unit ${roman[idx]}` : `Unit ${idx + 1}`;
}

function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!n) return 'External Link';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function uint8ToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function decodePdfBase64Bytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function loadAdminPdfs() {
  const semFilter = el('adminPdfFilterSem')?.value || 'all';
  const wrap = el('adminPdfsList');
  if (!wrap) return;
  wrap.innerHTML = '';

  try {
    const semsToFetch = semFilter === 'all'
      ? SEMESTERS.map((s) => String(s.semester))
      : [String(semFilter)];

    const snaps = await Promise.all(
      semsToFetch.map((semKey) => getDocs(collection(db, 'semesters', semKey, 'pdfs')))
    );
    const list = [];
    snaps.forEach((snap) => {
      snap.docs.forEach((d) => list.push({ id: d.id, ...d.data() }));
    });
    list.sort((a, b) => {
      const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return tb - ta;
    });
    adminState.pdfs = list;
  } catch (err) {
    adminState.pdfs = [];
    const p = document.createElement('p');
    p.className = 'auth-error';
    p.textContent = err.message || 'Could not load PDFs.';
    wrap.appendChild(p);
    return;
  }

  if (adminState.pdfs.length === 0) {
    const p = document.createElement('p');
    p.className = 'muted-sub';
    p.textContent = 'No PYQs or Important Questions PDFs uploaded yet.';
    wrap.appendChild(p);
    return;
  }

  adminState.pdfs.forEach((pdf) => {
    const card = document.createElement('div');
    card.className = 'pdf-card';

    const main = document.createElement('div');
    main.className = 'pdf-card-main';
    const titleRow = document.createElement('div');
    titleRow.className = 'pdf-title-row';

    const badge = document.createElement('span');
    badge.className = `pdf-badge ${pdf.pdfType === 'important' ? 'important' : 'pyq'}`;
    badge.textContent = pdf.pdfType === 'important' ? 'Important Qs' : 'PYQ PDF';

    const title = document.createElement('span');
    title.className = 'pdf-title';
    title.textContent = pdf.title;

    titleRow.appendChild(badge);
    titleRow.appendChild(title);

    const meta = document.createElement('div');
    meta.className = 'pdf-meta';
    meta.textContent = `Sem ${pdf.semester} · ${String(pdf.subjectCode || '').toUpperCase()} · ${pdfUnitLabel(pdf.unitIndex)} · ${pdf.fileName || 'PDF'} · ${formatFileSize(pdf.fileSize)}`;

    main.appendChild(titleRow);
    main.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'pdf-actions';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn-secondary-sm';
    openBtn.textContent = '↗ Open';
    openBtn.addEventListener('click', () => {
      if (pdf.storageMode === 'inline' && pdf.pdfBase64) {
        const bytes = decodePdfBase64Bytes(pdf.pdfBase64);
        const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        window.open(url, '_blank', 'noopener,noreferrer');
        setTimeout(() => URL.revokeObjectURL(url), 15000);
      } else if (typeof pdf.downloadUrl === 'string' && pdf.downloadUrl.startsWith('https://')) {
        window.open(pdf.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-danger-sm';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', async () => {
      if (!window.confirm(`Delete "${pdf.title}"?`)) return;
      await deleteDoc(doc(db, 'semesters', String(pdf.semester), 'pdfs', pdf.id));
      if (pdf.storageMode === 'storage' && pdf.storagePath) {
        await deleteObject(ref(storage, pdf.storagePath)).catch(() => {});
      }
      await loadAdminPdfs();
    });

    actions.appendChild(openBtn);
    actions.appendChild(delBtn);
    card.appendChild(main);
    card.appendChild(actions);
    wrap.appendChild(card);
  });
}

el('adminPdfSemester').addEventListener('change', populateAdminPdfSubjectSelect);
el('adminPdfFilterSem').addEventListener('change', loadAdminPdfs);

el('adminPdfForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fb = el('adminPdfFeedback');
  fb.classList.remove('err');
  fb.textContent = '';

  const semester = Number(el('adminPdfSemester').value);
  const subjectCode = el('adminPdfSubject').value;
  const unitIndex = Number(el('adminPdfUnit').value);
  const pdfType = el('adminPdfType').value;
  const title = el('adminPdfTitle').value.trim();
  const file = el('adminPdfFile').files?.[0] || null;
  const extUrl = el('adminPdfUrl').value.trim();

  if (!title || title.length > 140) {
    fb.classList.add('err');
    fb.textContent = 'Enter a PDF title (1–140 chars).';
    return;
  }
  if (!subjectCode) {
    fb.classList.add('err');
    fb.textContent = 'Select a subject.';
    return;
  }

  const btn = el('adminPdfUploadBtn');
  btn.disabled = true;
  btn.textContent = 'Uploading…';

  try {
    let storageMode = '';
    let downloadUrl = '';
    let storagePath = '';
    let pdfBase64 = '';
    let fileName = '';
    let fileSize = 0;

    if (file) {
      if (file.size === 0 || file.size > MAX_STORAGE_PDF_BYTES) {
        throw new Error('PDF file must be non-empty and under 50 MB.');
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (
        bytes.length < 5 ||
        bytes[0] !== 0x25 ||
        bytes[1] !== 0x50 ||
        bytes[2] !== 0x44 ||
        bytes[3] !== 0x46 ||
        bytes[4] !== 0x2d
      ) {
        throw new Error('Selected file is not a valid PDF (%PDF- signature missing).');
      }

      fileName = (file.name || `${subjectCode}.pdf`).slice(0, 180);
      fileSize = bytes.length;

      // Prefer Firebase Storage when available & <= 50 MB; for <= 650 KB fall back to inline Firestore doc seamlessly
      let uploadedViaStorage = false;
      try {
        const cleanName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
        storagePath = `studyPdfs/${semester}/${subjectCode}_${Date.now()}_${cleanName}`.slice(0, 300);
        const objRef = ref(storage, storagePath);
        await uploadBytes(objRef, bytes, { contentType: 'application/pdf' });
        downloadUrl = await getDownloadURL(objRef);
        storageMode = 'storage';
        uploadedViaStorage = true;
      } catch (storageErr) {
        storagePath = '';
        downloadUrl = '';
        if (bytes.length <= MAX_INLINE_PDF_BYTES) {
          storageMode = 'inline';
          pdfBase64 = uint8ToBase64(bytes);
        } else {
          throw new Error(
            `Storage upload failed (${storageErr.code || storageErr.message}). For files over 650 KB, either enable Firebase Storage + storage.rules or paste an https:// Google Drive PDF link.`
          );
        }
      }
      if (uploadedViaStorage) {
        pdfBase64 = '';
      }
    } else if (extUrl) {
      if (!extUrl.startsWith('https://') || extUrl.length > 1000 || extUrl.length < 8) {
        throw new Error('External PDF URL must start with https:// (8–1000 chars).');
      }
      storageMode = 'url';
      downloadUrl = extUrl;
      fileName = 'external-link.pdf';
      fileSize = 0;
    } else {
      throw new Error('Select a .pdf file or paste an https:// PDF link.');
    }

    const uploadedBy = (adminState.adminProfile?.username || 'admin').slice(0, 80);
    await addDoc(collection(db, 'semesters', String(semester), 'pdfs'), {
      uid: adminState.adminProfile.uid,
      uploadedBy: uploadedBy.length >= 2 ? uploadedBy : 'admin',
      semester,
      subjectCode,
      unitIndex,
      pdfType,
      title,
      fileName,
      fileSize,
      storageMode,
      downloadUrl,
      storagePath,
      pdfBase64,
      createdAt: serverTimestamp(),
    });

    el('adminPdfTitle').value = '';
    el('adminPdfFile').value = '';
    el('adminPdfUrl').value = '';
    fb.textContent = storageMode === 'inline'
      ? 'PDF saved directly to Firestore & published to students!'
      : 'PDF uploaded & published to students!';
    await loadAdminPdfs();
  } catch (err) {
    fb.classList.add('err');
    fb.textContent = (err?.message || 'Upload failed.').replace('Firebase: ', '');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Upload PDF';
  }
});

/* ======================== TABS, FILTERS, CSV & ROUTING ======================== */

function switchAdminTab(tab) {
  adminState.activeTab = tab;
  el('adminTabStudents').classList.toggle('active', tab === 'students');
  el('adminTabScoreboard').classList.toggle('active', tab === 'scoreboard');
  el('adminTabPdfs').classList.toggle('active', tab === 'pdfs');
  el('adminStudentsView').hidden = tab !== 'students';
  el('adminScoreboardView').hidden = tab !== 'scoreboard';
  el('adminPdfsView').hidden = tab !== 'pdfs';
}

el('adminTabStudents').addEventListener('click', () => switchAdminTab('students'));
el('adminTabScoreboard').addEventListener('click', () => switchAdminTab('scoreboard'));
el('adminTabPdfs').addEventListener('click', () => switchAdminTab('pdfs'));
el('adminRefreshBtn').addEventListener('click', refreshAdminData);

el('adminFilterSemester').addEventListener('change', () => {
  populateClassLabelFilter();
  renderAdminStudentsTable();
});
el('adminFilterClass').addEventListener('change', renderAdminStudentsTable);
el('adminSearchInput').addEventListener('input', renderAdminStudentsTable);

el('adminLbSemester').addEventListener('change', () => {
  initAdminUnitLeaderboardSelectors();
  renderAdminScoreboards();
});
el('adminLbSubject').addEventListener('change', () => {
  populateAdminUnitSelect(Number(el('adminLbSemester').value), el('adminLbSubject').value);
  renderAdminScoreboards();
});
el('adminLbUnit').addEventListener('change', renderAdminScoreboards);

el('closeAdminStuModalBtn').addEventListener('click', () => el('adminStudentDialog').close());

el('adminExportCsvBtn').addEventListener('click', () => {
  const rows = filteredStudents();
  const headers = [
    'Full Name',
    'Username',
    'Semester',
    'Class',
    'DOB',
    'Phone',
    'Email',
    'Syllabus %',
    'Topics Done',
    'Topics Total',
    'Quiz Score',
    'Quiz Possible',
    'Avg Quiz %',
  ];
  const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [headers.map(csvEsc).join(',')];
  rows.forEach((r) => {
    lines.push(
      [
        r.fullName,
        r.username,
        r.semester,
        r.classLabel,
        r.dob,
        r.phone,
        r.contactEmail,
        r.syllabusPct,
        r.topicsDone,
        r.topicsTotal,
        r.totalQuizScore,
        r.totalQuizPossible,
        r.avgQuizPct,
      ]
        .map(csvEsc)
        .join(',')
    );
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bca-students-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

function handleAdminHashRoute() {
  if (isAdminRoute()) {
    hideAllStudentViewsForAdmin();
    if (adminState.otpVerified && adminState.adminProfile) {
      showAdminScreen('dashboard');
    } else {
      showAdminScreen('login');
    }
  } else {
    el('adminPortalScreen').hidden = true;
    el('adminApp').hidden = true;
  }
}

window.addEventListener('hashchange', handleAdminHashRoute);
handleAdminHashRoute();
