import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

/* 1) Replace these values with your Firebase project's Web App config. */
const firebaseConfig = {
  apiKey: "AIzaSyCwKt5LOok9hvmli8RIKzwm8cRwfXHX0AU",
  authDomain: "history-of-me-c7242.firebaseapp.com",
  projectId: "history-of-me-c7242",
  storageBucket: "history-of-me-c7242.firebasestorage.app",
  messagingSenderId: "894294180492",
  appId: "1:894294180492:web:19d52c938e5e82c0b5b1a9",
  measurementId: "G-ZLLHETMZTX"
};

const firebaseConfigured = Object.values(firebaseConfig).every((value) =>
  typeof value === 'string' && value.length > 0 && !value.startsWith('PASTE_') && !value.startsWith('YOUR_')
);

let auth = null;
let db = null;
if (firebaseConfigured) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

const $ = (selector) => document.querySelector(selector);
const authScreen = $('#authScreen');
const appScreen = $('#appScreen');
const authForm = $('#authForm');
const authHeading = $('#authHeading');
const authSubheading = $('#authSubheading');
const authMessage = $('#authMessage');
const submitAuth = $('#submitAuth');
const submitAuthText = $('#submitAuthText');
const switchModeButton = $('#switchMode');
const switchText = $('#switchText');
const usernameInput = $('#username');
const passwordInput = $('#password');
const noteInput = $('#noteInput');
const pageSheet = $('#pageSheet');
const pageGrid = $('#pageGrid');
const saveStatus = $('#saveStatus');
const toast = $('#toast');

let authMode = 'login';
let activeUser = null;
let activePage = 1;
let pageNotes = Array(31).fill('');
let saveTimers = new Map();
let toastTimer = null;

const mascots = ['🐻','🐱','🐰','🐼','🐸','🦊','🐨','🐥','🐯','🐧','🦄','🐹','🐻‍❄️','🐙','🦋','🐮','🐵','🐢','🐤','🐺','🦉','🐷','🦝','🐬','🐞','🦖','🐣','🐶','🐳','🦔'];
const dayTitles = [
  'Dear, me.','A little sunshine.','The in-between.','Things I noticed.','A softer day.','Little victories.','The plot thickens.','A page of peace.','Growing quietly.','A beautiful mess.',
  'The next chapter.','Small brave things.','A day to keep.','Notes from today.','Halfway to wonder.','My kind of magic.','What matters.','A heart full of thoughts.','The unexpected.','A little more me.',
  'Dreams in progress.','The good bits.','A quiet promise.','Golden moments.','Still becoming.','The things I learned.','A fresh perspective.','One more memory.','Almost a novel.','To be continued…'
];
const dayKickers = [
  'A NEW LITTLE BEGINNING','COLLECT THE GOOD MOMENTS','LET THE DAY UNFOLD','NOTICE THE LITTLE THINGS','MAKE ROOM FOR YOURSELF','A WIN IS A WIN','EVERY STORY HAS A TWIST','A MOMENT OF STILLNESS','GROW AT YOUR OWN PACE','PERFECTLY IMPERFECT',
  'TURN THE PAGE WITH COURAGE','BRAVER THAN YOU THINK','SAVE THIS LITTLE MOMENT','A NOTE TO YOUR FUTURE SELF','HALFWAY THROUGH THE MAGIC','YOUR OWN KIND OF MAGIC','KEEP WHAT MATTERS CLOSE','LET THE HEART SPEAK','LIFE LOVES A SURPRISE','BECOMING, EVERY DAY',
  'MAKE SPACE FOR BIG DREAMS','THE JOY IS IN THE DETAILS','A PROMISE TO YOURSELF','KEEP THE GOLDEN MOMENTS','THE STORY IS STILL GROWING','WISDOM IN SMALL THINGS','SEE IT DIFFERENTLY','ANOTHER MEMORY MADE','THE FINAL PAGES APPROACH','THE STORY CONTINUES'
];
const themes = [
  ['#bd7189','#f0bdc2','#f8e9ed','#fffdf9','#f5eee8'], ['#b77b58','#edc49e','#f8eee4','#fffdf8','#f4eadf'], ['#9e8551','#e6d29b','#f5f0df','#fffef8','#f3eddc'], ['#82925d','#c7d39e','#eff3e3','#fffef9','#f0f1e4'], ['#5f9b83','#a9d7bd','#e6f4ec','#fffef9','#eaf3eb'],
  ['#4f9a9a','#a9dddd','#e4f5f3','#fffefd','#eaf4f1'], ['#5b91af','#a9cfe2','#e9f3f8','#fffefd','#edf2f4'], ['#7385bd','#bdc8ec','#eceffc','#fffefd','#eff0f8'], ['#8878b6','#c9b9e8','#f0ebfa','#fffefd','#f0edf5'], ['#a477b2','#dfbde6','#f7eafa','#fffefd','#f3eaf4'],
  ['#b86e9a','#e9b6d4','#f8eaf2','#fffdf9','#f3eaf0'], ['#bb7180','#edb4bd','#f9e9ec','#fffdf9','#f4e9e9'], ['#9e6d78','#d9aab3','#f6e9eb','#fffdf9','#f1e8e8'], ['#777d9c','#c1c8dc','#eff0f6','#fffefd','#ececf1'], ['#668c9b','#afd0d8','#e8f2f4','#fffefd','#e9eff0'],
  ['#689783','#b6d8c6','#e8f3ed','#fffefa','#eaf0e9'], ['#a18a5e','#e1cda3','#f6f0e3','#fffdf8','#f2eadb'], ['#9b7770','#d7b8ae','#f5ece8','#fffdf9','#f0e8e2'], ['#6c8caa','#b5cde0','#eaf1f7','#fffefd','#edf0f2'], ['#987caa','#d2bee0','#f2edf7','#fffefd','#efebf2'],
  ['#ad8a51','#ead2a0','#f7f0df','#fffef9','#f1ead9'], ['#75936a','#c6d6ad','#eef3e6','#fffef9','#eef0e4'], ['#aa7e94','#dfbed1','#f7edf2','#fffdf9','#f1e9ed'], ['#bd8b57','#eed0a0','#faf0df','#fffdf8','#f5ecdf'], ['#648c89','#b1d1c8','#e9f3f0','#fffefb','#e9efea'],
  ['#8f80a6','#cbbfe0','#f0edf6','#fffefd','#eeebf1'], ['#a47768','#dfb9a7','#f7ece5','#fffdf9','#f2e9e2'], ['#708a9c','#bdd0dc','#edf2f5','#fffefd','#edf0f1'], ['#a27c58','#ddc09a','#f7efe3','#fffdf8','#f2e9dc'], ['#94738c','#d8b8d0','#f4eaf2','#fffdf9','#f0e8ee']
];

