/* ===== STATE ===== */
const KEY = { PEOPLE: 'prof_people', EVENTS: 'prof_events', ARCHIVE: 'prof_archive', SETTINGS: 'prof_settings' };

function load(key, def) {
  try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

let people = load(KEY.PEOPLE, []);
let events = load(KEY.EVENTS, []);
let archive = load(KEY.ARCHIVE, []);
let settings = load(KEY.SETTINGS, { notificationDays: [7, 1], onboardingShown: false });

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

/* ===== ICONS ===== */
const IC = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  people: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  stats: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  gift: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  ideas: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
};

/* ===== DATE HELPERS ===== */
function parseMMDD(mmdd) {
  if (!mmdd) return null;
  const [m, d] = mmdd.split('-').map(Number);
  return { m, d };
}

function daysUntil(mmdd, fromYear) {
  if (!mmdd) return null;
  const today = new Date();
  const { m, d } = parseMMDD(mmdd);
  let next = new Date(today.getFullYear(), m - 1, d);
  if (next < today) next = new Date(today.getFullYear() + 1, m - 1, d);
  return Math.ceil((next - today) / 86400000);
}

function formatDate(mmdd) {
  if (!mmdd) return '';
  const months = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const { m, d } = parseMMDD(mmdd);
  return `${d} ${months[m - 1]}`;
}

function countdownLabel(days) {
  if (days === null) return '';
  if (days === 0) return 'Сегодня!';
  if (days === 1) return '1 день';
  if (days < 7) return `${days} дн.`;
  if (days < 30) return `${Math.round(days / 7)} нед.`;
  if (days < 365) return `${Math.round(days / 30)} мес.`;
  return `${Math.round(days / 365)} г.`;
}

function urgencyClass(days) {
  if (days === null) return '';
  if (days <= 3) return 'urgent';
  if (days <= 14) return 'soon';
  return '';
}

