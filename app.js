import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-auth.js';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  query,
  where,
  orderBy,
  limitToLast,
  onSnapshot,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js';

import { auth, db, isAdminRoute } from './firebase-init.js';
import { SEMESTERS } from './syllabus-data.js';
import { getSubjectUnits } from './revision-helpers.js';
import { generateUnitQuiz, gradeQuiz } from './quiz-engine.js';

const PDF_UNIT_OPTIONS = [
  ['all', 'All Units & Full Subject'],
  ['-1', 'Full Subject'],
  ['0', 'Unit I'],
  ['1', 'Unit II'],
  ['2', 'Unit III'],
  ['3', 'Unit IV'],
  ['4', 'Unit V'],
];
const CLASS_LOCK_KEY = 'bca_pages_active_class_lock';
const PROGRESS_CACHE_PREFIX = 'bca-pages-progress:';
const USERNAME_RE = /^[a-zA-Z0-9_]{3,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{10,16}$/;

const state = {
  fbUser: null,
  profile: null,
  progressSubjects: {},
  members: [],
  studyPdfs: [],
  chatMessages: [],
  activeSubject: null,
  activeView: 'tracker',
  activePdfSubject: null,
  activePdfUnit: 'all',
  activePdfType: 'all',
  activePdfBlobUrl: null,
  quizQuestions: [],
  quizMeta: null,
  quizTimerHandle: null,
  quizSeconds: 0,
  authFlowGuard: false,
  unsubs: [],
};

const el = (id) => document.getElementById(id);

function showClassAlert(message, title = '⚠ Class Access Alert') {
  const dlg = el('alertDialog');
  el('alertTitle').textContent = title;
  el('alertMessage').textContent = message;
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    window.alert(message);
  }
}

function usernameToSyntheticEmail(username) {
  const clean = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  return clean ? `${clean}@study-tracker.local` : '';
}

function semesterMeta(semNum) {
  return SEMESTERS.find((s) => s.semester === Number(semNum)) || SEMESTERS[0];
}

function clearSubscriptions() {
  state.unsubs.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore unsub error
    }
  });
  state.unsubs = [];
}

function setActiveClassLock(profile) {
  if (!profile) {
    localStorage.removeItem(CLASS_LOCK_KEY);
    return;
  }
  localStorage.setItem(
    CLASS_LOCK_KEY,
    JSON.stringify({ semester: profile.semester, username: profile.username, ts: Date.now() })
  );
}