function showMessage(message, type = '') {
  authMessage.textContent = message;
  authMessage.className = `auth-message ${type}`.trim();
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}
function usernameToEmail(username) {
  // Firebase Email/Password is used behind the scenes; users still enter only a username.
  return `${username.toLowerCase()}@historyofme.app`;
}
function validUsername(username) {
  return /^[a-z0-9][a-z0-9_-]{1,18}[a-z0-9]$/i.test(username);
}
function setAuthMode(mode) {
  authMode = mode;
  const isLogin = mode === 'login';
  authHeading.textContent = isLogin ? 'Welcome back' : 'Your story begins';
  authSubheading.textContent = isLogin ? 'Enter your details to open your book.' : 'Choose a username and password for your private book.';
  submitAuthText.textContent = isLogin ? 'OPEN MY BOOK' : 'CREATE MY BOOK';
  switchText.textContent = isLogin ? 'New to this journal?' : 'Already have a journal?';
  switchModeButton.textContent = isLogin ? 'Create an account' : 'Sign in instead';
  passwordInput.autocomplete = isLogin ? 'current-password' : 'new-password';
  showMessage('Usernames: 3–20 letters, numbers, _ or -.');
}
switchModeButton.addEventListener('click', () => setAuthMode(authMode === 'login' ? 'register' : 'login'));
$('#togglePassword').addEventListener('click', () => {
  const showing = passwordInput.type === 'text';
  passwordInput.type = showing ? 'password' : 'text';
  $('#togglePassword').textContent = showing ? 'SHOW' : 'HIDE';
});

