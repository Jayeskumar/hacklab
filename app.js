import { rooms, paths } from './rooms.js';
import { newShell } from './terminal.js';

const $ = (s) => document.querySelector(s);
const main = $('main');
const dialog = $('dialog');
const icon = (name, size = 18) =>
  `<svg class="icon" width="${size}" height="${size}" aria-hidden="true"><use href="./assets/icons.svg#${name}"/></svg>`;
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const byId = (id) => rooms.find((r) => r.id === id);
const pathFor = (r) => paths.find((p) => p.rooms.includes(r.id));
const categories = {
  'All rooms': 'layout-grid',
  Linux: 'terminal',
  Networking: 'network',
  'Web security': 'globe',
  'Blue team': 'shield',
  Forensics: 'fingerprint',
};
const emptyFilter = () => ({ category: 'All rooms', q: '', level: '', status: '' });
let filter = emptyFilter();
const key = 'hacklab-progress-v1';
const initial = () => ({ done: {}, saved: [], recent: [], name: 'Learner' });
let state = initial(),
  canSave = true;
try {
  const restored = JSON.parse(localStorage.getItem(key));
  if (restored?.done && Array.isArray(restored.saved) && Array.isArray(restored.recent)) {
    const valid = (id) => rooms.some((r) => r.id === id);
    state.saved = [...new Set(restored.saved.filter(valid))];
    state.recent = [...new Set(restored.recent.filter(valid))];
    if (typeof restored.name === 'string') state.name = restored.name.slice(0, 32);
    for (const r of rooms) {
      const n = restored.done[r.id];
      if (Number.isInteger(n) && n > 0 && n <= r.tasks.length) state.done[r.id] = n;
    }
  }
} catch {
  canSave = false;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    canSave = false;
  }
  if (!canSave) $('footer span:last-child').textContent = 'Local storage unavailable · Session only';
}
let timer;
function notice(message) {
  clearTimeout(timer);
  $('#notice').textContent = message;
  $('#notice').classList.add('visible');
  timer = setTimeout(() => $('#notice').classList.remove('visible'), 2400);
}
const solved = (r) => state.done[r.id] || 0;
const complete = (r) => solved(r) === r.tasks.length;
const xp = () => rooms.filter(complete).reduce((sum, r) => sum + r.xp, 0);
const saved = (r) => state.saved.includes(r.id);
const started = (r) => state.recent.includes(r.id);
const status = (r) => (complete(r) ? 'Completed' : started(r) ? 'In progress' : 'Not started');
const url = (r) => '#room/' + r.id;
const page = () => location.hash.slice(1).split('/')[0] || 'explore';
const progress = (n, total) =>
  `<progress value="${n}" max="${total}" aria-label="${n} of ${total} complete"></progress>`;