function getActiveClassLock() {
  try {
    const raw = localStorage.getItem(CLASS_LOCK_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function populateSemesterSelects() {
  ['loginSemester', 'signupSemester', 'onboardSemester', 'newSemesterSelect'].forEach((id) => {
    const sel = el(id);
    if (!sel) return;
    sel.innerHTML = '';
    SEMESTERS.forEach((s) => {
      const opt = document.createElement('option');
      opt.value = String(s.semester);
      opt.textContent = id === 'signupSemester' || id === 'onboardSemester' ? s.title : `${s.title} — ${s.subtitle}`;
      sel.appendChild(opt);
    });
  });
  el('signupClassLabel').value = `BCA Semester ${el('signupSemester').value}`;
}

function showScreen(name) {
  el('authScreen').hidden = name !== 'auth';
  el('onboardingScreen').hidden = name !== 'onboarding';
  el('app').hidden = name !== 'app';
}

function setAuthMode(mode) {
  const isSignIn = mode === 'signin';
  el('modeSignInTab').classList.toggle('active', isSignIn);
  el('modeSignUpTab').classList.toggle('active', !isSignIn);
  el('modeSignInTab').setAttribute('aria-selected', String(isSignIn));
  el('modeSignUpTab').setAttribute('aria-selected', String(!isSignIn));
  el('signInForm').hidden = !isSignIn;
  el('signUpForm').hidden = isSignIn;
  el('authError').textContent = '';
}

function validateStudentFields({ fullName, classLabel, dob, phone, email, semester }) {
  const sem = Number(semester);
  if (!(sem >= 1 && sem <= 6)) return 'Please choose a valid BCA Semester (1–6).';
  if (fullName.length < 2 || fullName.length > 80) return 'Full name must be 2–80 characters.';
  if (!classLabel || classLabel.length > 40) return 'Class / Section must be 1–40 characters.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return 'Please enter a valid Date of Birth.';
  const parsedDob = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(parsedDob.getTime()) || parsedDob > new Date()) {
    return 'Date of Birth cannot be in the future.';
  }
  const digits = phone.replace(/\D/g, '');
  if (!PHONE_RE.test(phone) || digits.length < 10 || digits.length > 15) {
    return 'Please enter a valid 10–15 digit phone number.';
  }
  if (!EMAIL_RE.test(email) || email.length > 120) return 'Please enter a valid email address.';
  return null;
}

function computeSyllabusProgressStats(semester, progressSubjects) {
  const sem = semesterMeta(semester);
  let done = 0;
  let total = 0;
  sem.subjects.forEach((subj) => {
    const subjData = progressSubjects[subj.code] || {};
    subj.topics.forEach((_, idx) => {
      total += 1;
      if (subjData[String(idx + 1)]?.done) done += 1;
    });
  });
  return {
    topicsDone: done,
    topicsTotal: total,
    syllabusPct: total ? Math.round((done / total) * 100) : 0,
  };
}

function computeQuizStatsFromMap(unitBestScores = {}) {
  const entries = Object.values(unitBestScores);
  let totalQuizScore = 0;
  let totalQuizPossible = 0;
  let sumPct = 0;
  entries.forEach((e) => {
    totalQuizScore += Number(e.score || 0);
    totalQuizPossible += Number(e.total || 0);
    sumPct += Number(e.pct || 0);
  });
  const unitsQuizzed = entries.length;
  const avgQuizPct = unitsQuizzed ? Math.round((sumPct / unitsQuizzed) * 10) / 10 : 0;
  return { totalQuizScore, totalQuizPossible, unitsQuizzed, avgQuizPct };
}

function buildMemberPayload(profile, progressSubjects, existingBestScores = {}) {
  const { topicsDone, topicsTotal, syllabusPct } = computeSyllabusProgressStats(
    profile.semester,
    progressSubjects
  );
  const { totalQuizScore, totalQuizPossible, unitsQuizzed, avgQuizPct } =
    computeQuizStatsFromMap(existingBestScores);
  return {
    uid: profile.uid,
    username: profile.username,
    fullName: profile.fullName,
    classLabel: profile.classLabel,
    semester: profile.semester,
    totalQuizScore,
    totalQuizPossible,
    unitsQuizzed,
    avgQuizPct,
    topicsDone,
    topicsTotal,
    syllabusPct,
    unitBestScores: existingBestScores,
    updatedAt: serverTimestamp(),
  };
}

function formatFirestoreError(err) {
  if (err?.code === 'permission-denied') {
    return 'Firestore permission denied. Ensure the updated firestore.rules from this project are published in Firebase Console → Firestore → Rules.';
  }
  return (err?.message || 'Operation failed.').replace('Firebase: ', '');
}

/* ======================== AUTH FLOWS ======================== */

el('modeSignInTab').addEventListener('click', () => setAuthMode('signin'));
el('modeSignUpTab').addEventListener('click', () => setAuthMode('signup'));

el('signupSemester').addEventListener('change', () => {
  const cls = el('signupClassLabel');
  if (!cls.value || /^BCA Semester \d+$/.test(cls.value.trim())) {
    cls.value = `BCA Semester ${el('signupSemester').value}`;
  }
});

el('signInForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  el('authError').textContent = '';

  const requestedSem = Number(el('loginSemester').value);
  const username = el('loginUsername').value.trim();
  const password = el('loginPassword').value;

  if (!username || !password) {
    el('authError').textContent = 'Enter your username and password.';
    return;
  }

  const lock = getActiveClassLock();
  if (lock && Number(lock.semester) !== requestedSem) {
    const msg = `Alert: Active session for BCA Semester ${lock.semester} (@${lock.username}) is open in this browser. One class user cannot log into BCA Semester ${requestedSem} at the same time — sign out first.`;
    el('authError').textContent = msg;
    showClassAlert(msg);
    return;
  }

  const syntheticEmail = usernameToSyntheticEmail(username);
  if (!syntheticEmail) {
    el('authError').textContent = 'Enter a valid username.';
    return;
  }

  state.authFlowGuard = true;
  try {
    const cred = await signInWithEmailAndPassword(auth, syntheticEmail, password);
    const userSnap = await getDoc(doc(db, 'users', cred.user.uid));

    if (!userSnap.exists()) {
      // Legacy user from old study-tracker.html without a multi-user profile yet
      state.fbUser = cred.user;
      state.authFlowGuard = false;
      openLegacyOnboarding(cred.user, username, requestedSem);
      return;
    }

    const profile = userSnap.data();
    if (Number(profile.semester) !== requestedSem) {
      await signOut(auth);
      state.authFlowGuard = false;
      const msg = `Class Alert: Your account (@${profile.username}) is enrolled in BCA Semester ${profile.semester}, so you cannot log into BCA Semester ${requestedSem}. Select BCA Semester ${profile.semester} (or switch semester inside Settings).`;
      el('authError').textContent = msg;
      showClassAlert(msg);
      return;
    }

    el('loginPassword').value = '';
    state.authFlowGuard = false;
    await enterAuthenticatedWorkspace(cred.user, profile);
  } catch (err) {
    state.authFlowGuard = false;
    if (
      err.code === 'auth/invalid-credential' ||
      err.code === 'auth/user-not-found' ||
      err.code === 'auth/wrong-password'
    ) {
      el('authError').textContent = 'Incorrect username or password.';
    } else {
      el('authError').textContent = formatFirestoreError(err);
    }
  }
});

el('signUpForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  el('authError').textContent = '';

  const semester = Number(el('signupSemester').value);
  const lock = getActiveClassLock();
  if (lock && Number(lock.semester) !== semester) {
    const msg = `Alert: Currently signed into BCA Semester ${lock.semester}. Sign out before creating an account in BCA Semester ${semester}.`;
    el('authError').textContent = msg;
    showClassAlert(msg);
    return;
  }

  const fullName = el('signupName').value.trim();
  const classLabel = el('signupClassLabel').value.trim() || `BCA Semester ${semester}`;
  const dob = el('signupDob').value;
  const phone = el('signupPhone').value.trim();
  const contactEmail = el('signupEmail').value.trim().toLowerCase();
  const username = el('signupUsername').value.trim();
  const password = el('signupPassword').value;

  const fieldErr = validateStudentFields({
    fullName,
    classLabel,
    dob,
    phone,
    email: contactEmail,
    semester,
  });
  if (fieldErr) {
    el('authError').textContent = fieldErr;
    return;
  }
  if (!USERNAME_RE.test(username)) {
    el('authError').textContent = 'Username must be 3–24 characters using letters, numbers, or underscores.';
    return;
  }
  if (password.length < 6 || password.length > 128) {
    el('authError').textContent = 'Password must be at least 6 characters long.';
    return;
  }

  const syntheticEmail = usernameToSyntheticEmail(username);
  state.authFlowGuard = true;
  try {
    const cred = await createUserWithEmailAndPassword(auth, syntheticEmail, password);
    await updateProfile(cred.user, { displayName: username });

    const profile = {
      uid: cred.user.uid,
      username,
      usernameLower: username.toLowerCase(),
      fullName,
      classLabel,
      semester,
      dob,
      phone,
      contactEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    // 1. Create private user profile first so Firestore security rules recognize semester
    await setDoc(doc(db, 'users', cred.user.uid), profile);

    // 2. Initialize empty progress, member scoreboard doc, and system join message in semester
    const semKey = String(semester);
    await setDoc(doc(db, 'semesters', semKey, 'progress', cred.user.uid), {
      subjects: {},
      updatedAt: serverTimestamp(),
    });
    await setDoc(
      doc(db, 'semesters', semKey, 'members', cred.user.uid),
      buildMemberPayload(profile, {}, {})
    );
    await addDoc(collection(db, 'semesters', semKey, 'chat'), {
      uid: cred.user.uid,
      username,
      fullName,
      semester,
      message: `${fullName} (@${username}) joined BCA Semester ${semester}!`,
      msgType: 'system',
      createdAtMs: Date.now(),
    });

    el('signupPassword').value = '';
    state.authFlowGuard = false;
    await enterAuthenticatedWorkspace(cred.user, profile);
  } catch (err) {
    state.authFlowGuard = false;
    if (err.code === 'auth/email-already-in-use') {
      el('authError').textContent = 'That username is already taken — try another.';
    } else {
      el('authError').textContent = formatFirestoreError(err);
    }
  }
});

function openLegacyOnboarding(fbUser, username, defaultSem) {
  showScreen('onboarding');
  el('onboardName').value = fbUser.displayName || username || '';
  el('onboardSemester').value = String(defaultSem || 3);
  el('onboardClassLabel').value = `BCA Semester ${el('onboardSemester').value}`;
  el('onboardError').textContent = '';

  el('onboardingForm').onsubmit = async (ev) => {
    ev.preventDefault();
    el('onboardError').textContent = '';
    const semester = Number(el('onboardSemester').value);
    const fullName = el('onboardName').value.trim();
    const classLabel = el('onboardClassLabel').value.trim() || `BCA Semester ${semester}`;
    const dob = el('onboardDob').value;
    const phone = el('onboardPhone').value.trim();
    const contactEmail = el('onboardEmail').value.trim().toLowerCase();
    const uname = (fbUser.displayName || username || 'student').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 24) || 'student';

    const errMsg = validateStudentFields({
      fullName,
      classLabel,
      dob,
      phone,
      email: contactEmail,
      semester,
    });
    if (errMsg) {
      el('onboardError').textContent = errMsg;
      return;
    }

    const profile = {
      uid: fbUser.uid,
      username: uname,
      usernameLower: uname.toLowerCase(),
      fullName,
      classLabel,
      semester,
      dob,
      phone,
      contactEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'users', fbUser.uid), profile);

      // Migrate legacy trackerData/{uid} into Sem 3 progress if present
      let migratedSubjects = {};
      if (semester === 3) {
        try {
          const oldTracker = await getDoc(doc(db, 'trackerData', fbUser.uid));
          if (oldTracker.exists()) migratedSubjects = oldTracker.data() || {};
        } catch {
          // ignore if missing
        }
      }
      const semKey = String(semester);
      await setDoc(doc(db, 'semesters', semKey, 'progress', fbUser.uid), {
        subjects: migratedSubjects,
        updatedAt: serverTimestamp(),
      });
      await setDoc(
        doc(db, 'semesters', semKey, 'members', fbUser.uid),
        buildMemberPayload(profile, migratedSubjects, {})
      );
      await enterAuthenticatedWorkspace(fbUser, profile);
    } catch (err) {
      el('onboardError').textContent = formatFirestoreError(err);
    }
  };
}

el('signOutBtn').addEventListener('click', async () => {
  clearSubscriptions();
  setActiveClassLock(null);
  state.fbUser = null;
  state.profile = null;
  state.progressSubjects = {};
  state.members = [];
  state.chatMessages = [];
  await signOut(auth);
  showScreen('auth');
});

/* ======================== WORKSPACE & REALTIME SYNC ======================== */

function progressCacheKey(uid, sem) {
  return `${PROGRESS_CACHE_PREFIX}${uid}:sem${sem}`;
}