function todayMMDD() {
  const d = new Date();
  return `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/* ===== RENDERING HELPERS ===== */
function avatarHTML(person, size) {
  if (!person) return `<span style="font-size:${size * 0.5}px">👤</span>`;
  if (person.avatar) return `<img src="${person.avatar}" alt="">`;
  return `<span style="font-size:${size * 0.5}px">${person.avatarIcon || '👤'}</span>`;
}

function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const c of children) {
    if (c == null) continue;
    e.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return e;
}

function showToast(msg, type = '') {
  const c = document.getElementById('toast-container');
  const t = el('div', { class: `toast${type ? ' ' + type : ''}` }, msg);
  c.appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

/* ===== CUSTOM PROMPT / CONFIRM ===== */
function appPrompt(title, defaultVal) {
  return new Promise(resolve => {
    const overlay = document.getElementById('custom-prompt-modal');
    const input = document.getElementById('custom-prompt-input');
    const titleEl = document.getElementById('custom-prompt-title');
    const okBtn = document.getElementById('custom-prompt-ok');
    const cancelBtn = document.getElementById('custom-prompt-cancel');
    const closeBtn = document.getElementById('custom-prompt-close');

    titleEl.textContent = title || 'Введите текст';
    input.value = defaultVal != null ? defaultVal : '';
    input.placeholder = '';
    overlay.classList.add('open');
    setTimeout(() => input.focus(), 100);

    function finish(val) {
      overlay.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      input.removeEventListener('keydown', onKey);
      resolve(val);
    }
    function onOk() { finish(input.value); }
    function onCancel() { finish(null); }
    function onKey(e) { if (e.key === 'Enter') finish(input.value); if (e.key === 'Escape') finish(null); }

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    closeBtn.addEventListener('click', onCancel);
    input.addEventListener('keydown', onKey);
  });
}

/* ===== INLINE MODALS ===== */
function openChecklistAddModal() {
  return new Promise(resolve => {
    const overlay = document.getElementById('checklist-add-modal');
    const input = document.getElementById('checklist-add-input');
    const okBtn = document.getElementById('checklist-add-ok');
    const cancelBtn = document.getElementById('checklist-add-cancel');
    const closeBtn = document.getElementById('checklist-add-close');

    input.value = '';
    overlay.classList.add('open');
    setTimeout(() => input.focus(), 150);

    function finish(val) {
      overlay.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      input.removeEventListener('keydown', onKey);
      resolve(val);
    }
    function onOk() { finish(input.value.trim() || null); }
    function onCancel() { finish(null); }
    function onKey(e) { if (e.key === 'Enter') onOk(); if (e.key === 'Escape') onCancel(); }

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    closeBtn.addEventListener('click', onCancel);
    input.addEventListener('keydown', onKey);
  });
}

function openCustomIdeaModal() {
  return new Promise(resolve => {
    const overlay = document.getElementById('custom-idea-modal');
    const titleInput = document.getElementById('custom-idea-title-input');
    const priceInput = document.getElementById('custom-idea-price-input');
    const notesInput = document.getElementById('custom-idea-notes-input');
    const okBtn = document.getElementById('custom-idea-ok');
    const cancelBtn = document.getElementById('custom-idea-cancel');
    const closeBtn = document.getElementById('custom-idea-close');

    titleInput.value = '';
    priceInput.value = '';
    notesInput.value = '';
    overlay.classList.add('open');
    setTimeout(() => titleInput.focus(), 150);

    function finish(val) {
      overlay.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      resolve(val);
    }
    function onOk() {
      const title = titleInput.value.trim();
      if (!title) return;
      finish({ title, price: priceInput.value || null, notes: notesInput.value.trim() });
    }
    function onCancel() { finish(null); }

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    closeBtn.addEventListener('click', onCancel);
  });
}

function openIdeaPriceModal(currentPrice) {
  return new Promise(resolve => {
    const overlay = document.getElementById('idea-price-modal');
    const input = document.getElementById('idea-price-input');
    const okBtn = document.getElementById('idea-price-ok');
    const cancelBtn = document.getElementById('idea-price-cancel');
    const closeBtn = document.getElementById('idea-price-close');

    input.value = currentPrice || '';
    overlay.classList.add('open');
    setTimeout(() => input.focus(), 150);

    function finish(val) {
      overlay.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      input.removeEventListener('keydown', onKey);
      resolve(val);
    }
    function onOk() { finish(input.value); }
    function onCancel() { finish(null); }
    function onKey(e) { if (e.key === 'Enter') onOk(); if (e.key === 'Escape') onCancel(); }

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    closeBtn.addEventListener('click', onCancel);
    input.addEventListener('keydown', onKey);
  });
}

function openArchiveSpentModal() {
  return new Promise(resolve => {
    const overlay = document.getElementById('archive-spent-modal');
    const input = document.getElementById('archive-spent-input');
    const okBtn = document.getElementById('archive-spent-ok');
    const cancelBtn = document.getElementById('archive-spent-cancel');
    const closeBtn = document.getElementById('archive-spent-close');

    input.value = '';
    overlay.classList.add('open');
    setTimeout(() => input.focus(), 150);

    function finish(val) {
      overlay.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      closeBtn.removeEventListener('click', onCancel);
      input.removeEventListener('keydown', onKey);
      resolve(val);
    }
    function onOk() { finish(input.value); }
    function onCancel() { finish(null); }
    function onKey(e) { if (e.key === 'Enter') onOk(); if (e.key === 'Escape') onCancel(); }

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    closeBtn.addEventListener('click', onCancel);
    input.addEventListener('keydown', onKey);
  });
}

function appConfirm(msg, okLabel) {
  return new Promise(resolve => {
    const overlay = document.getElementById('custom-confirm-modal');
    const msgEl = document.getElementById('custom-confirm-msg');
    const okBtn = document.getElementById('custom-confirm-ok');
    const cancelBtn = document.getElementById('custom-confirm-cancel');

    msgEl.textContent = msg || 'Вы уверены?';
    okBtn.textContent = okLabel || 'Удалить';
    overlay.classList.add('open');

    function finish(val) {
      overlay.classList.remove('open');
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      resolve(val);
    }
    function onOk() { finish(true); }
    function onCancel() { finish(false); }

    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
  });
}

/* ===== NAVIGATION ===== */
let currentScreen = 'overview';

function showScreen(id) {
  currentScreen = id;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === `screen-${id}`));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.screen === id));
  renderCurrentScreen();
}

/* ===== MODALS ===== */
let activeModal = null;

const PARTICLES = ['⭐','✨','💎','💰','🌟','❤️','💸','🔮','⚡','🪙','💫','🌸'];

function spawnParticles(sheet) {
  let container = sheet.querySelector('.modal-particles');
  if (container) { container.innerHTML = ''; } else {
    container = document.createElement('div');
    container.className = 'modal-particles';
    sheet.prepend(container);
  }
  const count = 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    p.textContent = PARTICLES[Math.floor(Math.random() * PARTICLES.length)];
    const left = Math.random() * 100;
    const duration = 4 + Math.random() * 6;
    const delay = Math.random() * 7;
    const size = 12 + Math.random() * 12;
    p.style.cssText = `left:${left}%;font-size:${size}px;animation-duration:${duration}s;animation-delay:${delay}s;`;
    container.appendChild(p);
  }
}

function openModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.add('open');
  activeModal = id;
  const sheet = overlay.querySelector('.modal-sheet');
  if (sheet) spawnParticles(sheet);
}

function closeModal(id) {
  const overlay = document.getElementById(id || activeModal);
  if (!overlay) return;
  overlay.classList.remove('open');
  if (activeModal === id) activeModal = null;
}

function closeAllModals() {
  document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
  activeModal = null;
}

/* ===== OVERVIEW SCREEN ===== */
function renderOverview() {
  const content = document.querySelector('#screen-overview .content');
  if (!content) return;

  const upcoming = events
    .filter(ev => ev.date)
    .map(ev => ({ ...ev, days: daysUntil(ev.date), person: people.find(p => p.id === ev.personId) }))
    .sort((a, b) => a.days - b.days)
    .slice(0, 20);

  if (upcoming.length === 0) {
    content.innerHTML = `
      <div class="overview-empty">
        <div class="empty-icon">🎁</div>
        <p>Нет предстоящих событий<br>Добавьте человека и его праздник</p>
      </div>`;
    return;
  }

  content.innerHTML = '';
  for (const ev of upcoming) {
    const urg = urgencyClass(ev.days);
    const spent = (ev.ideas || []).filter(i => i.status === 'bought').reduce((s, i) => s + (parseFloat(i.price) || 0), 0);
    const pct = ev.budget ? Math.min(100, (spent / ev.budget) * 100) : 0;
    const done = (ev.checklist || []).filter(c => c.done).length;
    const total = (ev.checklist || []).length;
    const card = el('div', {
      class: `card event-card${urg ? ' ' + urg : ''}`,
      onclick: () => openEventDetail(ev.id)
    });
    card.innerHTML = `
      <div class="event-card-top">
        <div class="event-card-avatar">${avatarHTML(ev.person, 40)}</div>
        <div class="event-card-info">
          <div class="event-card-name">${ev.person ? ev.person.name : 'Неизвестно'}</div>
          <div class="event-card-title">${ev.title}${ev.recurring ? ' <span class="recurring-tag">🔁 ежегодно</span>' : ''}</div>
          ${ev.date ? `<div class="event-card-date">${formatDate(ev.date)}</div>` : ''}
        </div>
        <div class="event-card-countdown">${countdownLabel(ev.days)}</div>
      </div>
      ${ev.budget ? `
      <div class="event-card-budget">
        <span>${spent.toLocaleString('ru')} / ${Number(ev.budget).toLocaleString('ru')} ₽</span>
        <div class="event-card-budget-bar"><div class="event-card-budget-fill" style="width:${pct}%"></div></div>
      </div>` : ''}
      ${total > 0 ? `<div class="event-card-checklist-preview">Чеклист: ${done}/${total}</div>` : ''}
    `;
    content.appendChild(card);
  }
}

/* ===== PEOPLE SCREEN ===== */
function renderPeople() {
  const content = document.querySelector('#screen-people .content');
  if (!content) return;

  if (people.length === 0) {
    content.innerHTML = `
      <div class="overview-empty">
        <div class="empty-icon">👥</div>
        <p>Пока никого нет<br>Нажмите + чтобы добавить человека</p>
      </div>`;
    return;
  }

  content.innerHTML = '';
  for (const p of people) {
    const nextEv = events
      .filter(ev => ev.personId === p.id && ev.date)
      .map(ev => ({ ...ev, days: daysUntil(ev.date) }))
      .sort((a, b) => a.days - b.days)[0];

    const card = el('div', {
      class: 'card person-card',
      onclick: () => openPersonDetail(p.id)
    });
    card.innerHTML = `
      <div class="person-avatar">${avatarHTML(p, 50)}</div>
      <div class="person-info">
        <div class="person-name">${p.name}</div>
        <div class="person-meta">
          ${p.type ? `<span class="person-meta-tag">${p.type}</span>` : ''}
          ${(p.interests || []).slice(0, 2).map(i => `<span class="person-meta-tag">${i}</span>`).join('')}
        </div>
      </div>
      ${nextEv ? `<div class="person-next-event">${countdownLabel(nextEv.days)}</div>` : ''}
    `;
    content.appendChild(card);
  }
}

/* ===== STATS SCREEN ===== */
/* ===== STATS STATE ===== */
let statsPeriod = 'week';   // 'week' | 'month' | 'year'
let statsMonth  = new Date().getMonth() + 1;   // 1-12
let statsYear   = new Date().getFullYear();

const MONTH_NAMES_RU = ['Январь','Февраль','Март','Апрель','Май','Июнь',
                        'Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];

function statsFilterArchive() {
  const now = new Date();
  if (statsPeriod === 'week') {
    const weekAgo = new Date(now - 7 * 86400000);
    return archive.filter(a => a.savedAt && new Date(a.savedAt) >= weekAgo);
  }
  if (statsPeriod === 'month') {
    return archive.filter(a => a.month === statsMonth && a.year === statsYear);
  }
  // year
  return archive.filter(a => a.year === statsYear);
}

function statsFilterEvents() {
  const now = new Date();
  if (statsPeriod === 'week') {
    const weekAgo = new Date(now - 7 * 86400000);
    return events.filter(e => {
      if (!e.createdAt) return false;
      return new Date(e.createdAt) >= weekAgo;
    });
  }
  if (statsPeriod === 'month') {
    return events.filter(e => {
      const d = e.date || '';
      const [mm] = d.split('-').map(Number);
      return mm === statsMonth;
    });
  }
  return events;
}

function statsFilterPeople() {
  if (statsPeriod === 'week' || statsPeriod === 'month' || statsPeriod === 'year') {
    return people;
  }
  return people;
}

function fmtMoney(val) {
  if (val >= 1000000) return (val / 1000000).toFixed(1) + 'М';
  if (val >= 1000)    return (val / 1000).toFixed(1) + 'к';
  return String(Math.round(val));
}

function renderStats() {
  const content = document.querySelector('#screen-stats .content');
  if (!content) return;
  content.innerHTML = '';

  /* --- Period switcher row --- */
  const switcherWrap = el('div', { class: 'stats-switcher-wrap' });
  switcherWrap.innerHTML = `
    <div class="stats-period-tabs">
      <button class="stats-tab${statsPeriod === 'week'  ? ' active' : ''}" data-period="week">Неделя</button>
      <button class="stats-tab${statsPeriod === 'month' ? ' active' : ''}" data-period="month">Месяц</button>
      <button class="stats-tab${statsPeriod === 'year'  ? ' active' : ''}" data-period="year">Год</button>
    </div>
    ${statsPeriod === 'month' ? `
      <div class="stats-month-row">
        <button class="stats-nav-btn" id="stats-month-prev">‹</button>
        <span class="stats-month-label">${MONTH_NAMES_RU[statsMonth - 1]} ${statsYear}</span>
        <button class="stats-nav-btn" id="stats-month-next">›</button>
      </div>` : ''}
    ${statsPeriod === 'year' ? `
      <div class="stats-month-row">
        <button class="stats-nav-btn" id="stats-year-prev">‹</button>
        <span class="stats-month-label">${statsYear}</span>
        <button class="stats-nav-btn" id="stats-year-next">›</button>
      </div>` : ''}
  `;
  switcherWrap.querySelectorAll('.stats-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      statsPeriod = btn.dataset.period;
      renderStats();
    });
  });
  if (statsPeriod === 'month') {
    switcherWrap.querySelector('#stats-month-prev').addEventListener('click', () => {
      statsMonth--;
      if (statsMonth < 1) { statsMonth = 12; statsYear--; }
      renderStats();
    });
    switcherWrap.querySelector('#stats-month-next').addEventListener('click', () => {
      statsMonth++;
      if (statsMonth > 12) { statsMonth = 1; statsYear++; }
      renderStats();
    });
  }
  if (statsPeriod === 'year') {
    switcherWrap.querySelector('#stats-year-prev').addEventListener('click', () => { statsYear--; renderStats(); });
    switcherWrap.querySelector('#stats-year-next').addEventListener('click', () => { statsYear++; renderStats(); });
  }
  content.appendChild(switcherWrap);

  /* --- Compute stats for selected period --- */
  const now = new Date();
  const thisYear = now.getFullYear();

  // Archive entries that fall in the selected period
  const filteredArchive = statsFilterArchive();
  const spentArchive = filteredArchive.reduce((s, a) => s + (parseFloat(a.price) || 0), 0);

  // Active events that fall in the selected period
  let activeEvents = [];
  if (statsPeriod === 'week') {
    const weekAgo = new Date(now - 7 * 86400000);
    activeEvents = events.filter(e => e.createdAt && new Date(e.createdAt) >= weekAgo);
  } else if (statsPeriod === 'month') {
    activeEvents = events.filter(e => {
      if (!e.date) return false;
      const parts = e.date.split('-').map(Number);
      // date format MM-DD
      const mm = parts.length === 2 ? parts[0] : parts[1];
      return mm === statsMonth;
    });
  } else {
    // year — all active events (they don't have a year, they repeat)
    activeEvents = events;
  }

  // Events count = active events in period + archived events in period
  const eventsCount = activeEvents.length + filteredArchive.length;

  // Spent from active events: sum of ideas with status 'bought'
  const spentActive = activeEvents.reduce((s, e) => {
    return s + (e.ideas || []).filter(i => i.status === 'bought')
                              .reduce((ss, i) => ss + (parseFloat(i.price) || 0), 0);
  }, 0);

  const spent = spentArchive + spentActive;

  // People count = unique people who have active events OR archived events in this period
  const peopleInPeriod = new Set([
    ...activeEvents.map(e => e.personId),
    ...filteredArchive.map(a => a.personId)
  ]);
  const peopleCount = peopleInPeriod.size;

  const periodLabel = statsPeriod === 'week' ? 'за 7 дней'
    : statsPeriod === 'month' ? MONTH_NAMES_RU[statsMonth - 1] + ' ' + statsYear
    : statsYear + ' г.';

  /* --- KPI cards --- */
  const statsRow = el('div', { class: 'stats-row stats-row-3' });
  statsRow.innerHTML = `
    <div class="card stat-card">
      <div class="stat-label">👥 Людей</div>
      <div class="stat-value">${peopleCount}</div>
      <div class="stat-sub">${periodLabel}</div>
    </div>
    <div class="card stat-card">
      <div class="stat-label">🎉 Событий</div>
      <div class="stat-value">${eventsCount}</div>
      <div class="stat-sub">${periodLabel}</div>
    </div>
    <div class="card stat-card stat-card-wide">
      <div class="stat-label">💸 Потрачено</div>
      <div class="stat-value">${spent > 0 ? fmtMoney(spent) : '0'} <span class="stat-currency">₽</span></div>
      <div class="stat-sub">${spent === 0 ? 'нет трат за период' : `${Number(spent).toLocaleString('ru')} ₽`}</div>
    </div>
  `;
  content.appendChild(statsRow);

  /* --- Archive history for period --- */
  if (filteredArchive.length > 0) {
    content.appendChild(el('div', { class: 'stats-section-title' }, 'История за период'));
    const list = el('div', { class: 'archive-list' });
    const sorted = [...filteredArchive].sort((a, b) => {
      return (b.savedAt || b.year || 0) > (a.savedAt || a.year || 0) ? 1 : -1;
    });
    for (const item of sorted) {
      const person = people.find(p => p.id === item.personId);
      const dateStr = item.savedAt
        ? new Date(item.savedAt).toLocaleDateString('ru', { day: 'numeric', month: 'short', year: 'numeric' })
        : (item.year || '');
      const row = el('div', { class: 'card archive-item' });
      row.innerHTML = `
        <div class="person-avatar" style="width:36px;height:36px;font-size:18px">${person ? avatarHTML(person, 36) : '👤'}</div>
        <div class="archive-item-info">
          <div class="archive-item-title">${item.title}</div>
          <div class="archive-item-meta">${person ? person.name : 'Неизвестно'} · ${dateStr}</div>
        </div>
        ${item.price ? `<div class="archive-item-price">${Number(item.price).toLocaleString('ru')} ₽</div>` : ''}
      `;
      list.appendChild(row);
    }
    content.appendChild(list);
  } else {
    const empty = el('div', { class: 'empty-list' });
    empty.textContent = 'Нет данных за выбранный период';
    content.appendChild(empty);
  }
}

function renderCurrentScreen() {
  if (currentScreen === 'overview') renderOverview();
  else if (currentScreen === 'people') renderPeople();
  else if (currentScreen === 'stats') renderStats();
  else if (currentScreen === 'install') renderInstall();
}

/* ===== ADD / EDIT PERSON MODAL ===== */
const PERSON_TYPES = ['Родственник', 'Друг', 'Коллега', 'Знакомый'];
const INTERESTS = ['готовка', 'спорт', 'дача', 'книги', 'техника', 'украшения', 'уют'];
const AVATAR_ICONS = ['👦', '👧', '👨', '👩', '👴', '👵', '🧑', '👼', '🐱', '🐶', '🦊', '🐻', '🌟', '🎉', '💎', '🌈'];

let editingPersonId = null;
let personAvatarData = null;
let personAvatarIcon = '👤';

function openAddPersonModal(personId) {
  editingPersonId = personId || null;
  const p = personId ? people.find(x => x.id === personId) : null;
  personAvatarData = p ? p.avatar : null;
  personAvatarIcon = p ? (p.avatarIcon || '👤') : '👤';

  document.getElementById('person-modal-title').textContent = p ? 'Редактировать' : 'Новый человек';
  document.getElementById('person-name-input').value = p ? p.name : '';
  document.getElementById('person-birthdate-input').value = p ? (p.birthdate || '') : '';
  document.getElementById('person-notes-input').value = p ? (p.notes || '') : '';
  document.getElementById('person-budget-min').value = p ? (p.budgetMin || '') : '';
  document.getElementById('person-budget-max').value = p ? (p.budgetMax || '') : '';

  // Type
  document.querySelectorAll('#person-type-picker .tag-btn').forEach(btn => {
    btn.classList.toggle('active', p ? btn.dataset.val === p.type : false);
  });
  // Interests
  document.querySelectorAll('#person-interests-picker .tag-btn').forEach(btn => {
    btn.classList.toggle('active', p ? (p.interests || []).includes(btn.dataset.val) : false);
  });
  // Avatar
  renderPersonAvatarPreview();
  // Delete button
  const delBtn = document.getElementById('person-delete-btn');
  if (delBtn) delBtn.style.display = p ? 'flex' : 'none';

  openModal('person-modal');
}

function renderPersonAvatarPreview() {
  const prev = document.getElementById('person-avatar-preview');
  if (!prev) return;
  if (personAvatarData) {
    prev.innerHTML = `<img src="${personAvatarData}" alt="">`;
  } else {
    prev.textContent = personAvatarIcon;
  }
  document.querySelectorAll('.avatar-emoji-btn').forEach(b => {
    b.classList.toggle('active', !personAvatarData && b.dataset.icon === personAvatarIcon);
  });
}

function savePersonModal() {
  const name = document.getElementById('person-name-input').value.trim();
  if (!name) { showToast('Введите имя', 'error'); return; }

  const type = document.querySelector('#person-type-picker .tag-btn.active')?.dataset.val || '';
  const interests = [...document.querySelectorAll('#person-interests-picker .tag-btn.active')].map(b => b.dataset.val);
  const birthdate = document.getElementById('person-birthdate-input').value;
  const notes = document.getElementById('person-notes-input').value.trim();
  const budgetMin = document.getElementById('person-budget-min').value;
  const budgetMax = document.getElementById('person-budget-max').value;

  if (editingPersonId) {
    const idx = people.findIndex(p => p.id === editingPersonId);
    if (idx >= 0) {
      people[idx] = { ...people[idx], name, type, interests, birthdate, notes, budgetMin, budgetMax, avatar: personAvatarData, avatarIcon: personAvatarIcon };
    }
    showToast('Сохранено');
  } else {
    people.push({ id: uid(), name, type, interests, birthdate, notes, budgetMin, budgetMax, avatar: personAvatarData, avatarIcon: personAvatarIcon });
    showToast('Добавлено!', 'success');
  }

  save(KEY.PEOPLE, people);
  closeModal('person-modal');
  renderCurrentScreen();
  if (editingPersonId) openPersonDetail(editingPersonId);
}

async function deletePerson(personId) {
  const ok = await appConfirm('Удалить этого человека и все его события?', 'Удалить');
  if (!ok) return;
  people = people.filter(p => p.id !== personId);
  events = events.filter(e => e.personId !== personId);
  save(KEY.PEOPLE, people);
  save(KEY.EVENTS, events);
  closeModal('person-modal');
  closeModal('person-detail-modal');
  renderCurrentScreen();
  showToast('Удалено');
}

/* ===== PERSON DETAIL ===== */
let detailPersonId = null;

function openPersonDetail(personId) {
  detailPersonId = personId;
  const p = people.find(x => x.id === personId);
  if (!p) return;

  const modal = document.getElementById('person-detail-modal');
  const header = modal.querySelector('.person-detail-header');
  header.innerHTML = `
    <div class="person-detail-avatar">${avatarHTML(p, 80)}</div>
    <div class="person-detail-name">${p.name}</div>
    <div class="person-detail-meta">
      ${p.type ? `<span>${p.type}</span>` : ''}
      ${p.birthdate ? `<span>ДР: ${formatDate(p.birthdate)}</span>` : ''}
      ${p.budgetMin || p.budgetMax ? `<span>Бюджет: ${p.budgetMin || 0}–${p.budgetMax || '∞'} ₽</span>` : ''}
    </div>
  `;

  const body = modal.querySelector('.modal-body');
  body.innerHTML = '';

  if (p.interests && p.interests.length) {
    const sec = el('div', { class: 'event-detail-section' });
    sec.innerHTML = `<div class="event-detail-section-title">Интересы</div>`;
    const tags = el('div', { class: 'interests-wrap' });
    p.interests.forEach(i => { const t = el('span', { class: 'interest-tag' }, i); tags.appendChild(t); });
    sec.appendChild(tags);
    body.appendChild(sec);
  }

  const personEvents = events.filter(ev => ev.personId === personId)
    .map(ev => ({ ...ev, days: daysUntil(ev.date) }))
    .sort((a, b) => a.days - b.days);

  const evSec = el('div', { class: 'event-detail-section' });
  evSec.innerHTML = `<div class="event-detail-section-title">События</div>`;
  if (personEvents.length === 0) {
    evSec.innerHTML += `<div class="empty-list">Нет событий</div>`;
  } else {
    const list = el('div', { class: 'events-list' });
    for (const ev of personEvents) {
      const item = el('div', { class: 'card event-list-item' });
      item.innerHTML = `
        <div class="event-list-icon" style="cursor:pointer">🎁</div>
        <div class="event-list-info" style="cursor:pointer">
          <div class="event-list-title">${ev.title}</div>
          <div class="event-list-date">${formatDate(ev.date)}</div>
        </div>
        <button class="recurring-toggle-btn ${ev.recurring ? 'on' : 'off'}" data-id="${ev.id}" title="Повтор каждый год">
          ${ev.recurring ? '🔁 ПОВТОР' : 'РАЗОВО'}
        </button>
        <div class="event-list-days" style="cursor:pointer">${ev.days !== null ? countdownLabel(ev.days) : ''}</div>
      `;
      item.querySelector('.event-list-icon').addEventListener('click', () => { closeModal('person-detail-modal'); openEventDetail(ev.id); });
      item.querySelector('.event-list-info').addEventListener('click', () => { closeModal('person-detail-modal'); openEventDetail(ev.id); });
      item.querySelector('.event-list-days').addEventListener('click', () => { closeModal('person-detail-modal'); openEventDetail(ev.id); });
      item.querySelector('.recurring-toggle-btn').addEventListener('click', () => {
        const target = events.find(e => e.id === ev.id);
        if (!target) return;
        target.recurring = !target.recurring;
        save(KEY.EVENTS, events);
        renderPersonDetail(personId);
      });
      list.appendChild(item);
    }
    evSec.appendChild(list);
  }
  body.appendChild(evSec);

  const addEvBtn = el('div', { class: 'add-block', onclick: () => { closeModal('person-detail-modal'); openAddEventModal(null, personId); } });
  addEvBtn.innerHTML = `${IC.plus} Добавить событие`;
  body.appendChild(addEvBtn);

  if (p.notes) {
    const notesSec = el('div', { class: 'event-detail-section' });
    notesSec.innerHTML = `<div class="event-detail-section-title">Заметки</div><p class="text-sm text-muted">${p.notes}</p>`;
    body.appendChild(notesSec);
  }

  const footer = modal.querySelector('.modal-footer');
  footer.innerHTML = '';
  const editBtn = el('button', { class: 'btn btn-secondary', onclick: () => { closeModal('person-detail-modal'); openAddPersonModal(personId); } });
  editBtn.innerHTML = `${IC.edit} Редактировать`;
  footer.appendChild(editBtn);

  openModal('person-detail-modal');
}

/* ===== ADD / EDIT EVENT MODAL ===== */
let editingEventId = null;

function openAddEventModal(eventId, prePersonId) {
  editingEventId = eventId || null;
  const ev = eventId ? events.find(e => e.id === eventId) : null;

  document.getElementById('event-modal-title').textContent = ev ? 'Редактировать событие' : 'Новое событие';
  document.getElementById('event-title-input').value = ev ? ev.title : '';
  document.getElementById('event-date-input').value = ev ? (ev.date || '') : '';
  document.getElementById('event-budget-input').value = ev ? (ev.budget || '') : '';
  document.getElementById('event-notes-input').value = ev ? (ev.notes || '') : '';
  document.getElementById('event-recurring-input').checked = ev ? !!ev.recurring : true;

  // Person select
  const sel = document.getElementById('event-person-select');
  sel.innerHTML = '<option value="">— выбрать человека —</option>';
  people.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    if ((ev && ev.personId === p.id) || (!ev && prePersonId === p.id)) opt.selected = true;
    sel.appendChild(opt);
  });

  const delBtn = document.getElementById('event-delete-btn');
  if (delBtn) delBtn.style.display = ev ? 'flex' : 'none';

  openModal('event-modal');
}

function saveEventModal() {
  const title = document.getElementById('event-title-input').value.trim();
  const date = document.getElementById('event-date-input').value;
  const personId = document.getElementById('event-person-select').value;
  const budget = document.getElementById('event-budget-input').value;
  const notes = document.getElementById('event-notes-input').value.trim();
  const recurring = document.getElementById('event-recurring-input').checked;

  if (!title) { showToast('Введите название', 'error'); return; }
  if (!personId) { showToast('Выберите человека', 'error'); return; }

  if (editingEventId) {
    const idx = events.findIndex(e => e.id === editingEventId);
    if (idx >= 0) {
      events[idx] = { ...events[idx], title, date, personId, budget: budget ? parseFloat(budget) : null, notes, recurring };
    }
    showToast('Сохранено');
  } else {
    events.push({ id: uid(), title, date, personId, budget: budget ? parseFloat(budget) : null, notes, recurring, checklist: [], ideas: [], createdAt: new Date().toISOString() });
    showToast('Добавлено!', 'success');
  }

  save(KEY.EVENTS, events);
  closeModal('event-modal');
  renderCurrentScreen();
}

async function deleteEvent(eventId) {
  const ok = await appConfirm('Удалить событие?', 'Удалить');
  if (!ok) return;
  events = events.filter(e => e.id !== eventId);
  save(KEY.EVENTS, events);
  closeModal('event-modal');
  closeModal('event-detail-modal');
  renderCurrentScreen();
  showToast('Удалено');
}

/* ===== EVENT DETAIL ===== */
let detailEventId = null;

function openEventDetail(eventId) {
  detailEventId = eventId;
  renderEventDetail();
  openModal('event-detail-modal');
}

function renderEventDetail() {
  const eventId = detailEventId;
  const ev = events.find(e => e.id === eventId);
  if (!ev) return;
  const person = people.find(p => p.id === ev.personId);
  const days = daysUntil(ev.date);

  const modal = document.getElementById('event-detail-modal');

  const header = modal.querySelector('.event-detail-header');
  if (header) {
    header.innerHTML = `
      <div class="event-detail-avatar">${avatarHTML(person, 54)}</div>
      <div class="event-detail-info">
        <div class="event-detail-name">${ev.title}</div>
        <div class="event-detail-date">${person ? person.name : ''} · ${formatDate(ev.date)}${ev.recurring ? ' · <span class="recurring-tag">🔁 ежегодно</span>' : ''}</div>
        <div class="event-detail-countdown">${days !== null ? countdownLabel(days) : ''}</div>
      </div>
    `;
  }

  const body = modal.querySelector('.modal-body');
  body.innerHTML = '';

  // Budget
  if (ev.budget) {
    const spent = (ev.ideas || []).filter(i => i.status === 'bought').reduce((s, i) => s + (parseFloat(i.price) || 0), 0);
    const pct = Math.min(100, (spent / ev.budget) * 100);
    const over = spent > ev.budget;
    const bSec = el('div', { class: 'event-detail-section' });
    bSec.innerHTML = `<div class="event-detail-section-title">Бюджет</div>`;
    const bt = el('div', { class: 'card budget-tracker' });
    bt.innerHTML = `
      <div class="budget-numbers">
        <span class="budget-spent">${spent.toLocaleString('ru')} ₽</span>
        <span class="budget-total">из ${Number(ev.budget).toLocaleString('ru')} ₽</span>
      </div>
      <div class="budget-bar"><div class="budget-fill${over ? ' over' : ''}" style="width:${pct}%"></div></div>
    `;
    bSec.appendChild(bt);
    body.appendChild(bSec);
  }

  // Checklist
  const clSec = el('div', { class: 'event-detail-section' });
  clSec.innerHTML = `<div class="event-detail-section-title">Чеклист</div>`;
  const checklist = ev.checklist || [];
  if (checklist.length) {
    checklist.forEach((item, idx) => {
      const ci = el('div', { class: 'checklist-item' });
      ci.innerHTML = `
        <div class="checklist-check${item.done ? ' done' : ''}"></div>
        <div class="checklist-text${item.done ? ' done' : ''}">${item.text}</div>
        <button class="btn-icon" style="width:28px;height:28px" title="Удалить">${IC.trash}</button>
      `;
      ci.querySelector('.checklist-check').addEventListener('click', () => {
        ev.checklist[idx].done = !ev.checklist[idx].done;
        save(KEY.EVENTS, events);
        renderEventDetail();
      });
      ci.querySelector('.btn-icon').addEventListener('click', () => {
        ev.checklist.splice(idx, 1);
        save(KEY.EVENTS, events);
        renderEventDetail();
        renderCurrentScreen();
      });
      clSec.appendChild(ci);
    });
  }

  const addClItem = el('div', { class: 'add-block', style: 'margin-top:4px' });
  addClItem.innerHTML = `${IC.plus} Добавить пункт`;
  addClItem.addEventListener('click', async () => {
    const text = await openChecklistAddModal();
    if (!text) return;
    if (!ev.checklist) ev.checklist = [];
    ev.checklist.push({ id: uid(), text, done: false });
    save(KEY.EVENTS, events);
    renderEventDetail();
    renderCurrentScreen();
  });
  clSec.appendChild(addClItem);
  body.appendChild(clSec);

  // Gift ideas
  const idSec = el('div', { class: 'event-detail-section' });
  idSec.innerHTML = `<div class="event-detail-section-title">Идеи подарков</div>`;
  const ideas = ev.ideas || [];
  if (ideas.length) {
    ideas.forEach((idea, idx) => {
      const ic = el('div', { class: 'card idea-card' });
      ic.innerHTML = `
        <div class="idea-card-top">
          <div class="idea-title">${idea.title}</div>
          <div class="idea-status-badge ${idea.status || 'idea'}">${{ idea: 'идея', selected: 'выбрано', bought: 'куплено' }[idea.status] || 'идея'}</div>
        </div>
        <div class="idea-meta">
          ${idea.price ? `<span class="idea-price">${Number(idea.price).toLocaleString('ru')} ₽</span>` : ''}
          ${idea.notes ? `<span>${idea.notes}</span>` : ''}
        </div>
        <div class="idea-actions">
          ${idea.status !== 'selected' ? `<button class="idea-action-btn" data-action="selected">Выбрать</button>` : ''}
          ${idea.status !== 'bought' ? `<button class="idea-action-btn" data-action="bought">Куплено ✓</button>` : ''}
          <button class="idea-action-btn" data-action="price">💰</button>
          <button class="idea-action-btn" data-action="delete">🗑</button>
        </div>
      `;
      ic.querySelectorAll('.idea-action-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const action = btn.dataset.action;
          if (action === 'selected') { ideas[idx].status = 'selected'; }
          else if (action === 'bought') { ideas[idx].status = 'bought'; }
          else if (action === 'price') {
            const p = await openIdeaPriceModal(ideas[idx].price || '');
            if (p !== null) ideas[idx].price = p;
          }
          else if (action === 'delete') {
            const ok = await appConfirm('Удалить идею?', 'Удалить');
            if (!ok) return;
            ev.ideas.splice(idx, 1);
          }
          save(KEY.EVENTS, events);
          renderEventDetail();
          renderCurrentScreen();
        });
      });
      idSec.appendChild(ic);
    });
  }

  const addIdeaBtn = el('div', { class: 'add-block', style: 'margin-top:4px' });
  addIdeaBtn.innerHTML = `${IC.gift} Подобрать идею`;
  addIdeaBtn.addEventListener('click', () => openIdeaPicker(eventId));
  idSec.appendChild(addIdeaBtn);

  const addCustomIdea = el('div', { class: 'add-block' });
  addCustomIdea.innerHTML = `${IC.plus} Своя идея`;
  addCustomIdea.addEventListener('click', async () => {
    const result = await openCustomIdeaModal();
    if (!result) return;
    if (!ev.ideas) ev.ideas = [];
    ev.ideas.push({ id: uid(), title: result.title, status: 'idea', price: result.price, notes: result.notes || '' });
    save(KEY.EVENTS, events);
    renderEventDetail();
    renderCurrentScreen();
  });
  idSec.appendChild(addCustomIdea);

  body.appendChild(idSec);

  // Notes
  if (ev.notes) {
    const nSec = el('div', { class: 'event-detail-section' });
    nSec.innerHTML = `<div class="event-detail-section-title">Заметки</div><p class="text-sm text-muted">${ev.notes}</p>`;
    body.appendChild(nSec);
  }

  // Archive button — always available
  const archBtn = el('button', { class: 'btn btn-ghost btn-full', onclick: () => archiveEvent(eventId) });
  archBtn.textContent = '📦 Завершить и в архив';
  body.appendChild(archBtn);

  const footer = modal.querySelector('.modal-footer');
  footer.innerHTML = '';
  const editBtn = el('button', { class: 'btn btn-secondary', onclick: () => openAddEventModal(eventId) });
  editBtn.innerHTML = `${IC.edit} Редактировать`;
  footer.appendChild(editBtn);
}

async function archiveEvent(eventId) {
  const ev = events.find(e => e.id === eventId);
  if (!ev) return;

  const boughtIdeas = (ev.ideas || []).filter(i => i.status === 'bought');
  let totalSpent = boughtIdeas.reduce((s, i) => s + (parseFloat(i.price) || 0), 0);

  // If no sum collected yet — ask manually
  if (!totalSpent) {
    const input = await openArchiveSpentModal();
    if (input === null) return; // cancelled
    if (String(input).trim()) totalSpent = parseFloat(String(input).replace(/[^\d.]/g, '')) || 0;
  }

  const now = new Date();
  archive.push({
    id: uid(),
    personId: ev.personId,
    eventId,
    title: ev.title,
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    savedAt: now.toISOString(),
    price: totalSpent || null,
    ideas: boughtIdeas.map(i => i.title).join(', ')
  });
  events = events.filter(e => e.id !== eventId);
  save(KEY.EVENTS, events);
  save(KEY.ARCHIVE, archive);
  closeModal('event-detail-modal');
  renderCurrentScreen();
  showToast('Перемещено в архив');
}

/* ===== IDEA PICKER ===== */
let ideaPickerEventId = null;
let ideaPickerFilters = { interest: null, budget: null };

function openIdeaPicker(eventId) {
  ideaPickerEventId = eventId;
  ideaPickerFilters = { interest: null, budget: null };

  const ev = events.find(e => e.id === eventId);
  const person = ev ? people.find(p => p.id === ev.personId) : null;

  // Pre-select person's interests if available
  if (person && person.interests && person.interests.length > 0) {
    ideaPickerFilters.interest = person.interests[0];
  }

  renderIdeaPicker();
  openModal('idea-picker-modal');
}

function renderIdeaPicker() {
  const body = document.getElementById('idea-picker-body');
  if (!body) return;
  body.innerHTML = '';

  const ev = events.find(e => e.id === ideaPickerEventId);
  const person = ev ? people.find(p => p.id === ev.personId) : null;

  // Filter bar
  const filters = el('div', { class: 'idea-picker-filters' });

  INTERESTS.forEach(interest => {
    const chip = el('div', { class: `filter-chip${ideaPickerFilters.interest === interest ? ' active' : ''}` }, interest);
    chip.addEventListener('click', () => {
      ideaPickerFilters.interest = ideaPickerFilters.interest === interest ? null : interest;
      renderIdeaPicker();
    });
    filters.appendChild(chip);
  });

  body.appendChild(filters);

  const budgets = ['до 500', '500–1000', '1000–2000', '2000–4000', '4000+'];
  const budgetFilters = el('div', { class: 'idea-picker-filters' });
  budgets.forEach(b => {
    const chip = el('div', { class: `filter-chip${ideaPickerFilters.budget === b ? ' active' : ''}` }, b);
    chip.addEventListener('click', () => {
      ideaPickerFilters.budget = ideaPickerFilters.budget === b ? null : b;
      renderIdeaPicker();
    });
    budgetFilters.appendChild(chip);
  });
  body.appendChild(budgetFilters);

  // Filter ideas
  let filtered = GIFT_IDEAS;
  if (ideaPickerFilters.interest) filtered = filtered.filter(i => i.interest.includes(ideaPickerFilters.interest));
  if (ideaPickerFilters.budget) filtered = filtered.filter(i => i.budget === ideaPickerFilters.budget);

  // Sort: match person interests first
  if (person && person.interests && person.interests.length) {
    filtered = [...filtered].sort((a, b) => {
      const aMatch = a.interest.some(i => person.interests.includes(i)) ? 0 : 1;
      const bMatch = b.interest.some(i => person.interests.includes(i)) ? 0 : 1;
      return aMatch - bMatch;
    });
  }

  if (filtered.length === 0) {
    body.innerHTML += `<div class="empty-list">Нет идей по этим фильтрам</div>`;
    return;
  }

  const grid = el('div', { class: 'ideas-grid' });
  filtered.slice(0, 50).forEach(idea => {
    const card = el('div', { class: 'card picker-idea-card' });
    card.innerHTML = `
      <div class="picker-idea-title">${idea.title}</div>
      <div class="picker-idea-desc">${idea.description}</div>
      <div class="picker-idea-tags">${idea.interest.map(i => `<span class="picker-idea-tag">${i}</span>`).join('')}</div>
      <div class="picker-idea-budget">${idea.budget}</div>
    `;
    card.addEventListener('click', () => {
      const ev = events.find(e => e.id === ideaPickerEventId);
      if (!ev) return;
      if (!ev.ideas) ev.ideas = [];
      ev.ideas.push({ id: uid(), title: idea.title, status: 'idea', price: null, notes: idea.description, giftIdeaId: idea.id });
      save(KEY.EVENTS, events);
      closeModal('idea-picker-modal');
      renderEventDetail();
      renderCurrentScreen();
      showToast(`Добавлено: ${idea.title}`, 'success');
    });
    grid.appendChild(card);
  });
  body.appendChild(grid);
}

/* ===== NOTIFICATIONS ===== */
async function requestNotifications() {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  const perm = await Notification.requestPermission();
  settings.notificationPermission = perm;
  save(KEY.SETTINGS, settings);
  return perm === 'granted';
}

function scheduleNotifications() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const days = settings.notificationDays || [7, 1];
  events.forEach(ev => {
    if (!ev.date) return;
    const d = daysUntil(ev.date);
    if (d !== null && days.includes(d)) {
      const person = people.find(p => p.id === ev.personId);
      const title = `Скоро: ${ev.title}`;
      const body = `${person ? person.name + ' — ' : ''}${countdownLabel(d)}`;
      new Notification(title, { body, icon: './icons/icon-192.png' });
    }
  });
}

/* ===== ONBOARDING ===== */
function showOnboarding() {
  const ob = document.getElementById('onboarding');
  if (!ob) return;
  ob.style.display = 'flex';
  document.getElementById('onboarding-start-btn').addEventListener('click', () => {
    ob.style.display = 'none';
    settings.onboardingShown = true;
    save(KEY.SETTINGS, settings);
    requestNotifications();
  });
}

/* ===== PWA ===== */
function registerSW() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }
}

/* ===== INSTALL SCREEN ===== */
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
  // Re-render install screen if it's active
  if (currentScreen === 'install') renderInstall();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (currentScreen === 'install') renderInstall();
});

function renderInstall() {
  const content = document.querySelector('#screen-install .content');
  if (!content) return;
  content.innerHTML = '';

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true;

  // Install button block
  const installBlock = el('div', { class: 'card install-card' });
  if (isStandalone) {
    installBlock.innerHTML = `
      <div class="install-icon">✅</div>
      <div class="install-title">Приложение установлено!</div>
      <div class="install-desc">Профессор в деле уже есть на вашем экране. Всё готово!</div>
    `;
  } else if (deferredInstallPrompt) {
    installBlock.innerHTML = `
      <div class="install-icon">📲</div>
      <div class="install-title">Добавить на экран</div>
      <div class="install-desc">Нажмите кнопку — приложение появится на главном экране телефона как обычное приложение.</div>
    `;
    const btn = el('button', { class: 'btn btn-primary', style: 'width:100%;margin-top:12px;padding:16px;font-size:16px' });
    btn.textContent = '📲 Установить на экран';
    btn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        deferredInstallPrompt = null;
        showToast('Приложение установлено!', 'success');
        renderInstall();
      }
    });
    installBlock.appendChild(btn);
  } else {
    // Manual instructions
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    installBlock.innerHTML = `
      <div class="install-icon">📲</div>
      <div class="install-title">Добавить на экран</div>
      <div class="install-desc">${isIOS
        ? 'На iPhone/iPad: нажмите кнопку <strong>«Поделиться»</strong> (квадрат со стрелкой вверх) внизу экрана Safari, затем выберите <strong>«На экран "Домой"»</strong>.'
        : 'В браузере Chrome: нажмите <strong>меню (⋮)</strong> в правом верхнем углу, затем выберите <strong>«Добавить на главный экран»</strong> или <strong>«Установить приложение»</strong>.'
      }</div>
    `;
  }
  content.appendChild(installBlock);

  // Instructions
  const instrCard = el('div', { class: 'card install-instr-card' });
  instrCard.innerHTML = `
    <div class="install-instr-title">📖 Как пользоваться приложением</div>
    <div class="install-steps">
      <div class="install-step">
        <div class="install-step-num">1</div>
        <div class="install-step-text"><strong>Добавьте человека</strong> — перейдите в раздел «Люди» и нажмите <strong>+</strong>. Укажите имя, аватар, интересы и день рождения.</div>
      </div>
      <div class="install-step">
        <div class="install-step-num">2</div>
        <div class="install-step-text"><strong>Создайте событие</strong> — нажмите <strong>+</strong> в «Обзоре» или войдите в профиль человека. Укажите праздник, дату и бюджет.</div>
      </div>
      <div class="install-step">
        <div class="install-step-num">3</div>
        <div class="install-step-text"><strong>Добавьте идеи подарков</strong> — откройте событие и нажмите «Подобрать идею» для готовых вариантов или «Своя идея» для своего.</div>
      </div>
      <div class="install-step">
        <div class="install-step-num">4</div>
        <div class="install-step-text"><strong>Ведите чеклист</strong> — добавляйте задачи («купить открытку», «упаковать») и отмечайте выполненные.</div>
      </div>
      <div class="install-step">
        <div class="install-step-num">5</div>
        <div class="install-step-text"><strong>Отмечайте покупки</strong> — у каждой идеи нажмите «Куплено ✓» и укажите цену. Бюджет обновится автоматически.</div>
      </div>
      <div class="install-step">
        <div class="install-step-num">6</div>
        <div class="install-step-text"><strong>Завершите событие</strong> — нажмите «В архив» когда праздник прошёл. Расходы попадут в <strong>Статистику</strong>.</div>
      </div>
    </div>
  `;
  content.appendChild(instrCard);
}

/* ===== INIT ===== */
function buildUI() {
  // Nav
  const nav = document.getElementById('bottom-nav');
  [
    { id: 'overview', label: 'Обзор', icon: IC.home },
    { id: 'people', label: 'Люди', icon: IC.people },
    { id: 'stats', label: 'Статистика', icon: IC.stats },
    { id: 'install', label: 'Установить', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>` },
  ].forEach(item => {
    const btn = el('div', { class: `nav-item${item.id === currentScreen ? ' active' : ''}`, 'data-screen': item.id, onclick: () => showScreen(item.id) });
    btn.innerHTML = `${item.icon}<span>${item.label}</span>`;
    nav.appendChild(btn);
  });

  // Overview header
  document.querySelector('#screen-overview .screen-header .btn-icon').addEventListener('click', () => openAddEventModal(null, null));
  document.querySelector('#screen-people .screen-header .btn-icon').addEventListener('click', () => openAddPersonModal(null));

  // Person modal
  buildPersonModal();
  buildEventModal();
  buildEventDetailModal();
  buildPersonDetailModal();
  buildIdeaPickerModal();

  // Close on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(overlay.id); });
  });

  // New inline modals — close by clicking overlay
  ['checklist-add-modal', 'custom-idea-modal', 'idea-price-modal', 'archive-spent-modal'].forEach(id => {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });
}

