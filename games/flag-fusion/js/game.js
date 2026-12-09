// Page controller shared by Flag Fusion and Fragments. A page can set window.GAME_CONFIG
// ({ engine, flags, bestKey, perfect }) before loading this file; the defaults are Flag Fusion's.
{
  const CFG = window.GAME_CONFIG || {};
  const E = window[CFG.engine || 'FFEngine'];
  const { RULES, PARTS } = E;
  const SFX = window.FFSound || new Proxy({}, { get: () => () => {} });
  const $ = (s, r) => (r || document).querySelector(s);
  const FLAGS = CFG.flags || 'assets/flags/';
  const BEST_KEY = CFG.bestKey || 'flagfusion.best';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let state;

  function freshState() {
    return { score: 0, errors: 0, hintsLeft: RULES.HINTS, roundNo: 1, perfect: 0, phase: 'guess',
      round: null, answers: {}, hinted: {}, solved: {}, missed: {}, potential: RULES.PERFECT, tries: 0, result: null, recent: [] };
  }
  function readBest() { try { return +localStorage.getItem(BEST_KEY) || 0; } catch (e) { return 0; } }
  function writeBest(v) { try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) { /* storage unavailable */ } }

  function startRound(animate) {
    state.round = E.newRound(Math.random, state.recent);
    state.recent = state.recent.concat([state.round.A, state.round.B, state.round.C]).slice(-18);
    state.answers = {};
    state.hinted = {};
    state.solved = {};
    state.missed = {};
    state.potential = RULES.PERFECT;
    state.tries = 0;
    state.result = null;
    state.phase = 'guess';
    document.querySelectorAll('.pick').forEach((i) => { i.dataset.typing = ''; });
    render(animate);
    const first = $('#in-' + PARTS[0]);
    if (first && window.matchMedia('(min-width: 900px)').matches) first.focus({ preventScroll: true });
  }

  // ---------- rendering ----------
  function pips(el, total, on, label) {
    el.innerHTML = Array.from({ length: total }, (_, i) => `<span class="pip${i < on ? ' on' : ''}"></span>`).join('');
    el.setAttribute('aria-label', label);
  }
  function render(animate) {
    $('#score').textContent = state.score;
    $('#roundNo').textContent = state.roundNo;
    pips($('#errors'), RULES.MAX_ERRORS, state.errors, `${state.errors} of ${RULES.MAX_ERRORS} errors`);
    pips($('#hints'), RULES.HINTS, state.hintsLeft, `${state.hintsLeft} hints left`);
    $('#flag').innerHTML = E.render(state.round, 600, 400);
    if (animate) { const c = $('#cloth'); c.classList.remove('unfurl'); void c.offsetWidth; c.classList.add('unfurl'); }
    const reveal = state.phase !== 'guess';
    const acc = E.acceptable(state.round);
    for (const part of PARTS) {
      const box = $(`.part[data-part="${part}"]`);
      const input = $('.pick', box);
      const code = state.answers[part];
      input.value = code ? E.byCode[code].name : (input.dataset.typing || '');
      input.classList.toggle('chosen', !!code);
      const solved = !!state.solved[part];
      input.disabled = reveal || solved;
      const src = E.byCode[E.sourceOf(state.round, part)];
      $('.clue', box).innerHTML = state.hinted[part] && !solved ? `Starts with <b>${esc(src.name[0])}</b>` : '';
      $('.hint', box).disabled = reveal || solved || state.hinted[part] || state.hintsLeft <= 0;
      box.classList.remove('ok', 'bad');
      const ans = $('.answer', box);
      if (!reveal && solved) {
        box.classList.add('ok');
        ans.innerHTML = `<div class="tick" aria-hidden="true">✓</div><div class="res ok">Correct</div>`;
      } else if (!reveal && state.missed[part]) {
        box.classList.add('bad');
        ans.innerHTML = `<div class="tick bad" aria-hidden="true">✗</div><div><div class="res bad">Not ${esc(E.byCode[state.missed[part]].name)}</div><div class="also">Try again. This part cost you 10 points.</div></div>`;
      } else if (reveal) {
        const ok = !!state.solved[part];
        box.classList.add(ok ? 'ok' : 'bad');
        const others = acc[part].filter((c) => c !== src.code).map((c) => E.byCode[c].name);
        let also = '';
        if (others.length) {
          const shown = others.slice(0, 4).join(', ');
          also = `<div class="also">Also accepted: ${esc(shown)}${others.length > 4 ? ` and ${others.length - 4} more` : ''}</div>`;
        }
        const what = E.label ? `<div class="what">${esc(E.label(state.round, part))}</div>` : '';
        ans.innerHTML = `<img src="${FLAGS}${src.code}.webp" alt="Flag of ${esc(src.name)}"><div><div class="res ${ok ? 'ok' : 'bad'}">${ok ? '' : 'Answer: '}${esc(src.name)}</div>${what}${also}</div>`;
      } else ans.innerHTML = '';
    }
    $('#lock').hidden = reveal;
    $('#next').hidden = !reveal;
    $('#next').textContent = state.phase === 'over' ? 'See final score' : 'Next flag';
    updateLock();
    const v = $('#verdict');
    const left = RULES.MAX_ERRORS - state.errors;
    const leftText = left > 0 ? `${left} error${left === 1 ? '' : 's'} left in this run.` : 'That was your last error.';
    if (state.phase === 'reveal') {
      const head = state.potential === RULES.PERFECT ? (CFG.perfect || 'Perfect fusion!') : 'Solved';
      v.innerHTML = `${head} <span class="pts">+${state.potential}</span><small>${leftText}</small>`;
    } else if (state.phase === 'over' || state.phase === 'final') {
      v.innerHTML = `Out of errors<small>Here is how this flag was made.</small>`;
    } else if (state.tries > 0) {
      const n = PARTS.filter((p) => state.solved[p]).length;
      v.innerHTML = `${n} of 3 right, keep going<small>This flag is now worth <b class="num">${state.potential}</b> points. ${leftText}</small>`;
    } else {
      v.innerHTML = `Name the three countries<small>This flag is worth <b class="num">${state.potential}</b> points. Each wrong part costs 10.</small>`;
    }
    $('#over').hidden = state.phase !== 'final';
    if (state.phase === 'final') showFinal();
  }
  function updateLock() {
    $('#lock').disabled = state.phase !== 'guess' || !PARTS.every((p) => state.solved[p] || state.answers[p]);
  }
  function showFinal() {
    const best = Math.max(readBest(), state.score);
    writeBest(best);
    $('#finalScore').textContent = state.score;
    const rounds = state.roundNo;
    $('#overLine').textContent = `${rounds} flag${rounds === 1 ? '' : 's'} played, ${state.perfect} perfect. Best run: ${best} points.`;
    setTimeout(() => $('#again').focus(), 30);
  }

  // ---------- actions ----------
  function lockIn() {
    if (state.phase !== 'guess' || !PARTS.every((p) => state.solved[p] || state.answers[p])) return;
    closeLists();
    const res = E.check(state.round, state.answers);
    state.result = res;
    state.tries++;
    state.missed = {};
    let wrong = 0;
    for (const p of PARTS) {
      if (state.solved[p]) continue;
      if (res.parts[p]) state.solved[p] = true;
      else { wrong++; state.missed[p] = state.answers[p]; delete state.answers[p]; $('#in-' + p).dataset.typing = ''; }
    }
    state.potential = Math.max(0, state.potential - RULES.PENALTY * wrong);
    state.errors = Math.min(RULES.MAX_ERRORS, state.errors + wrong);
    if (PARTS.every((p) => state.solved[p])) {
      state.score += state.potential;
      if (state.potential === RULES.PERFECT) state.perfect++;
      state.phase = 'reveal';
    } else if (state.errors >= RULES.MAX_ERRORS) {
      state.phase = 'over';
    }
    if (state.phase === 'reveal') (state.potential === RULES.PERFECT ? SFX.perfect : SFX.solved)();
    else if (state.phase === 'over') SFX.over();
    else if (wrong) SFX.wrong();
    render(false);
    if (state.phase === 'guess') {
      const first = PARTS.find((p) => !state.solved[p]);
      $('#in-' + first).focus();
      return;
    }
    $('#score').classList.remove('bump'); void $('#score').offsetWidth; $('#score').classList.add('bump');
    $('#next').focus({ preventScroll: true });
  }
  function next() {
    if (state.phase === 'over') { state.phase = 'final'; render(false); return; }
    if (state.phase !== 'reveal') return;
    state.roundNo++;
    SFX.unfurl();
    startRound(true);
  }
  function useHint(part) {
    if (state.phase !== 'guess' || state.hinted[part] || state.hintsLeft <= 0) return;
    state.hinted[part] = true;
    state.hintsLeft--;
    SFX.hint();
    render(false);
  }
  function restart() {
    SFX.unfurl();
    state = freshState();
    startRound(true);
  }

  // ---------- country picker ----------
  let active = null; // {part, items, index}
  function closeLists() {
    document.querySelectorAll('.list').forEach((l) => { l.hidden = true; });
    document.querySelectorAll('.pick').forEach((i) => i.setAttribute('aria-expanded', 'false'));
    active = null;
  }
  function openList(input) {
    const part = input.dataset.part;
    const list = $('#list-' + part);
    const items = E.search(input.value, 400); // every match; the list scrolls
    active = { part, items, index: items.length ? 0 : -1 };
    list.innerHTML = items.length
      ? items.map((it, i) => `<li role="option" id="opt-${part}-${i}" data-code="${it.code}" aria-selected="${i === 0}">${esc(it.name)}</li>`).join('')
      : '<li aria-disabled="true">No country matches</li>';
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
  function highlight(i) {
    if (!active || !active.items.length) return;
    active.index = (i + active.items.length) % active.items.length;
    const list = $('#list-' + active.part);
    list.querySelectorAll('li').forEach((li, j) => li.setAttribute('aria-selected', String(j === active.index)));
    const el = list.children[active.index];
    if (el) el.scrollIntoView({ block: 'nearest' });
  }
  function choose(part, code) {
    state.answers[part] = code;
    SFX.select();
    const input = $('#in-' + part);
    input.dataset.typing = '';
    input.value = E.byCode[code].name;
    input.classList.add('chosen');
    closeLists();
    updateLock();
    const order = PARTS.indexOf(part);
    const nextEmpty = PARTS.slice(order + 1).concat(PARTS.slice(0, order)).find((p) => !state.answers[p] && !state.solved[p]);
    if (nextEmpty) $('#in-' + nextEmpty).focus();
    else $('#lock').focus();
  }

  document.querySelectorAll('.pick').forEach((input) => {
    input.addEventListener('focus', () => { if (state.answers[input.dataset.part]) input.select(); else if (input.value.trim()) openList(input); });
    input.addEventListener('input', () => {
      delete state.answers[input.dataset.part];
      input.dataset.typing = input.value;
      input.classList.remove('chosen');
      updateLock();
      if (input.value.trim()) openList(input); else closeLists();
    });
    input.addEventListener('keydown', (e) => {
      const part = input.dataset.part;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!active || active.part !== part) openList(input); else highlight(active.index + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (active && active.part === part) highlight(active.index - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (active && active.part === part && active.index >= 0) choose(part, active.items[active.index].code);
        else if (state.answers[part]) lockIn();
      } else if (e.key === 'Escape') closeLists();
    });
    input.addEventListener('blur', () => setTimeout(() => {
      if (active && active.part === input.dataset.part && !$('#list-' + input.dataset.part).contains(document.activeElement)) closeLists();
    }, 150));
  });
  document.querySelectorAll('.list').forEach((list) => {
    list.addEventListener('mousedown', (e) => e.preventDefault());
    list.addEventListener('click', (e) => {
      const li = e.target.closest('li[data-code]');
      if (li) choose(list.id.replace('list-', ''), li.dataset.code);
    });
  });
  document.querySelectorAll('.hint').forEach((b) => b.addEventListener('click', () => useHint(b.dataset.part)));
  $('#guess').addEventListener('submit', (e) => { e.preventDefault(); lockIn(); });
  $('#next').addEventListener('click', next);
  $('#again').addEventListener('click', restart);
  if (!/\/games\//.test(location.pathname)) { const h = $('.home'); if (h) h.hidden = true; }
  const muteBtn = $('#mute');
  const showMute = () => { muteBtn.setAttribute('aria-pressed', String(SFX.muted)); muteBtn.title = SFX.muted ? 'Sound off' : 'Sound on'; muteBtn.classList.toggle('off', !!SFX.muted); };
  muteBtn.addEventListener('click', () => { SFX.setMuted(!SFX.muted); showMute(); });
  showMute();
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && state.phase !== 'guess' && !e.target.closest('button')) { e.preventDefault(); if (state.phase === 'final') restart(); else next(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.pickwrap')) closeLists(); });

  // ---------- boot (keeps a run alive across page updates) ----------
  function start(saved) {
    const ok = saved && saved.round && (E.valid ? E.valid(saved.round) : E.byCode[saved.round.A] && E.byCode[saved.round.B] && E.byCode[saved.round.C]);
    if (ok) {
      state = Object.assign(freshState(), saved);
      render(false);
    } else {
      state = freshState();
      startRound(true);
    }
  }
  try { window.claude?.hot?.snapshot?.(() => state); } catch (e) { /* not hosted */ }
  window.FFGame = { get state() { return state; } }; // read-only handle for tests
  if (window.claude?.hot?.ready) window.claude.hot.ready(start);
  else start(window.claude?.hot?.data ?? {});
}