function loadLocalProgressCache(uid, sem) {
  try {
    const raw = localStorage.getItem(progressCacheKey(uid, sem));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalProgressCache(uid, sem, subjects) {
  try {
    localStorage.setItem(progressCacheKey(uid, sem), JSON.stringify(subjects));
  } catch {
    // ignore quota
  }
}

async function enterAuthenticatedWorkspace(fbUser, profile) {
  clearSubscriptions();
  state.fbUser = fbUser;
  state.profile = profile;
  setActiveClassLock(profile);

  const sem = Number(profile.semester);
  const meta = semesterMeta(sem);
  state.activeSubject = meta.subjects[0]?.code || null;
  state.activePdfSubject = meta.subjects[0]?.code || null;
  state.activePdfUnit = 'all';
  state.activePdfType = 'all';
  state.progressSubjects = loadLocalProgressCache(fbUser.uid, sem);
  state.members = [];
  state.chatMessages = [];

  updateTopbar();
  showScreen('app');
  renderTrackerView();
  switchView('tracker');

  await loadInitialProgress(fbUser.uid, sem);
  attachSemesterListeners(fbUser.uid, sem);
}

function updateTopbar() {
  const p = state.profile;
  const meta = semesterMeta(p.semester);
  el('semesterEyebrow').textContent = `${meta.title} · ${meta.subtitle}`;
  el('appTitle').textContent = `${meta.title} Study Hub`;
  el('classBadge').textContent = p.classLabel;
  el('userChip').textContent = `${p.fullName} (@${p.username})`;
}

async function loadInitialProgress(uid, sem) {
  const semKey = String(sem);
  const progRef = doc(db, 'semesters', semKey, 'progress', uid);
  try {
    const snap = await getDoc(progRef);
    if (snap.exists()) {
      state.progressSubjects = snap.data().subjects || {};
      saveLocalProgressCache(uid, sem, state.progressSubjects);
    } else {
      await setDoc(progRef, { subjects: state.progressSubjects, updatedAt: serverTimestamp() });
    }
    el('saveStatus').textContent = `Synced with ${semesterMeta(sem).title} · ${new Date().toLocaleTimeString()}`;
  } catch (err) {
    el('saveStatus').textContent = formatFirestoreError(err);
  }
  renderTrackerView();
}

function attachSemesterListeners(uid, sem) {
  const semKey = String(sem);

  // 1. Watch user profile so semester changes elsewhere invalidate old tab immediately
  const unsubUser = onSnapshot(doc(db, 'users', uid), (snap) => {
    if (!snap.exists()) return;
    const latest = snap.data();
    if (state.profile && Number(latest.semester) !== Number(state.profile.semester)) {
      clearSubscriptions();
      setActiveClassLock(latest);
      showClassAlert(
        `Your account switched to BCA Semester ${latest.semester}. Reloading your updated class workspace.`,
        'Semester Updated'
      );
      enterAuthenticatedWorkspace(state.fbUser, latest);
    }
  });
  state.unsubs.push(unsubUser);

  // 2. Watch semester progress doc (multi-device sync for same user)
  const unsubProg = onSnapshot(doc(db, 'semesters', semKey, 'progress', uid), (snap) => {
    if (!snap.exists()) return;
    const remoteSubjects = snap.data().subjects || {};
    if (JSON.stringify(remoteSubjects) !== JSON.stringify(state.progressSubjects)) {
      state.progressSubjects = remoteSubjects;
      saveLocalProgressCache(uid, sem, remoteSubjects);
      renderTrackerView();
    }
  });
  state.unsubs.push(unsubProg);

  // 3. Watch semester members (live Semester Scoreboard + live Unit Leaderboards)
  const unsubMembers = onSnapshot(collection(db, 'semesters', semKey, 'members'), (snap) => {
    state.members = snap.docs.map((d) => d.data());
    updateQuizStatCard();
    if (state.activeView === 'leaderboard') {
      renderSemesterScoreboard();
      renderUnitLeaderboard();
    }
    if (state.activeView === 'chat') {
      updateChatHeader();
    }
    if (state.activeView === 'tracker') {
      renderTrackerView();
    }
  });
  state.unsubs.push(unsubMembers);

  // 4. Watch semester-isolated Group Chat in real time
  const chatQuery = query(
    collection(db, 'semesters', semKey, 'chat'),
    orderBy('createdAtMs', 'asc'),
    limitToLast(100)
  );
  const unsubChat = onSnapshot(chatQuery, (snap) => {
    state.chatMessages = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (state.activeView === 'chat') {
      renderChatMessages();
    }
  });
  state.unsubs.push(unsubChat);
}

function currentMemberRecord() {
  return state.members.find((m) => m.uid === state.profile?.uid) || null;
}

function updateQuizStatCard() {
  const me = currentMemberRecord();
  el('statQuizPts').textContent = me ? String(me.totalQuizScore || 0) : '0';
}

/* ======================== NAVIGATION ======================== */

function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll('#app .toggle-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });
  el('trackerView').hidden = viewName !== 'tracker';
  el('pdfsView').hidden = viewName !== 'pdfs';
  el('leaderboardView').hidden = viewName !== 'leaderboard';
  el('chatView').hidden = viewName !== 'chat';
  el('settingsView').hidden = viewName !== 'settings';

  if (viewName === 'pdfs') {
    renderPdfTabs();
    loadStudyPdfs();
  } else if (viewName === 'leaderboard') {
    initLeaderboardSelectors();
    renderSemesterScoreboard();
    renderUnitLeaderboard();
  } else if (viewName === 'chat') {
    updateChatHeader();
    renderChatMessages();
  } else if (viewName === 'settings') {
    populateSettings();
  }
}

document.querySelectorAll('#app .toggle-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});
el('openSettingsBtn').addEventListener('click', () => switchView('settings'));

/* ======================== STUDY TRACKER VIEW ======================== */

function renderTrackerView() {
  if (!state.profile) return;
  const meta = semesterMeta(state.profile.semester);
  const { topicsDone, topicsTotal, syllabusPct } = computeSyllabusProgressStats(
    state.profile.semester,
    state.progressSubjects
  );
  el('statDone').textContent = String(topicsDone);
  el('statTotal').textContent = String(topicsTotal);
  el('statPct').textContent = `${syllabusPct}%`;
  el('overallBarFill').style.width = `${syllabusPct}%`;
  updateQuizStatCard();

  renderSubjectTabs(meta);
  renderSubjectPanels(meta);
}

function renderSubjectTabs(meta) {
  const tabsEl = el('tabs');
  tabsEl.innerHTML = '';

  meta.subjects.forEach((subj) => {
    const subjData = state.progressSubjects[subj.code] || {};
    let sDone = 0;
    subj.topics.forEach((_, idx) => {
      if (subjData[String(idx + 1)]?.done) sDone += 1;
    });
    const pct = subj.topics.length ? Math.round((sDone / subj.topics.length) * 100) : 0;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (subj.code === state.activeSubject ? ' active' : '');
    btn.style.setProperty('--accent', subj.accent);

    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = subj.accent;
    const lbl = document.createElement('span');
    lbl.textContent = subj.name;
    const pctSpan = document.createElement('span');
    pctSpan.className = 'pct';
    pctSpan.textContent = `${pct}%`;

    btn.appendChild(dot);
    btn.appendChild(lbl);
    btn.appendChild(pctSpan);
    btn.addEventListener('click', () => {
      state.activeSubject = subj.code;
      renderSubjectTabs(meta);
      renderSubjectPanels(meta);
    });
    tabsEl.appendChild(btn);
  });
}

function renderSubjectPanels(meta) {
  const panelsEl = el('panels');
  panelsEl.innerHTML = '';
  const me = currentMemberRecord();
  const unitBestScores = me?.unitBestScores || {};

  meta.subjects.forEach((subj) => {
    const panel = document.createElement('div');
    panel.className = 'subject-panel' + (subj.code === state.activeSubject ? ' active' : '');

    const subjData = state.progressSubjects[subj.code] || {};
    const { units } = getSubjectUnits(meta.semester, subj.code);
    let sDone = 0;
    subj.topics.forEach((_, idx) => {
      if (subjData[String(idx + 1)]?.done) sDone += 1;
    });
    const sPct = subj.topics.length ? Math.round((sDone / subj.topics.length) * 100) : 0;

    const head = document.createElement('div');
    head.className = 'subject-head';
    const h2 = document.createElement('h2');
    h2.textContent = subj.paper_code ? `${subj.paper_code} · ${subj.name}` : subj.name;
    const subPct = document.createElement('span');
    subPct.className = 'sub-pct';
    subPct.textContent = `${sDone} / ${subj.topics.length} topics`;
    head.appendChild(h2);
    head.appendChild(subPct);
    panel.appendChild(head);

    const bar = document.createElement('div');
    bar.className = 'subject-bar';
    const fill = document.createElement('div');
    fill.style.width = `${sPct}%`;
    fill.style.background = subj.accent;
    bar.appendChild(fill);
    panel.appendChild(bar);

    units.forEach((u) => {
      const det = document.createElement('details');
      det.className = 'unit';
      if (u.unitIndex === 0) det.open = true;

      let uDone = 0;
      u.items.forEach((it) => {
        if (subjData[String(it.sno)]?.done) uDone += 1;
      });
      const uPct = u.items.length ? Math.round((uDone / u.items.length) * 100) : 0;

      const summary = document.createElement('summary');
      const titleWrap = document.createElement('span');
      titleWrap.className = 'unit-title';
      const chev = document.createElement('span');
      chev.className = 'chev';
      chev.textContent = '▸';
      const uName = document.createElement('span');
      uName.textContent = u.unitName;
      titleWrap.appendChild(chev);
      titleWrap.appendChild(uName);

      const metaWrap = document.createElement('span');
      metaWrap.className = 'unit-meta';
      const miniBar = document.createElement('span');
      miniBar.className = 'unit-mini-bar';
      const miniFill = document.createElement('div');
      miniFill.style.width = `${uPct}%`;
      miniFill.style.background = subj.accent;
      miniBar.appendChild(miniFill);
      const uCount = document.createElement('span');
      uCount.textContent = `${uDone}/${u.items.length}`;
      metaWrap.appendChild(miniBar);
      metaWrap.appendChild(uCount);
      summary.appendChild(titleWrap);
      summary.appendChild(metaWrap);
      det.appendChild(summary);

      // Quiz Bar
      const quizBar = document.createElement('div');
      quizBar.className = 'unit-quiz-bar';
      const quizInfo = document.createElement('span');
      quizInfo.className = 'quiz-pill-info';
      const quizActions = document.createElement('div');
      quizActions.className = 'quiz-pill-actions';

      const quizBtn = document.createElement('button');
      quizBtn.type = 'button';
      quizBtn.className = 'quiz-launch-btn';

      const unitDoneAll = u.items.length > 0 && uDone === u.items.length;
      const best = unitBestScores[`${subj.code}_${u.unitIndex}`];
      const bestText = best ? `Best: ${best.score}/${best.total} (${best.pct}%)` : 'Not attempted yet';
      if (unitDoneAll) {
        quizInfo.textContent = `✓ Unit complete · AI Quiz unlocked · ${bestText}`;
        quizBtn.disabled = false;
        quizBtn.textContent = best ? '⚡ Retake AI Unit Quiz' : '⚡ Take AI Unit Quiz';
      } else {
        quizInfo.textContent = `🔒 Complete ${u.items.length - uDone} more topic(s) to unlock AI Quiz`;
        quizBtn.disabled = true;
        quizBtn.textContent = '🔒 Quiz Locked';
      }
      quizBtn.addEventListener('click', () => startUnitQuiz(subj, u));

      const lbBtn = document.createElement('button');
      lbBtn.type = 'button';
      lbBtn.className = 'btn-secondary-sm';
      lbBtn.textContent = '🏆 Leaderboard';
      lbBtn.addEventListener('click', () => {
        switchView('leaderboard');
        el('lbSubjectSelect').value = subj.code;
        populateUnitSelectForSubject(subj.code);
        el('lbUnitSelect').value = String(u.unitIndex);
        renderUnitLeaderboard();
      });

      quizActions.appendChild(quizBtn);
      quizActions.appendChild(lbBtn);
      quizBar.appendChild(quizInfo);
      quizBar.appendChild(quizActions);
      det.appendChild(quizBar);

      const rowsWrap = document.createElement('div');
      rowsWrap.className = 'rows';
      const groups = Array.isArray(u.mainTopics) && u.mainTopics.length > 0
        ? u.mainTopics
        : [{ title: 'Core Topics', items: u.items }];

      groups.forEach((mt) => {
        const mtBox = document.createElement('div');
        mtBox.className = 'main-topic-group';
        mtBox.style.setProperty('--accent', subj.accent);

        const mtHead = document.createElement('div');
        mtHead.className = 'main-topic-head';

        const mtTitle = document.createElement('span');
        mtTitle.className = 'main-topic-title';
        mtTitle.textContent = mt.title;

        const mtDone = (mt.items || []).filter((it) => Boolean(subjData[String(it.sno)]?.done)).length;
        const mtCount = document.createElement('span');
        mtCount.className = 'main-topic-count';
        mtCount.textContent = `${mtDone}/${(mt.items || []).length}`;

        mtHead.appendChild(mtTitle);
        mtHead.appendChild(mtCount);
        mtBox.appendChild(mtHead);

        (mt.items || []).forEach((item) => mtBox.appendChild(makeTopicRow(subj, item)));
        rowsWrap.appendChild(mtBox);
      });

      det.appendChild(rowsWrap);
      panel.appendChild(det);
    });

    panelsEl.appendChild(panel);
  });
}

function makeTopicRow(subj, item) {
  const subjMap = (state.progressSubjects[subj.code] = state.progressSubjects[subj.code] || {});
  const entry = (subjMap[String(item.sno)] = subjMap[String(item.sno)] || {
    done: false,
    date: '',
    remarks: '',
  });

  const row = document.createElement('div');
  row.className = 'row' + (entry.done ? ' done' : '');

  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = Boolean(entry.done);
  cb.setAttribute('aria-label', `Mark ${item.name} done`);

  const sno = document.createElement('div');
  sno.className = 'sno';
  sno.textContent = String(item.sno).padStart(2, '0');

  const topicEl = document.createElement('div');
  topicEl.className = 'topic';
  topicEl.textContent = item.name;

  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.value = entry.date || '';

  const remarksInput = document.createElement('input');
  remarksInput.type = 'text';
  remarksInput.placeholder = 'Add a remark';
  remarksInput.value = entry.remarks || '';

  cb.addEventListener('change', async () => {
    entry.done = cb.checked;
    if (entry.done && !entry.date) entry.date = new Date().toISOString().slice(0, 10);
    dateInput.value = entry.date || '';
    await persistSubjectProgress(subj.code);
    renderTrackerView();
  });

  dateInput.addEventListener('change', async () => {
    entry.date = dateInput.value;
    await persistSubjectProgress(subj.code);
  });

  let remarkTimer = null;
  remarksInput.addEventListener('input', () => {
    clearTimeout(remarkTimer);
    remarkTimer = setTimeout(async () => {
      entry.remarks = remarksInput.value;
      await persistSubjectProgress(subj.code);
    }, 450);
  });
  remarksInput.addEventListener('blur', async () => {
    if (remarksInput.value !== entry.remarks) {
      clearTimeout(remarkTimer);
      entry.remarks = remarksInput.value;
      await persistSubjectProgress(subj.code);
    }
  });

  row.appendChild(cb);
  row.appendChild(sno);
  row.appendChild(topicEl);
  row.appendChild(dateInput);
  row.appendChild(remarksInput);
  return row;
}

async function persistSubjectProgress(subjectCode) {
  const uid = state.profile.uid;
  const sem = state.profile.semester;
  const semKey = String(sem);
  saveLocalProgressCache(uid, sem, state.progressSubjects);
  el('saveStatus').textContent = 'Saving…';

  try {
    await setDoc(
      doc(db, 'semesters', semKey, 'progress', uid),
      {
        subjects: state.progressSubjects,
        updatedAt: serverTimestamp(),
      }
    );
    const me = currentMemberRecord();
    const memberPayload = buildMemberPayload(
      state.profile,
      state.progressSubjects,
      me?.unitBestScores || {}
    );
    await setDoc(doc(db, 'semesters', semKey, 'members', uid), memberPayload);
    el('saveStatus').textContent = `Saved & synced · ${new Date().toLocaleTimeString()}`;
  } catch (err) {
    el('saveStatus').textContent = formatFirestoreError(err);
  }
}

/* ======================== BACKUP EXPORT / IMPORT ======================== */

el('exportBtn').addEventListener('click', () => {
  const payload = {
    semester: state.profile.semester,
    username: state.profile.username,
    tracker: state.progressSubjects,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `study-tracker-sem${state.profile.semester}-${state.profile.username}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

el('importBtn').addEventListener('click', () => el('importFile').click());
el('importFile').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const payload = JSON.parse(reader.result);
      const trackerPayload = payload.tracker || payload;
      const meta = semesterMeta(state.profile.semester);
      const validCodes = new Set(meta.subjects.map((s) => s.code));

      Object.entries(trackerPayload || {}).forEach(([code, entries]) => {
        if (validCodes.has(code) && entries && typeof entries === 'object') {
          state.progressSubjects[code] = entries;
        }
      });

      const semKey = String(state.profile.semester);
      const uid = state.profile.uid;
      saveLocalProgressCache(uid, state.profile.semester, state.progressSubjects);
      await setDoc(doc(db, 'semesters', semKey, 'progress', uid), {
        subjects: state.progressSubjects,
        updatedAt: serverTimestamp(),
      });
      const me = currentMemberRecord();
      await setDoc(
        doc(db, 'semesters', semKey, 'members', uid),
        buildMemberPayload(state.profile, state.progressSubjects, me?.unitBestScores || {})
      );
      renderTrackerView();
      el('saveStatus').textContent = `Backup imported & synced · ${new Date().toLocaleTimeString()}`;
    } catch (err) {
      showClassAlert(formatFirestoreError(err), 'Import Error');
    } finally {
      el('importFile').value = '';
    }
  };
  reader.readAsText(file);
});

/* ======================== AI UNIT QUIZ ======================== */

function stopQuizTimer() {
  if (state.quizTimerHandle) {
    clearInterval(state.quizTimerHandle);
    state.quizTimerHandle = null;
  }
}

function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function startUnitQuiz(subj, unit) {
  const subjData = state.progressSubjects[subj.code] || {};
  const doneCount = unit.items.filter((it) => subjData[String(it.sno)]?.done).length;
  if (doneCount < unit.items.length) {
    showClassAlert(
      `Complete all ${unit.items.length} topics in ${unit.unitName} (${doneCount}/${unit.items.length} done) to unlock the AI Quiz!`,
      'Quiz Locked'
    );
    return;
  }

  const questions = generateUnitQuiz(state.profile.semester, subj.code, unit.unitIndex, 5);
  state.quizQuestions = questions;
  state.quizMeta = { subjectCode: subj.code, subjectName: subj.name, unitIndex: unit.unitIndex, unitName: unit.unitName };
  state.quizSeconds = 0;
  stopQuizTimer();

  el('quizMetaLabel').textContent = `${semesterMeta(state.profile.semester).title} · AI Unit Quiz`;
  el('quizModalTitle').textContent = `${subj.name} — ${unit.unitName}`;
  el('quizTimer').textContent = '00:00';
  state.quizTimerHandle = setInterval(() => {
    state.quizSeconds += 1;
    el('quizTimer').textContent = formatDuration(state.quizSeconds);
  }, 1000);

  const body = el('quizBody');
  body.innerHTML = '';

  const form = document.createElement('form');
  questions.forEach((q, idx) => {
    const card = document.createElement('div');
    card.className = 'quiz-q-card';
    const title = document.createElement('p');
    title.className = 'quiz-q-title';
    title.textContent = `Q${idx + 1}. ${q.question}`;
    card.appendChild(title);

    q.options.forEach((opt, optIdx) => {
      const lbl = document.createElement('label');
      lbl.className = 'quiz-opt';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = `q_${q.qid}`;
      radio.value = String(optIdx);
      const span = document.createElement('span');
      span.textContent = opt;
      lbl.appendChild(radio);
      lbl.appendChild(span);
      card.appendChild(lbl);
    });
    form.appendChild(card);
  });

  const errLine = document.createElement('div');
  errLine.className = 'auth-error';
  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'btn-primary full-width';
  submitBtn.textContent = 'Submit Quiz & Update Leaderboard';
  form.appendChild(errLine);
  form.appendChild(submitBtn);

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    errLine.textContent = '';
    const answers = {};
    let missing = 0;
    questions.forEach((q) => {
      const checked = form.querySelector(`input[name="q_${q.qid}"]:checked`);
      if (!checked) missing += 1;
      else answers[String(q.qid)] = Number(checked.value);
    });
    if (missing > 0) {
      errLine.textContent = `Please answer all ${questions.length} questions (${missing} remaining).`;
      return;
    }

    stopQuizTimer();
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving Score…';

    const elapsed = Math.max(1, state.quizSeconds);
    const result = gradeQuiz(questions, answers);

    try {
      await recordQuizResult(result, elapsed);
      renderQuizResult(body, result, elapsed);
    } catch (err) {
      errLine.textContent = formatFirestoreError(err);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Quiz & Update Leaderboard';
    }
  });

  body.appendChild(form);
  el('quizDialog').showModal();
}

async function recordQuizResult(result, elapsedSec) {
  const p = state.profile;
  const semKey = String(p.semester);
  const { subjectCode, subjectName, unitIndex, unitName } = state.quizMeta;
  const now = new Date().toISOString();

  await addDoc(collection(db, 'semesters', semKey, 'quizAttempts'), {
    uid: p.uid,
    username: p.username,
    fullName: p.fullName,
    semester: p.semester,
    subjectCode,
    unitIndex,
    score: result.score,
    totalQuestions: result.totalQuestions,
    percentage: result.percentage,
    timeTakenSec: elapsedSec,
    createdAt: serverTimestamp(),
  });

  const me = currentMemberRecord();
  const unitBestScores = { ...(me?.unitBestScores || {}) };
  const unitKey = `${subjectCode}_${unitIndex}`;
  const prev = unitBestScores[unitKey];
  const prevAttempts = prev ? Number(prev.attempts || 0) : 0;

  const isBetter =
    !prev ||
    result.score > prev.score ||
    (result.score === prev.score && elapsedSec < prev.timeSec);

  unitBestScores[unitKey] = isBetter
    ? {
        score: result.score,
        total: result.totalQuestions,
        pct: result.percentage,
        timeSec: elapsedSec,
        attempts: prevAttempts + 1,
        achievedAt: now,
      }
    : {
        ...prev,
        attempts: prevAttempts + 1,
      };

  const memberPayload = buildMemberPayload(p, state.progressSubjects, unitBestScores);
  await setDoc(doc(db, 'semesters', semKey, 'members', p.uid), memberPayload);

  if (result.percentage >= 80) {
    await addDoc(collection(db, 'semesters', semKey, 'chat'), {
      uid: p.uid,
      username: p.username,
      fullName: p.fullName,
      semester: p.semester,
      message: `${p.fullName} (@${p.username}) scored ${result.score}/${result.totalQuestions} (${result.percentage}%) in ${subjectName} · ${unitName}!`,
      msgType: 'system',
      createdAtMs: Date.now(),
    });
  }
}

function renderQuizResult(body, result, elapsedSec) {
  body.innerHTML = '';
  const banner = document.createElement('div');
  banner.className = 'quiz-result-banner';
  const h3 = document.createElement('h3');
  h3.style.margin = '0 0 6px';
  h3.textContent = `Score: ${result.score} / ${result.totalQuestions} (${result.percentage}%)`;
  const meta = document.createElement('p');
  meta.style.margin = '0';
  meta.className = 'muted-sub';
  meta.textContent = `Time: ${formatDuration(elapsedSec)} · Saved to ${semesterMeta(state.profile.semester).title} Unit Leaderboard & Semester Scoreboard!`;
  banner.appendChild(h3);
  banner.appendChild(meta);
  body.appendChild(banner);

  result.details.forEach((d, idx) => {
    const item = document.createElement('div');
    item.className = 'quiz-review-item' + (d.isCorrect ? '' : ' wrong');
    const qt = document.createElement('div');
    qt.style.fontWeight = '600';
    qt.textContent = `Q${idx + 1}. ${d.question}`;

    const ansLine = document.createElement('div');
    ansLine.style.marginTop = '4px';
    const chosenText = d.chosenIndex >= 0 ? d.options[d.chosenIndex] : 'No answer';
    const correctText = d.options[d.correctIndex];
    ansLine.textContent = d.isCorrect
      ? `✓ Your answer: ${chosenText}`
      : `✕ Your answer: ${chosenText} | ✓ Correct: ${correctText}`;

    const exp = document.createElement('div');
    exp.style.marginTop = '4px';
    exp.style.color = 'var(--text-dim)';
    exp.textContent = d.explanation;

    item.appendChild(qt);
    item.appendChild(ansLine);
    item.appendChild(exp);
    body.appendChild(item);
  });
}

el('closeQuizBtn').addEventListener('click', () => {
  stopQuizTimer();
  el('quizDialog').close();
});
el('closeAlertBtn').addEventListener('click', () => el('alertDialog').close());
el('confirmAlertBtn').addEventListener('click', () => el('alertDialog').close());

el('closePdfBtn').addEventListener('click', () => {
  el('pdfViewerBody').innerHTML = '';
  revokeActivePdfBlob();
  el('pdfViewerDialog').close();
});

/* ======================== PYQs & IMPORTANT PDF LIBRARY ======================== */

function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (!n) return 'External Link';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function pdfUnitLabel(unitIndex) {
  const idx = Number(unitIndex);
  if (idx === -1) return 'Full Subject';
  const roman = ['I', 'II', 'III', 'IV', 'V'];
  return roman[idx] ? `Unit ${roman[idx]}` : `Unit ${idx + 1}`;
}

function revokeActivePdfBlob() {
  if (state.activePdfBlobUrl) {
    URL.revokeObjectURL(state.activePdfBlobUrl);
    state.activePdfBlobUrl = null;
  }
}

function decodePdfBase64Bytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  if (
    bytes.length < 5 ||
    bytes[0] !== 0x25 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x44 ||
    bytes[3] !== 0x46 ||
    bytes[4] !== 0x2d
  ) {
    throw new Error('Stored PDF payload has an invalid %PDF- header.');
  }
  return bytes;
}

function resolvePdfHref(pdf, { cacheForModal = false } = {}) {
  if (pdf.storageMode === 'inline' && typeof pdf.pdfBase64 === 'string' && pdf.pdfBase64.length >= 10) {
    const bytes = decodePdfBase64Bytes(pdf.pdfBase64);
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    if (cacheForModal) {
      revokeActivePdfBlob();
      state.activePdfBlobUrl = url;
    }
    return { url, isBlob: true };
  }
  if (typeof pdf.downloadUrl === 'string' && pdf.downloadUrl.startsWith('https://')) {
    return { url: pdf.downloadUrl, isBlob: false };
  }
  throw new Error('PDF download link is unavailable or unsafe.');
}

function renderPdfTabs() {
  const tabsEl = el('pdfSubjectTabs');
  tabsEl.innerHTML = '';
  const meta = semesterMeta(state.profile.semester);

  meta.subjects.forEach((subj) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab' + (subj.code === state.activePdfSubject ? ' active' : '');
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = subj.accent;
    const lbl = document.createElement('span');
    lbl.textContent = subj.paper_code ? `${subj.paper_code} · ${subj.name}` : subj.name;
    btn.appendChild(dot);
    btn.appendChild(lbl);
    btn.addEventListener('click', () => {
      state.activePdfSubject = subj.code;
      state.activePdfUnit = 'all';
      renderPdfTabs();
      renderPdfPanels();
    });
    tabsEl.appendChild(btn);
  });
}

async function loadStudyPdfs() {
  if (!state.profile) return;
  const semKey = String(state.profile.semester);
  try {
    const snap = await getDocs(collection(db, 'semesters', semKey, 'pdfs'));
    state.studyPdfs = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return tb - ta;
      });
  } catch (err) {
    state.studyPdfs = [];
    el('saveStatus').textContent = formatFirestoreError(err);
  }
  renderPdfPanels();
}

function renderPdfPanels() {
  const wrap = el('pdfSubjectPanels');
  wrap.innerHTML = '';

  const unitTabs = document.createElement('div');
  unitTabs.className = 'rev-unit-tabs';
  PDF_UNIT_OPTIONS.forEach(([val, lbl]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rev-unit-pill' + (val === state.activePdfUnit ? ' active' : '');
    b.textContent = lbl;
    b.addEventListener('click', () => {
      state.activePdfUnit = val;
      renderPdfPanels();
    });
    unitTabs.appendChild(b);
  });
  wrap.appendChild(unitTabs);

  const bySubjectAndUnit = state.studyPdfs.filter((p) => {
    if (state.activePdfSubject && p.subjectCode !== state.activePdfSubject) return false;
    if (state.activePdfUnit !== 'all' && String(p.unitIndex) !== String(state.activePdfUnit)) return false;
    return true;
  });

  const pyqCount = bySubjectAndUnit.filter((p) => p.pdfType === 'pyq').length;
  const impCount = bySubjectAndUnit.filter((p) => p.pdfType === 'important').length;

  const typeTabs = document.createElement('div');
  typeTabs.className = 'rev-type-tabs';
  [
    ['all', 'All PDFs', bySubjectAndUnit.length],
    ['pyq', 'PYQs PDFs', pyqCount],
    ['important', 'Important Questions PDFs', impCount],
  ].forEach(([key, label, count]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rev-type-pill' + (state.activePdfType === key ? ' active' : '');
    b.textContent = `${label} `;
    const cSpan = document.createElement('span');
    cSpan.className = 'rev-count';
    cSpan.textContent = String(count);
    b.appendChild(cSpan);
    b.addEventListener('click', () => {
      state.activePdfType = key;
      renderPdfPanels();
    });
    typeTabs.appendChild(b);
  });
  wrap.appendChild(typeTabs);

  const filtered = state.activePdfType === 'all'
    ? bySubjectAndUnit
    : bySubjectAndUnit.filter((p) => p.pdfType === state.activePdfType);

  const listEl = document.createElement('div');
  listEl.className = 'pdf-list';
  if (filtered.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'muted-sub';
    empty.textContent = 'No PDFs uploaded by admin for this subject/filter yet.';
    listEl.appendChild(empty);
  } else {
    filtered.forEach((pdf) => listEl.appendChild(makePdfCard(pdf)));
  }
  wrap.appendChild(listEl);
}

function makePdfCard(pdf) {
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
  meta.textContent = `${pdfUnitLabel(pdf.unitIndex)} · ${pdf.fileName || 'study.pdf'} · ${formatFileSize(pdf.fileSize)} · Uploaded by @${pdf.uploadedBy || 'admin'}`;

  main.appendChild(titleRow);
  main.appendChild(meta);

  const actions = document.createElement('div');
  actions.className = 'pdf-actions';

  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'btn-primary';
  openBtn.textContent = '📄 Open PDF';
  openBtn.addEventListener('click', () => {
    try {
      openPdfViewerModal(pdf);
    } catch (err) {
      showClassAlert(err.message, 'PDF Viewer Error');
    }
  });

  const dlBtn = document.createElement('button');
  dlBtn.type = 'button';
  dlBtn.className = 'btn-secondary-sm';
  dlBtn.textContent = pdf.storageMode === 'url' ? '↗ Open Link' : '⬇ Download';
  dlBtn.addEventListener('click', () => {
    try {
      const { url, isBlob } = resolvePdfHref(pdf, { cacheForModal: false });
      const a = document.createElement('a');
      a.href = url;
      if (pdf.storageMode === 'url') {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      } else {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.download = pdf.fileName || `${pdf.subjectCode}.pdf`;
      }
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (isBlob) {
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      }
    } catch (err) {
      showClassAlert(err.message, 'PDF Download Error');
    }
  });

  actions.appendChild(openBtn);
  actions.appendChild(dlBtn);
  card.appendChild(main);
  card.appendChild(actions);
  return card;
}

function openPdfViewerModal(pdf) {
  const { url } = resolvePdfHref(pdf, { cacheForModal: true });
  el('pdfModalMeta').textContent = `BCA Semester ${pdf.semester} · ${String(pdf.subjectCode || '').toUpperCase()} · ${pdfUnitLabel(pdf.unitIndex)}`;
  el('pdfModalTitle').textContent = pdf.title;

  const newTab = el('pdfOpenTabLink');
  newTab.href = url;

  const dl = el('pdfDownloadLink');
  dl.href = url;
  if (pdf.storageMode === 'url') {
    dl.target = '_blank';
    dl.rel = 'noopener noreferrer';
    dl.removeAttribute('download');
  } else {
    dl.removeAttribute('target');
    dl.setAttribute('download', pdf.fileName || `${pdf.subjectCode}.pdf`);
  }

  const body = el('pdfViewerBody');
  body.innerHTML = '';
  const frame = document.createElement('iframe');
  frame.className = 'pdf-frame';
  frame.title = pdf.title;
  frame.src = url;
  body.appendChild(frame);

  el('pdfViewerDialog').showModal();
}

/* ======================== LEADERBOARDS & SCOREBOARD ======================== */

function initLeaderboardSelectors() {
  const meta = semesterMeta(state.profile.semester);
  const subjSel = el('lbSubjectSelect');
  const prevSubj = subjSel.value;
  subjSel.innerHTML = '';
  meta.subjects.forEach((s) => {
    const opt = document.createElement('option');
    opt.value = s.code;
    opt.textContent = s.name;
    subjSel.appendChild(opt);
  });
  if (prevSubj && meta.subjects.some((s) => s.code === prevSubj)) {
    subjSel.value = prevSubj;
  }
  populateUnitSelectForSubject(subjSel.value);
}

function populateUnitSelectForSubject(subjectCode) {
  const unitSel = el('lbUnitSelect');
  const prev = unitSel.value;
  unitSel.innerHTML = '';
  const { units } = getSubjectUnits(state.profile.semester, subjectCode);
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

el('lbSubjectSelect').addEventListener('change', () => {
  populateUnitSelectForSubject(el('lbSubjectSelect').value);
  renderUnitLeaderboard();
});
el('lbUnitSelect').addEventListener('change', renderUnitLeaderboard);
el('refreshScoreboardBtn').addEventListener('click', () => {
  renderSemesterScoreboard();
  renderUnitLeaderboard();
});

function renderSemesterScoreboard() {
  const meta = semesterMeta(state.profile.semester);
  el('semScoreboardTitle').textContent = `${meta.title} — Semester Scoreboard`;
  const tbody = el('semesterScoreboardBody');
  tbody.innerHTML = '';

  const ranked = [...state.members].sort((a, b) => {
    if ((b.totalQuizScore || 0) !== (a.totalQuizScore || 0)) {
      return (b.totalQuizScore || 0) - (a.totalQuizScore || 0);
    }
    if ((b.avgQuizPct || 0) !== (a.avgQuizPct || 0)) {
      return (b.avgQuizPct || 0) - (a.avgQuizPct || 0);
    }
    return (b.topicsDone || 0) - (a.topicsDone || 0);
  });

  ranked.forEach((r, idx) => {
    const tr = document.createElement('tr');
    if (r.uid === state.profile.uid) tr.className = 'me-row';

    const tdRank = document.createElement('td');
    tdRank.className = 'rank-badge';
    tdRank.textContent = `#${idx + 1}`;
    const tdName = document.createElement('td');
    tdName.textContent = `${r.fullName} (@${r.username})`;
    const tdScore = document.createElement('td');
    tdScore.textContent = r.totalQuizPossible ? `${r.totalQuizScore} / ${r.totalQuizPossible}` : '0';
    const tdUnits = document.createElement('td');
    tdUnits.textContent = String(r.unitsQuizzed || 0);
    const tdAvg = document.createElement('td');
    tdAvg.textContent = `${r.avgQuizPct || 0}%`;
    const tdSyl = document.createElement('td');
    tdSyl.textContent = `${r.syllabusPct || 0}% (${r.topicsDone || 0}/${r.topicsTotal || 0})`;

    tr.appendChild(tdRank);
    tr.appendChild(tdName);
    tr.appendChild(tdScore);
    tr.appendChild(tdUnits);
    tr.appendChild(tdAvg);
    tr.appendChild(tdSyl);
    tbody.appendChild(tr);
  });
}

function renderUnitLeaderboard() {
  const subjectCode = el('lbSubjectSelect').value;
  const unitIndex = el('lbUnitSelect').value;
  const unitKey = `${subjectCode}_${unitIndex}`;
  const tbody = el('unitLeaderboardBody');
  tbody.innerHTML = '';

  const rows = [];
  state.members.forEach((m) => {
    const entry = m.unitBestScores?.[unitKey];
    if (entry) {
      rows.push({
        uid: m.uid,
        username: m.username,
        fullName: m.fullName,
        ...entry,
      });
    }
  });

  rows.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.timeSec !== b.timeSec) return a.timeSec - b.timeSec;
    return (a.achievedAt || '').localeCompare(b.achievedAt || '');
  });

  if (rows.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.style.color = 'var(--text-faint)';
    td.textContent = 'No student in your class has taken this unit quiz yet.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  rows.forEach((r, idx) => {
    const tr = document.createElement('tr');
    if (r.uid === state.profile.uid) tr.className = 'me-row';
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
    tbody.appendChild(tr);
  });
}

