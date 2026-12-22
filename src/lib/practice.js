// Turns the queries in a lesson into boxes you can type in and run.
import { table } from './table.js';
import { MOST } from './check.js';
const LIMIT = 5000;
let worker, loading, waiting = null, calls = 0;

function load() {
  return loading ??= new Promise((yes, no) => {
    worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    const fail = () => { worker.terminate(); loading = null; const e = new Error('The practice box couldn\'t load. Check your internet and try again.'); no(e); waiting?.({ problem: e.message }); };
    worker.onmessage = ({ data }) => { if (data.ready) yes(); else if (data.broken) fail(); else if (data.id === calls) waiting?.(data); };
    worker.onerror = fail;
  });
}
async function ask(job) {
  try { await load(); } catch (e) { return { problem: e.message }; }
  return new Promise(done => {
    const id = ++calls;
    waiting?.({ stopped: true });
    const stop = setTimeout(() => { worker.terminate(); loading = null; waiting = null; done({ problem: 'That query was taking too long, so I stopped it. Check that it can finish.' }); }, LIMIT);
    waiting = reply => { clearTimeout(stop); waiting = null; done(reply); };
    worker.postMessage({ id, ...job });
  });
}

const make = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

function editor({ label, start, button, job, placeholder = '' }) {
  const box = make('textarea', { value: start, placeholder, spellcheck: false, autocapitalize: 'off', rows: 1 }), run = make('button', { type: 'button', className: 'go', textContent: button }), reset = make('button', { type: 'button', className: 'reset', textContent: 'Start again' });
  const note = make('p', { className: 'note' }), out = make('div', { className: 'out' });
  box.setAttribute('aria-label', label); box.setAttribute('autocorrect', 'off'); note.setAttribute('role', 'status');
  const fit = () => { box.rows = Math.max(3, box.value.split('\n').length); };
  const tell = (text, kind = '') => { note.textContent = text; note.className = `note ${kind}`; };
  let turn = 0;
  const go = async () => {
    if (!box.value.trim()) { tell('Write a query first.', 'no'); box.focus(); return; }
    const mine = ++turn, late = setTimeout(() => tell('Running…'), 250);
    const r = await ask({ sql: box.value, ...job });
    clearTimeout(late);
    if (mine !== turn || r.stopped) return;
    out.innerHTML = (r.tables ?? []).map(t => table(t, t.more ? `Result, first ${MOST} rows` : 'Result')).join('');
    if (r.problem) tell(r.problem, 'no'); else if (r.verdict) tell(r.verdict.say, r.verdict.right ? 'yes' : 'no'); else tell(r.tables.length ? '' : 'Done. This SQL doesn\'t show a result. Add a SELECT to see what changed.');
  };
  run.onclick = go; box.oninput = fit; box.onfocus = () => load().catch(() => {});
  box.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); } };
  reset.onclick = () => { turn++; box.value = start; fit(); tell(''); out.replaceChildren(); box.focus(); };
  fit();
  return { box, el: make('div', { className: 'editor' }, box, make('div', { className: 'bar' }, run, reset), note, out), go, out };
}

export function practice() {
  const data = document.getElementById('steps');
  if (!data) return;
  const steps = JSON.parse(data.textContent), before = n => steps.slice(0, n).map(s => s.sql);
  document.querySelectorAll('.live').forEach(live => {
    const n = +live.dataset.n, open = make('button', { type: 'button', className: 'open', textContent: 'Change and run this' }), pre = live.querySelector('pre');
    pre.after(make('div', { className: 'bar' }, open));
    open.onclick = () => {
      const old = [...live.querySelectorAll('.result')], e = editor({ label: 'Change this query', start: steps[n].sql, button: 'Run', job: { before: before(n) } });
      e.out.append(...old); live.replaceChildren(e.el); e.box.focus();
      const first = e.out.innerHTML; e.el.querySelector('.reset').addEventListener('click', () => { e.out.innerHTML = first; });
    };
  });
  document.querySelectorAll('.try').forEach(task => {
    const n = +task.dataset.n, e = editor({ label: 'Your SQL', start: '', placeholder: 'Write your SQL here', button: 'Check my answer', job: { before: before(n), task: steps[n].task, answer: steps[n].sql } });
    task.querySelector('details').before(e.el);
  });
}