function setSaveStatus(message, state = '') {
  saveStatus.className = `save-status ${state}`.trim();
  saveStatus.lastChild.textContent = ` ${message}`;
}
function updateWordCount(text) {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  $('#wordCount').textContent = `${words} ${words === 1 ? 'WORD' : 'WORDS'}`;
}
function pageKey(day) { return String(day).padStart(2, '0'); }
function userPagesCollection(uid) { return collection(db, 'users', uid, 'pages'); }
function updateProgress() {
  const written = pageNotes.slice(1).filter((text) => text.trim().length > 0).length;
  $('#progressText').textContent = `${written} / 30`;
  $('#progressFill').style.width = `${(written / 30) * 100}%`;
  pageGrid.querySelectorAll('.day-chip').forEach((button) => {
    const day = Number(button.dataset.day);
    button.classList.toggle('written', Boolean(pageNotes[day]?.trim()));
    const state = button.querySelector('[data-state]');
    state.textContent = pageNotes[day]?.trim() ? 'SAVED' : 'PAGE';
  });
}
function renderPageButtons() {
  pageGrid.innerHTML = '';
  for (let day = 1; day <= 30; day += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'day-chip';
    button.dataset.day = String(day);
    button.setAttribute('aria-label', `Open page ${day}`);
    button.innerHTML = `<span>${pageKey(day)}</span><span data-state>PAGE</span>`;
    button.addEventListener('click', () => openPage(day));
    pageGrid.append(button);
  }
}
function applyTheme(day) {
  const [accent, accent2, wash, paper, paperDeep] = themes[day - 1];
  appScreen.style.setProperty('--accent', accent);
  appScreen.style.setProperty('--accent-2', accent2);
  appScreen.style.setProperty('--wash', wash);
  appScreen.style.setProperty('--paper', paper);
  appScreen.style.setProperty('--paper-deep', paperDeep);
  const mood = ['mood-a', 'mood-b', 'mood-c'][(day - 1) % 3];
  appScreen.classList.remove('mood-a', 'mood-b', 'mood-c');
  appScreen.classList.add(mood);
  document.body.classList.remove('mood-a', 'mood-b', 'mood-c');
  document.body.classList.add(mood);
  document.body.style.background = `radial-gradient(ellipse at 18% 12%, ${accent}42 0, transparent 36%), radial-gradient(ellipse at 82% 84%, ${accent2}32 0, transparent 34%), #17131f`;
}
function renderPage(day) {
  activePage = day;
  applyTheme(day);
  $('#pageNumber').textContent = pageKey(day);
  $('#currentPageText').textContent = pageKey(day);
  $('#pageDate').textContent = `DAY ${pageKey(day)} · A PAGE IN YOUR STORY`;
  $('#dayKicker').textContent = dayKickers[day - 1];
  $('#dayTitle').textContent = dayTitles[day - 1];
  $('#mascot').textContent = mascots[day - 1];
  // Restart the hello bubble and sticker entrance on every page visit.
  const mascot = $('#mascot');
  mascot.style.animation = 'none';
  void mascot.offsetWidth;
  mascot.style.animation = '';
  const speech = $('.mascot-speech');
  speech.style.animation = 'none';
  void speech.offsetWidth;
  speech.style.animation = '';
  noteInput.value = pageNotes[day] || '';
  updateWordCount(noteInput.value);
  pageGrid.querySelectorAll('.day-chip').forEach((button) => {
    const selected = Number(button.dataset.day) === day;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-current', selected ? 'page' : 'false');
  });
  $('#previousPage').disabled = day === 1;
  $('#nextPage').disabled = day === 30;
  updateProgress();
  setSaveStatus(pageNotes[day]?.trim() ? 'SAVED TO YOUR BOOK' : 'READY TO WRITE');
}
function openPage(day) {
  if (day < 1 || day > 30 || day === activePage) return;
  pageSheet.classList.remove('flipping');
  void pageSheet.offsetWidth;
  pageSheet.classList.add('flipping');
  renderPage(day);
  setTimeout(() => pageSheet.classList.remove('flipping'), 450);
}
async function savePage(day, text) {
  if (!activeUser || !db) return;
  try {
    await setDoc(doc(db, 'users', activeUser.uid, 'pages', pageKey(day)), {
      day,
      content: text,
      updatedAt: serverTimestamp()
    });
    if (activePage === day) setSaveStatus('SAVED TO YOUR BOOK');
    updateProgress();
  } catch (error) {
    console.error('Save failed:', error);
    if (activePage === day) setSaveStatus('SAVE FAILED — CHECK CONNECTION', 'error');
    showToast('Could not save this page. Check your internet and Firestore rules.');
  }
}
function queueSave(day, text) {
  pageNotes[day] = text;
  setSaveStatus('SAVING…', 'saving');
  updateWordCount(text);
  updateProgress();
  if (saveTimers.has(day)) clearTimeout(saveTimers.get(day));
  const timer = setTimeout(() => {
    saveTimers.delete(day);
    savePage(day, text);
  }, 750);
  saveTimers.set(day, timer);
}
async function flushPendingSaves() {
  const pending = [...saveTimers.entries()];
  for (const [day, timer] of pending) {
    clearTimeout(timer);
    saveTimers.delete(day);
    await savePage(day, pageNotes[day]);
  }
}
noteInput.addEventListener('input', () => queueSave(activePage, noteInput.value));
$('#previousPage').addEventListener('click', () => openPage(activePage - 1));
$('#nextPage').addEventListener('click', () => openPage(activePage + 1));