/* ======================== CLASS GROUP CHAT ======================== */

function updateChatHeader() {
  const meta = semesterMeta(state.profile.semester);
  el('chatRoomTitle').textContent = `${meta.title} — Class Group Chat`;
  el('chatRoomMeta').textContent = `${state.members.length} student(s) enrolled · Strictly isolated to ${meta.title}.`;
}

function renderChatMessages() {
  const box = el('chatMessages');
  box.innerHTML = '';
  if (state.chatMessages.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'chat-msg system';
    empty.textContent = `Welcome to ${semesterMeta(state.profile.semester).title} group chat!`;
    box.appendChild(empty);
    return;
  }

  state.chatMessages.forEach((m) => {
    const div = document.createElement('div');
    const isSystem = m.msgType === 'system';
    const isMine = !isSystem && m.uid === state.profile.uid;
    div.className = 'chat-msg' + (isSystem ? ' system' : isMine ? ' mine' : '');

    if (!isSystem) {
      const author = document.createElement('div');
      author.className = 'chat-author';
      author.textContent = `${m.fullName} (@${m.username})`;
      div.appendChild(author);
    }

    const txt = document.createElement('div');
    txt.className = 'chat-text';
    txt.textContent = m.message;
    div.appendChild(txt);

    const timeEl = document.createElement('div');
    timeEl.className = 'chat-time';
    timeEl.textContent = new Date(m.createdAtMs || Date.now()).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    div.appendChild(timeEl);
    box.appendChild(div);
  });
  box.scrollTop = box.scrollHeight;
}