function header() {
  const nav = [
    ['explore', 'compass', 'Explore'],
    ['paths', 'route', 'Learning paths'],
    ['progress', 'chart-no-axes-column', 'My progress'],
  ];
  $('header').innerHTML = `<div class="wrap top">
    <a href="#explore" class="brand"><img src="./assets/mark.svg" width="38" height="38" alt="">HackLab</a>
    <nav>${nav.map(([href, i, title]) => `<a href="#${href}" ${page() === href ? 'aria-current="page"' : ''}>${icon(i, 19)}${title}</a>`).join('')}</nav>
    <div class="tools">
      <a class="xp" href="#progress" title="Experience points">${icon('zap', 19)}${xp()} XP</a>
      <a class="saves" href="#saved" aria-label="Saved rooms" title="Saved rooms" ${page() === 'saved' ? 'aria-current="page"' : ''}>${icon('bookmark', 21)}</a>
      <button class="profile" data-action="profile" aria-label="Learner profile"><img src="./assets/avatar.svg" width="38" height="38" alt="">${icon('chevron-down', 16)}</button>
    </div>
  </div>`;
}
function meta(r) {
  return `<div class="meta"><span class="level ${r.level}"><i></i>${r.level}</span><span>${icon('clock', 15)}${r.minutes} min</span><span>${icon('zap', 15)}${r.xp} XP</span></div>`;
}
function bookmark(r) {
  return `<button class="bookmark ${saved(r) ? 'on' : ''}" aria-label="${saved(r) ? 'Unsave' : 'Save'} ${r.title}" aria-pressed="${saved(r)}" data-save="${r.id}">${icon('bookmark', 18)}</button>`;
}
function card(r) {
  return `<article class="card">
    <a href="${url(r)}">
      <div class="art tile${r.tile}">${started(r) ? `<span class="status">${complete(r) ? icon('circle-check', 15) + 'Completed' : solved(r) + ' / ' + r.tasks.length + ' tasks'}</span>` : ''}</div>
      <div class="card-body"><h3>${r.title}</h3>${meta(r)}<p>${r.summary}</p></div>
    </a>${bookmark(r)}
  </article>`;
}
function pathStats(p) {
  const list = p.rooms.map(byId);
  return {
    list,
    count: list.filter(complete).length,
    next: list.find((r) => !complete(r)),
    minutes: list.reduce((a, r) => a + r.minutes, 0),
  };
}
function hero() {
  const p = paths.find((p) => pathStats(p).next) || paths[0];
  const { list, count, next, minutes } = pathStats(p);
  const active = list.some(started);
  return `<section class="hero">
    <div class="eyebrow">${icon('route', 18)} Featured path</div>
    <h1>${p.name}</h1>
    <p>${p.description}</p>
    <div class="facts"><span>${icon('layers', 17)}${list.length} rooms</span><span>${icon('clock', 16)}${minutes} min</span>
    <span>${icon('chart-no-axes-column', 18)}${p.id === 'foundations' ? 'Beginner' : 'Intermediate'}</span></div>
    <a class="primary" href="${url(next || list[0])}">${!next ? 'Review' : active ? 'Continue' : 'Start'} path ${icon('arrow-right', 19)}</a>
    ${active ? `<span class="hero-count">${count} / ${list.length} complete</span>` : ''}
  </section>`;
}
const empty = (title, desc, action = '<a class="secondary" href="#explore">Explore rooms</a>') =>
  `<section class="empty">${icon('boxes', 32)}<h3>${title}</h3><p>${desc}</p>${action}</section>`;