async function loadJournal(user) {
  activeUser = user;
  pageNotes = Array(31).fill('');
  saveTimers.forEach((timer) => clearTimeout(timer));
  saveTimers.clear();
  $('#signedInName').textContent = (user.displayName || 'YOU').toUpperCase();
  authScreen.hidden = true;
  appScreen.hidden = false;
  appScreen.classList.add('entering');
  renderPageButtons();
  renderPage(1);
  setSaveStatus('LOADING YOUR PAGES…', 'saving');
  try {
    const snapshot = await getDocs(userPagesCollection(user.uid));
    snapshot.forEach((item) => {
      const data = item.data();
      const day = Number(data.day);
      if (Number.isInteger(day) && day >= 1 && day <= 30 && typeof data.content === 'string') {
        pageNotes[day] = data.content;
      }
    });
    renderPage(activePage);
    setSaveStatus('YOUR BOOK IS READY');
  } catch (error) {
    console.error('Could not load journal:', error);
    setSaveStatus('COULD NOT LOAD — CHECK RULES', 'error');
    showToast('Your account opened, but pages did not load. Check your Firestore rules.');
  }
  setTimeout(() => appScreen.classList.remove('entering'), 1100);
}

function readableAuthError(error) {
  const messages = {
    'auth/email-already-in-use': 'That username is already taken. Try another one.',
    'auth/invalid-email': 'Please choose a different username.',
    'auth/weak-password': 'Choose a stronger password with at least 6 characters.',
    'auth/invalid-credential': 'Username or password is incorrect.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Network issue. Check your internet connection.',
    'auth/operation-not-allowed': 'Enable Email/Password sign-in in Firebase Authentication.'
  };
  return messages[error.code] || error.message || 'Something went wrong. Please try again.';
}
authForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!firebaseConfigured || !auth) {
    showMessage('Connect your Firebase project first: replace the config values in app.js.', 'error');
    return;
  }
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  if (!validUsername(username)) {
    showMessage('Use 3–20 characters: letters, numbers, _ or -. Start and end with a letter or number.', 'error');
    return;
  }
  if (password.length < 6) {
    showMessage('Your password must contain at least 6 characters.', 'error');
    return;
  }
  submitAuth.disabled = true;
  submitAuthText.textContent = authMode === 'login' ? 'OPENING…' : 'CREATING…';
  try {
    const emailAlias = usernameToEmail(username);
    if (authMode === 'register') {
      const credential = await createUserWithEmailAndPassword(auth, emailAlias, password);
      await updateProfile(credential.user, { displayName: username });
      $('#signedInName').textContent = username.toUpperCase();
      showMessage('Your journal account has been created.', 'success');
    } else {
      await signInWithEmailAndPassword(auth, emailAlias, password);
    }
  } catch (error) {
    showMessage(readableAuthError(error), 'error');
  } finally {
    submitAuth.disabled = false;
    submitAuthText.textContent = authMode === 'login' ? 'OPEN MY BOOK' : 'CREATE MY BOOK';
  }
});

$('#logoutButton').addEventListener('click', async () => {
  if (!auth) return;
  await flushPendingSaves();
  await signOut(auth);
  showToast('Your book is locked. See you soon.');
});

if (!firebaseConfigured) {
  showMessage('Setup needed: add your Firebase Web App config in app.js before creating an account.', 'error');
  submitAuth.disabled = true;
  submitAuth.title = 'Add Firebase configuration in app.js first';
}

if (auth) {
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      await loadJournal(user);
    } else {
      activeUser = null;
      appScreen.hidden = true;
      authScreen.hidden = false;
      setAuthMode('login');
    }
  });
}