el('chatForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = el('chatInput');
  const msg = input.value.trim();
  if (!msg) return;
  input.value = '';
  try {
    await addDoc(collection(db, 'semesters', String(state.profile.semester), 'chat'), {
      uid: state.profile.uid,
      username: state.profile.username,
      fullName: state.profile.fullName,
      semester: state.profile.semester,
      message: msg.slice(0, 600),
      msgType: 'chat',
      createdAtMs: Date.now(),
    });
  } catch (err) {
    showClassAlert(formatFirestoreError(err), 'Chat Error');
  }
});

/* ======================== SETTINGS & SEMESTER CHANGE ======================== */

function populateSettings() {
  const p = state.profile;
  if (!p) return;
  const meta = semesterMeta(p.semester);
  el('setUsername').value = p.username;
  el('setEmail').value = p.contactEmail;
  el('setDob').value = p.dob;
  el('setPhone').value = p.phone;
  el('setFullName').value = p.fullName;
  el('setClassLabel').value = p.classLabel;
  el('setCurrentPassword').value = '';
  el('setNewPassword').value = '';
  el('profileFeedback').textContent = '';

  el('currentSemBox').textContent = `Currently Enrolled: ${meta.title} (${meta.subtitle})`;
  el('newSemesterSelect').value = String(p.semester);
  el('semChangePassword').value = '';
  el('semesterFeedback').textContent = '';
}

