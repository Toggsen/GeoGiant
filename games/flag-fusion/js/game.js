// Flag Fusion: page controller.
{
  const E = window.FFEngine;
  const { RULES, PARTS } = E;
  const $ = (s, r) => (r || document).querySelector(s);
  const FLAGS = 'assets/flags/';
  const BEST_KEY = 'flagfusion.best';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let state;

  function freshState() {
    return { score: 0, errors: 0, hintsLeft: RULES.HINTS, roundNo: 1, perfect: 0, phase: 'guess',
      round: null, answers: {}, hinted: {}, result: null, recent: [] };
  }
  function readBest() { try { return +localStorage.getItem(BEST_KEY) || 0; } catch (e) { return 0; } }
  function writeBest(v) { try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) { /* storage unavailable */ } }

  function startRound(animate) {
    state.round = E.newRound(Math.random, state.recent);
    state.recent = state.recent.concat([state.round.A, state.round.B, state.round.C]).slice(-18);
    state.answers = {};
    state.hinted = {};
    state.result = null;
    state.phase = 'guess';
    document.querySelectorAll('.pick').forEach((i) => { i.dataset.typing = ''; });
    render(animate);
    const first = $('#in-structure');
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
      input.disabled = reveal;
      const src = E.byCode[E.sourceOf(state.round, part)];
      $('.clue', box).innerHTML = state.hinted[part] ? `Starts with <b>${esc(src.name[0])}</b>` : '';
      $('.hint', box).disabled = reveal || state.hinted[part] || state.hintsLeft <= 0;
      box.classList.remove('ok', 'bad');
      const ans = $('.answer', box);
      if (reveal && state.result) {
        const ok = state.result.parts[part];
        box.classList.add(ok ? 'ok' : 'bad');
        const others = acc[part].filter((c) => c !== src.code).map((c) => E.byCode[c].name);
        let also = '';
        if (others.length) {
          const shown = others.slice(0, 4).join(', ');
          also = `<div class="also">Also accepted: ${esc(shown)}${others.length > 4 ? ` and ${others.length - 4} more` : ''}</div>`;
        }
        const yours = ok || !code ? '' : `<div class="also">You said ${esc(E.byCode[code].name)}</div>`;
        ans.innerHTML = `<img src="${FLAGS}${src.code}.webp" alt="Flag of ${esc(src.name)}"><div><div class="res ${ok ? 'ok' : 'bad'}">${ok ? 'Right' : 'Wrong'}: ${esc(src.name)}</div>${yours}${also}</div>`;
      } else ans.innerHTML = '';
    }
    $('#lock').hidden = reveal;
    $('#next').hidden = !reveal;
    $('#next').textContent = state.phase === 'over' ? 'See final score' : 'Next flag';
    updateLock();
    const v = $('#verdict');
    if (reveal && state.result) {
      const w = state.result.wrong;
      const head = w === 0 ? 'Perfect fusion!' : w === 3 ? 'All three missed' : `${3 - w} of 3 right`;
      v.innerHTML = `${head} <span class="pts">+${state.result.points}</span><small>${w ? `${w} error${w > 1 ? 's' : ''} added. ` : ''}${RULES.MAX_ERRORS - state.errors > 0 ? `${RULES.MAX_ERRORS - state.errors} error${RULES.MAX_ERRORS - state.errors === 1 ? '' : 's'} left before the run ends.` : 'That was your last error.'}</small>`;
    } else {
      v.innerHTML = `Name the three countries<small>Structure, emblem and colours each come from a different flag.</small>`;
    }
    $('#over').hidden = state.phase !== 'final';
    if (state.phase === 'final') showFinal();
  }
  function updateLock() {
    $('#lock').disabled = state.phase !== 'guess' || !PARTS.every((p) => state.answers[p]);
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
    if (state.phase !== 'guess' || !PARTS.every((p) => state.answers[p])) return;
    closeLists();
    const res = E.check(state.round, state.answers);
    state.result = res;
    state.score += res.points;
    state.errors = Math.min(RULES.MAX_ERRORS, state.errors + res.wrong);
    if (res.wrong === 0) state.perfect++;
    state.phase = state.errors >= RULES.MAX_ERRORS ? 'over' : 'reveal';
    render(false);
    $('#score').classList.remove('bump'); void $('#score').offsetWidth; $('#score').classList.add('bump');
    $('#next').focus({ preventScroll: true });
  }
  function next() {
    if (state.phase === 'over') { state.phase = 'final'; render(false); return; }
    if (state.phase !== 'reveal') return;
    state.roundNo++;
    startRound(true);
  }
  function useHint(part) {
    if (state.phase !== 'guess' || state.hinted[part] || state.hintsLeft <= 0) return;
    state.hinted[part] = true;
    state.hintsLeft--;
    render(false);
  }
  function restart() {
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
    const items = E.search(input.value, 8);
    active = { part, items, index: items.length ? 0 : -1 };
    list.innerHTML = items.length
      ? items.map((it, i) => `<li role="option" id="opt-${part}-${i}" data-code="${it.code}" aria-selected="${i === 0}"><img src="${FLAGS}${it.code}.webp" alt="" loading="lazy">${esc(it.name)}</li>`).join('')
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
    const input = $('#in-' + part);
    input.dataset.typing = '';
    input.value = E.byCode[code].name;
    input.classList.add('chosen');
    closeLists();
    updateLock();
    const order = PARTS.indexOf(part);
    const nextEmpty = PARTS.slice(order + 1).concat(PARTS.slice(0, order)).find((p) => !state.answers[p]);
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
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && state.phase !== 'guess' && !e.target.closest('button')) { e.preventDefault(); if (state.phase === 'final') restart(); else next(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.pickwrap')) closeLists(); });

  // ---------- boot (keeps a run alive across page updates) ----------
  function start(saved) {
    if (saved && saved.round && E.byCode[saved.round.A] && E.byCode[saved.round.B] && E.byCode[saved.round.C]) {
      state = Object.assign(freshState(), saved);
      render(false);
    } else {
      state = freshState();
      startRound(true);
    }
  }
  try { window.claude?.hot?.snapshot?.(() => state); } catch (e) { /* not hosted */ }
  if (window.claude?.hot?.ready) window.claude.hot.ready(start);
  else start(window.claude?.hot?.data ?? {});
}