function buildPersonModal() {
  const modal = document.getElementById('person-modal');
  if (!modal) return;

  // Type picker
  const typePicker = document.getElementById('person-type-picker');
  PERSON_TYPES.forEach(t => {
    const btn = el('div', { class: 'tag-btn', 'data-val': t, onclick: () => {
      typePicker.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }});
    btn.textContent = t;
    typePicker.appendChild(btn);
  });

  // Interests picker
  const intPicker = document.getElementById('person-interests-picker');
  INTERESTS.forEach(i => {
    const btn = el('div', { class: 'tag-btn', 'data-val': i, onclick: () => btn.classList.toggle('active') });
    btn.textContent = i;
    intPicker.appendChild(btn);
  });

  // Avatar emoji picker
  const emojiRow = document.getElementById('avatar-emoji-row');
  AVATAR_ICONS.forEach(icon => {
    const btn = el('div', { class: 'avatar-emoji-btn', 'data-icon': icon, onclick: () => {
      personAvatarData = null;
      personAvatarIcon = icon;
      renderPersonAvatarPreview();
    }});
    btn.textContent = icon;
    emojiRow.appendChild(btn);
  });

  // Avatar photo upload
  document.getElementById('person-avatar-preview').addEventListener('click', () => {
    document.getElementById('avatar-file-input').click();
  });
  document.getElementById('avatar-file-input').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      // Compress via canvas
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const max = 200;
        let w = img.width, h = img.height;
        if (w > max || h > max) { const r = max / Math.max(w, h); w *= r; h *= r; }
        canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        personAvatarData = canvas.toDataURL('image/jpeg', 0.8);
        renderPersonAvatarPreview();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  document.getElementById('person-save-btn').addEventListener('click', savePersonModal);
  document.getElementById('person-modal-close').addEventListener('click', () => closeModal('person-modal'));

  const delBtn = document.getElementById('person-delete-btn');
  if (delBtn) delBtn.addEventListener('click', () => deletePerson(editingPersonId));
}

function buildEventModal() {
  document.getElementById('event-save-btn').addEventListener('click', saveEventModal);
  document.getElementById('event-modal-close').addEventListener('click', () => closeModal('event-modal'));
  const delBtn = document.getElementById('event-delete-btn');
  if (delBtn) delBtn.addEventListener('click', () => deleteEvent(editingEventId));
}

function buildEventDetailModal() {
  document.getElementById('event-detail-close').addEventListener('click', () => closeModal('event-detail-modal'));
}

function buildPersonDetailModal() {
  document.getElementById('person-detail-close').addEventListener('click', () => closeModal('person-detail-modal'));
}

function buildIdeaPickerModal() {
  document.getElementById('idea-picker-close').addEventListener('click', () => closeModal('idea-picker-modal'));
}

document.addEventListener('DOMContentLoaded', () => {
  buildUI();
  registerSW();
  renderCurrentScreen();
  scheduleNotifications();

  if (!settings.onboardingShown) {
    showOnboarding();
  }
});