el('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fb = el('profileFeedback');
  fb.classList.remove('err');
  fb.textContent = '';

  const fullName = el('setFullName').value.trim();
  const classLabel = el('setClassLabel').value.trim();
  const phone = el('setPhone').value.trim();
  const curPw = el('setCurrentPassword').value;
  const newPw = el('setNewPassword').value;

  const digits = phone.replace(/\D/g, '');
  if (fullName.length < 2 || fullName.length > 80) {
    fb.classList.add('err');
    fb.textContent = 'Full name must be 2–80 characters.';
    return;
  }
  if (!classLabel || classLabel.length > 40) {
    fb.classList.add('err');
    fb.textContent = 'Class / Section must be 1–40 characters.';
    return;
  }
  if (!PHONE_RE.test(phone) || digits.length < 10 || digits.length > 15) {
    fb.classList.add('err');
    fb.textContent = 'Invalid phone number.';
    return;
  }

  try {
    if (newPw) {
      if (!curPw) {
        fb.classList.add('err');
        fb.textContent = 'Enter your current password to set a new password.';
        return;
      }
      if (newPw.length < 6) {
        fb.classList.add('err');
        fb.textContent = 'New password must be at least 6 characters.';
        return;
      }
      const cred = EmailAuthProvider.credential(state.fbUser.email, curPw);
      await reauthenticateWithCredential(state.fbUser, cred);
      await updatePassword(state.fbUser, newPw);
    }

    await updateDoc(doc(db, 'users', state.profile.uid), {
      fullName,
      classLabel,
      phone,
      updatedAt: serverTimestamp(),
    });
    state.profile = { ...state.profile, fullName, classLabel, phone };

    const me = currentMemberRecord();
    await setDoc(
      doc(db, 'semesters', String(state.profile.semester), 'members', state.profile.uid),
      buildMemberPayload(state.profile, state.progressSubjects, me?.unitBestScores || {})
    );
    updateTopbar();
    populateSettings();
    fb.textContent = 'Profile updated.';
  } catch (err) {
    fb.classList.add('err');
    fb.textContent = formatFirestoreError(err);
  }
});