function results() {
  const list = rooms.filter(
    (r) =>
      (r.category === filter.category || filter.category === 'All rooms') &&
      (!filter.level || filter.level === r.level) &&
      (!filter.status || filter.status === status(r)) &&
      [r.title, r.summary, r.category, r.source, ...r.tasks.map((t) => t.title)]
        .join(' ')
        .toLowerCase()
        .includes(filter.q.trim().toLowerCase()),
  );
  $('#results').innerHTML = list.length
    ? list.map(card).join('')
    : empty(
        'No matching rooms',
        'Try a different search or clear your filters.',
        '<button class="secondary" data-action="clear">Clear all</button>',
      );
  $('#result-count').textContent = list.length + ' rooms';
  const count = Number(!!filter.level) + Number(!!filter.status);
  $('#filter').innerHTML =
    icon('sliders-horizontal', 17) + 'Filters' + (count ? ' (' + count + ')' : '');
  $('#filter').classList.toggle('active', !!count);
  document
    .querySelectorAll('[data-category]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.category === filter.category));
}
function explore() {
  main.innerHTML =
    hero() +
    `<section class="explore">
    <div class="heading"><h2>Explore rooms</h2>
    <div class="controls"><label class="search">${icon('search', 18)}<input type="search" aria-label="Search rooms" placeholder="Search rooms..." value="${esc(filter.q)}"></label>
    <button class="secondary" id="filter" data-action="filter"></button></div></div>
    <div class="categories">${Object.entries(categories)
      .map(([c, i]) => `<button data-category="${c}">${icon(i, 16)}${c}</button>`)
      .join('')}</div>
    <span id="result-count" class="sr" aria-live="polite"></span><div class="grid" id="results"></div>
  </section>`;
  $('input[type=search]').oninput = (e) => {
    filter.q = e.target.value;
    results();
  };
  results();
}
function showPaths() {
  main.innerHTML =
    `<h1>Learning paths</h1><p>Follow a guided sequence or choose any room to get started.</p>` +
    paths
      .map((p, i) => {
        const { list, count, next, minutes } = pathStats(p);
        return `<section class="path panel">
      <div class="path-summary"><div class="eyebrow">${icon(p.icon)}Path 0${i + 1} · ${minutes} min</div>
      <h2>${p.name}</h2><p>${p.description}</p>
      ${progress(count, list.length)}<small>${count} / ${list.length} rooms completed</small>
      <a class="primary" href="${url(next || list[0])}">${!next ? 'Review' : list.some(started) ? 'Continue' : 'Start'} path ${icon('arrow-right')}</a></div>
      <div class="steps">${list
        .map(
          (
            r,
            j,
          ) => `<a href="${url(r)}"><span class="num">${complete(r) ? icon('circle-check') : j + 1}</span>
      <div><strong>${r.title}</strong><small>${r.minutes} min · ${status(r)}</small></div>${icon('chevron-right')}</a>`,
        )
        .join('')}</div>
    </section>`;
      })
      .join('');
}
function showProgress() {
  const done = rooms.filter(complete);
  const active = state.recent.map(byId).filter((r) => r && !complete(r));
  const stats = [
    ['zap', xp(), 'Total XP'],
    ['circle-check', done.length + ' / ' + rooms.length, 'Rooms completed'],
    ['target', rooms.reduce((a, r) => a + solved(r), 0), 'Tasks solved'],
  ];
  main.innerHTML = `<h1>My progress</h1><p>${esc(state.name)} · ${canSave ? 'Saved on this browser' : 'Session only'}</p>
    <div class="grid stats">${stats.map(([i, n, label]) => `<section class="panel">${icon(i, 24)}<h2>${n}</h2>${label}</section>`).join('')}</div>
    ${active.length ? `<h2>Continue learning</h2><div class="grid">${active.map(card).join('')}</div>` : ''}
    ${done.length ? `<h2>Completed rooms</h2><div class="grid">${done.map(card).join('')}</div>` : ''}
    ${!active.length && !done.length ? empty('Your first room awaits', 'Finish all three tasks in a room to earn its XP.') : ''}`;
}
function showSaved() {
  main.innerHTML =
    `<h1>Saved rooms</h1><p>Bookmark rooms to return to them later.</p><div class="grid">` +
    (state.saved.length
      ? state.saved.map(byId).filter(Boolean).map(card).join('')
      : empty('No saved rooms yet', 'Use the bookmark on any room to save it here.')) +
    '</div>';
}
function modal(title, html, submit) {
  dialog.innerHTML = `<form><div class="heading"><h2 id="dialog-title">${title}</h2><button type="button" aria-label="Close" data-action="close">${icon('x', 21)}</button></div>${html}</form>`;
  $('dialog form').onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    dialog.close();
    submit(data);
  };
  dialog.showModal();
}
function filters() {
  const field = (name, label, values) =>
    `<label>${label}<select name="${name}">${values.map((v, i) => `<option value="${i ? v : ''}" ${v === filter[name] ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
  modal(
    'Filter rooms',
    field('level', 'Difficulty', ['All levels', 'Easy', 'Medium', 'Hard']) +
      field('status', 'Progress', ['Any progress', 'Not started', 'In progress', 'Completed']) +
      '<div class="actions"><button type="button" data-action="clear">Clear all</button><button class="primary">Apply filters</button></div>',
    (data) => {
      filter.level = data.get('level');
      filter.status = data.get('status');
      results();
    },
  );
}
function profile() {
  modal(
    'Learner profile',
    `<label>Display name<input name="name" required maxlength="32" value="${esc(state.name)}"></label>
  <p>${canSave ? 'Your name, progress, and bookmarks stay in this browser.' : 'Browser storage unavailable. Changes last until you reload.'} Earn XP once per room by solving every task.</p>
  <div class="actions"><button type="button" class="danger" data-action="reset">Reset progress</button><button class="primary">Save profile</button></div>`,
    (data) => {
      state.name = data.get('name').trim() || 'Learner';
      save();
      if (page() === 'progress') showProgress();
      notice('Profile saved');
    },
  );
}

function setupTerminal(shell) {
  const input = $('#cmd'),
    log = $('#output');
  function execute(command) {
    const line = command.trim();
    if (line === 'clear') log.textContent = '';
    else {
      const prompt = shell.prompt;
      const result = shell.run(line);
      log.textContent += prompt + line + '\n' + (result ? result + '\n' : '');
    }
    $('#prompt').textContent = shell.prompt;
    input.value = '';
    log.scrollTop = log.scrollHeight;
    input.focus();
  }
  $('#prompt').textContent = shell.prompt;
  $('#shell').onsubmit = (e) => {
    e.preventDefault();
    execute(input.value);
  };
  document.querySelectorAll('[data-cmd]').forEach(
    (btn) =>
      (btn.onclick = () => {
        input.value = btn.dataset.cmd;
        $('#shell').requestSubmit();
      }),
  );
}
function room(r) {
  if (!r) return explore();
  state.recent = [r.id, ...state.recent.filter((id) => id !== r.id)];
  save();
  const p = pathFor(r),
    num = p.rooms.indexOf(r.id);
  const shell = newShell();
  main.innerHTML = `<a class="back" href="#explore">${icon('arrow-left', 16)} Explore rooms</a>
    <div class="room-top"><div><a class="eyebrow" href="#paths">${esc(p.name)} · Room ${num + 1} of ${p.rooms.length}</a>
    <h1>${r.title}</h1>${meta(r)}</div>${bookmark(r)}</div>
    <div class="workspace">
      <section class="panel lesson"></section>
      <section class="evidence">
        <h3>${icon(r.data ? 'file-text' : 'terminal')}${r.source}</h3>
        ${
          r.data
            ? `<pre>${esc(r.data)}</pre>`
            : `<pre id="output" role="log">Welcome to HackLab Linux. Type help for commands.\n</pre>
        <form id="shell"><label for="cmd" id="prompt"></label><input id="cmd" maxlength="150" aria-label="Terminal command" autocomplete="off" spellcheck="false" autocapitalize="none"></form>
        <div class="commands">${['help', 'pwd', 'ls', 'ls -a', 'cd ~', 'clear'].map((c) => `<button data-cmd="${c}">${c}</button>`).join('')}</div>`
        }
        <div class="sim">${icon('shield-check', 16)} Simulation · No external connection</div>
      </section>
    </div>`;
  if (!r.data) setupTerminal(shell);
  showTask(r, complete(r) ? 0 : solved(r));
}
function showTask(r, index) {
  const t = r.tasks[index],
    done = index < solved(r);
  const field = t.options
    ? t.options
        .map(
          (o) =>
            `<label class="option"><input type="radio" name="answer" value="${esc(o)}" required>${esc(o)}</label>`,
        )
        .join('')
    : '<input class="answer" name="answer" required aria-labelledby="question" placeholder="Type your answer..." autocomplete="off" maxlength="120" spellcheck="false" autocapitalize="none">';
  $('.lesson').innerHTML =
    `<div class="taskbar">${r.tasks.map((task, i) => `<button class="${i === index ? 'current' : ''}" ${i > solved(r) ? 'disabled' : ''}>${i < solved(r) ? icon('check', 15) : i > solved(r) ? icon('lock', 13) : ''}Task ${i + 1}</button>`).join('')}</div>
    <h2>${t.title}</h2><p>${esc(t.lesson)}</p>
    <form id="challenge"><fieldset><legend id="question">${esc(t.question)}</legend>${done ? `<div class="correct">${icon('circle-check')} ${esc(t.answer)}</div>` : field}</fieldset>
    <div id="feedback" role="status">${done ? esc(t.why) : ''}</div>
    ${done ? '' : `<details><summary>${icon('lightbulb', 17)} Hint</summary><p>${esc(t.hint)}</p></details>`}
    <button class="primary">${done ? (index === r.tasks.length - 1 ? 'View results' : 'Next task') : 'Check answer'} ${icon('arrow-right')}</button></form>`;
  document.querySelectorAll('.taskbar button').forEach((b, i) => (b.onclick = () => showTask(r, i)));
  $('#challenge').onsubmit = (e) => {
    e.preventDefault();
    if (done) {
      if (index + 1 === r.tasks.length) finish(r);
      else showTask(r, index + 1);
    } else {
      const answer = new FormData(e.target).get('answer').trim();
      if (answer.toLowerCase() !== t.answer.toLowerCase()) {
        $('#feedback').className = 'danger';
        $('#feedback').textContent = 'Try again. Check the evidence or open the hint below.';
        return;
      }
      state.done[r.id] = index + 1;
      save();
      if (complete(r)) {
        header();
        notice('Room completed! +' + r.xp + ' XP');
      }
      showTask(r, index);
      $('.correct').setAttribute('role', 'status');
    }
    const focusTarget = done ? $('.workspace h2') : $('.correct');
    focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
    if (matchMedia('(max-width: 900px)').matches) {
      (done ? $('.workspace') : $('#challenge')).scrollIntoView({ block: 'start' });
    }
  };
}
function finish(r) {
  const p = pathFor(r),
    { list, next, count } = pathStats(p);
  const follow = list.slice(p.rooms.indexOf(r.id) + 1).find((item) => !complete(item)) || next;
  $('.lesson').innerHTML = `<div class="success">${icon('trophy', 42)}<h2>Room complete!</h2>
    <p>${r.tasks.length} tasks solved · ${r.xp} XP earned</p>
    ${progress(count, list.length)}<p>${p.name} · ${count} of ${list.length} rooms complete</p>
    <a class="primary" href="${follow ? url(follow) : '#paths'}">${follow ? 'Next: ' + follow.title : 'View learning paths'} ${icon('arrow-right')}</a>
    <button data-action="review">Review tasks</button></div>`;
}
function render() {
  dialog.close();
  header();
  const [view, id] = location.hash.slice(1).split('/');
  switch (view) {
    case 'saved':
      showSaved();
      break;
    case 'progress':
      showProgress();
      break;
    case 'paths':
      showPaths();
      break;
    case 'room':
      room(byId(id));
      break;
    default:
      explore();
  }
  if (!canSave) $('footer span:last-child').textContent = 'Local storage unavailable · Session only';
  document.title = (main.querySelector('h1')?.textContent || 'Explore') + ' · HackLab';
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
document.addEventListener('click', (e) => {
  const link = e.target.closest('a');
  if (link?.classList.contains('skip')) {
    e.preventDefault();
    main.focus();
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.category) {
    filter.category = b.dataset.category;
    results();
  }
  if (b.dataset.save) {
    const r = byId(b.dataset.save);
    state.saved = saved(r) ? state.saved.filter((id) => id !== r.id) : [r.id, ...state.saved];
    save();
    if (page() === 'saved') showSaved();
    else {
      b.outerHTML = bookmark(r);
      $('[data-save="' + r.id + '"]')?.focus({ preventScroll: true });
    }
    notice(saved(r) ? 'Room saved' : 'Removed from saved rooms');
  }
  switch (b.dataset.action) {
    case 'filter':
      filters();
      break;
    case 'clear':
      dialog.close();
      filter = emptyFilter();
      $('input[type=search]').value = '';
      results();
      break;
    case 'profile':
      profile();
      break;
    case 'reset':
      dialog.close();
      modal(
        'Reset progress?',
        '<p>This clears solved tasks, room history and XP on this browser. Your bookmarks will stay.</p><div class="actions"><button type="button" data-action="close">Cancel</button><button class="secondary danger">Reset progress</button></div>',
        () => {
          state.done = {};
          state.recent = [];
          save();
          filter = emptyFilter();
          location.hash = 'explore';
          render();
          notice('Progress reset');
        },
      );
      break;
    case 'review':
      render();
      break;
    case 'close':
      dialog.close();
      break;
  }
});
window.addEventListener('hashchange', render);
render();