el('changeSemesterForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fb = el('semesterFeedback');
  fb.classList.remove('err');
  fb.textContent = '';

  const newSem = Number(el('newSemesterSelect').value);
  const pw = el('semChangePassword').value;
  const oldSem = Number(state.profile.semester);

  if (newSem === oldSem) {
    fb.classList.add('err');
    fb.textContent = `You are already in BCA Semester ${newSem}.`;
    return;
  }
  if (!pw) {
    fb.classList.add('err');
    fb.textContent = 'Confirm your password to switch semester.';
    return;
  }

  try {
    const cred = EmailAuthProvider.credential(state.fbUser.email, pw);
    await reauthenticateWithCredential(state.fbUser, cred);

    clearSubscriptions();
    const newClassLabel = /^BCA Semester \d+$/.test(state.profile.classLabel)
      ? `BCA Semester ${newSem}`
      : state.profile.classLabel;

    // Remove user from old semester roster before updating profile semester
    try {
      await deleteDoc(doc(db, 'semesters', String(oldSem), 'members', state.profile.uid));
    } catch {
      // ignore if not created yet
    }

    await updateDoc(doc(db, 'users', state.profile.uid), {
      semester: newSem,
      classLabel: newClassLabel,
      updatedAt: serverTimestamp(),
    });

    const updatedProfile = {
      ...state.profile,
      semester: newSem,
      classLabel: newClassLabel,
    };

    const newSemKey = String(newSem);
    const progSnap = await getDoc(doc(db, 'semesters', newSemKey, 'progress', updatedProfile.uid));
    const newSubjects = progSnap.exists() ? progSnap.data().subjects || {} : {};
    await setDoc(doc(db, 'semesters', newSemKey, 'progress', updatedProfile.uid), {
      subjects: newSubjects,
      updatedAt: serverTimestamp(),
    });
    await setDoc(
      doc(db, 'semesters', newSemKey, 'members', updatedProfile.uid),
      buildMemberPayload(updatedProfile, newSubjects, {})
    );
    await addDoc(collection(db, 'semesters', newSemKey, 'chat'), {
      uid: updatedProfile.uid,
      username: updatedProfile.username,
      fullName: updatedProfile.fullName,
      semester: newSem,
      message: `${updatedProfile.fullName} (@${updatedProfile.username}) switched into BCA Semester ${newSem}.`,
      msgType: 'system',
      createdAtMs: Date.now(),
    });

    await enterAuthenticatedWorkspace(state.fbUser, updatedProfile);
    switchView('settings');
    el('semesterFeedback').textContent = `Switched to BCA Semester ${newSem}.`;
  } catch (err) {
    fb.classList.add('err');
    fb.textContent =
      err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential'
        ? 'Password confirmation failed.'
        : formatFirestoreError(err);
  }
});

/* ======================== CROSS-TAB LOCK & AUTH BOOT ======================== */

window.addEventListener('storage', (ev) => {
  if (ev.key !== CLASS_LOCK_KEY || !state.profile) return;
  if (!ev.newValue) {
    clearSubscriptions();
    state.profile = null;
    showScreen('auth');
    showClassAlert('You signed out in another tab.', 'Signed Out');
    return;
  }
  try {
    const next = JSON.parse(ev.newValue);
    if (Number(next.semester) !== Number(state.profile.semester)) {
      clearSubscriptions();
      state.profile = null;
      showScreen('auth');
      showClassAlert(
        `Class Alert: Another tab switched to BCA Semester ${next.semester}. One class user cannot stay signed into two classes at the same time.`,
        'Class Conflict Alert'
      );
    }
  } catch {
    // ignore malformed storage
  }
});

populateSemesterSelects();

onAuthStateChanged(auth, async (fbUser) => {
  if (isAdminRoute() || state.authFlowGuard) return;
  if (!fbUser) {
    clearSubscriptions();
    setActiveClassLock(null);
    state.fbUser = null;
    state.profile = null;
    showScreen('auth');
    return;
  }

  try {
    const userSnap = await getDoc(doc(db, 'users', fbUser.uid));
    if (!userSnap.exists()) {
      // If an admin signed in and navigated back to student root without signing out, avoid student onboarding
      try {
        const admSnap = await getDoc(doc(db, 'admins', fbUser.uid));
        if (admSnap.exists()) {
          await signOut(auth);
          showScreen('auth');
          return;
        }
      } catch {
        // ignore if not admin
      }
      state.fbUser = fbUser;
      openLegacyOnboarding(fbUser, fbUser.displayName || 'student', 3);
      return;
    }
    const profile = userSnap.data();
    const lock = getActiveClassLock();
    if (lock && Number(lock.semester) !== Number(profile.semester)) {
      await signOut(auth);
      showScreen('auth');
      showClassAlert(
        `Alert: Browser tab lock belongs to BCA Semester ${lock.semester}, while this account belongs to BCA Semester ${profile.semester}. Sign out first before switching classes.`
      );
      return;
    }
    await enterAuthenticatedWorkspace(fbUser, profile);
  } catch (err) {
    showScreen('auth');
    el('authError').textContent = formatFirestoreError(err);
  }
});

window.addEventListener('hashchange', async () => {
  if (isAdminRoute()) return;
  if (state.profile && state.fbUser) {
    showScreen('app');
  } else {
    showScreen('auth');
  }
});
