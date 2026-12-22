// Runs a visitor's SQL on a fresh copy of the shop and compares it with a task's answer.
export const MOST = 200;

// One table for each statement that returns columns. Stops reading a statement after MOST rows.
export function runAll(db, sql) {
  const tables = [];
  for (const q of db.iterateStatements(sql)) {
    const columns = q.getColumnNames(), rows = [];
    let more = false;
    while (q.step()) { if (rows.length === MOST) { more = true; break; } rows.push(q.get()); }
    if (columns.length) tables.push({ columns, rows, more });
  }
  return tables;
}
// Everything stored in the shop, to notice a change that reached too many rows.
function dump(db) {
  const names = runAll(db, "SELECT name FROM sqlite_schema WHERE type = 'table' ORDER BY name")[0].rows.flat();
  return JSON.stringify(names.map(n => [n, runAll(db, `SELECT * FROM "${n.replace(/"/g, '""')}"`)[0].rows.map(r => JSON.stringify(r)).sort()]));
}

const same = (a, b) => a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-6);
const text = row => JSON.stringify(row.map(v => typeof v === 'number' ? +v.toFixed(6) : v));
const sorted = rows => rows.map(text).sort().join('\n');

// Finds which of the visitor's columns hold the values the answer needs. Names and column order don't matter.
function match(want, got) {
  const column = (t, i) => sorted(t.rows.map(r => [r[i]])), mine = got.columns.map((_, i) => column(got, i)), goal = sorted(want.rows);
  const fits = want.columns.map((_, i) => mine.flatMap((m, j) => m === column(want, i) ? [j] : []));
  const look = picked => {
    if (picked.length === fits.length) return sorted(got.rows.map(r => picked.map(j => r[j]))) === goal ? picked : null;
    for (const j of fits[picked.length]) if (!picked.includes(j)) { const found = look([...picked, j]); if (found) return found; }
    return null;
  };
  return look([]);
}
// True if the rows are in the order the answer asks for. Rows that tie may come in any order.
function inOrder(want, got, picked, answer) {
  const by = answer.replace(/;\s*$/, '').match(/\bORDER BY\s+([^()]*?)(?:\s+LIMIT\b[^()]*)?$/i);
  if (!by) return true;
  const keys = by[1].split(',').map(k => want.columns.indexOf(k.trim().split(/\s+/)[0].replace(/^\w+\./, '')));
  const use = keys.includes(-1) ? want.columns.map((_, i) => i) : keys;
  return want.rows.every((r, n) => use.every(i => same(r[i], got.rows[n][picked[i]])));
}

export function judge({ task, answer, want, got, wantShop, gotShop }) {
  const goal = want.at(-1), mine = got.at(-1), rows = n => `${n} ${n === 1 ? 'row' : 'rows'}`;
  if (!mine) return { right: false, say: 'Your SQL ran, but it didn\'t show anything. Add a SELECT at the end.' };
  const picked = mine.more ? null : match(goal, mine);
  if (!picked) {
    if (mine.more || mine.rows.length !== goal.rows.length) return { right: false, say: `Not yet. You have ${mine.more ? `more than ${MOST} rows` : rows(mine.rows.length)}, and the answer has ${goal.rows.length}.` };
    if (mine.columns.length < goal.columns.length) return { right: false, say: `Not yet. The answer needs ${goal.columns.length === 1 ? 'one column' : `${goal.columns.length} columns`}: ${goal.columns.join(', ')}.` };
    return { right: false, say: 'Not yet. You have the right number of rows, but some values are different.' };
  }
  if (gotShop !== wantShop) return { right: false, say: 'Not yet. The result looks right, but the shop\'s data isn\'t what it should be. Check which rows you changed.' };
  if (!inOrder(goal, mine, picked, answer)) return /\bput\b.*\bfirst\b/i.test(task)
    ? { right: false, say: 'Nearly. The rows are right, but their order isn\'t.' }
    : { right: true, say: 'That\'s right. The sample answer also puts the rows in a different order.' };
  return { right: true, say: mine.columns.length > goal.columns.length ? 'That\'s right. You also have an extra column, which is fine.' : 'That\'s right.' };
}

// SQLite's own message, with a hint for the mistakes beginners make most.
export function explain(message) {
  let m;
  if ((m = message.match(/no such column: (.+)/))) return `There's no column called ${m[1]}. Check the spelling. Text needs 'single quotes'.`;
  if ((m = message.match(/no such table: (.+)/))) return `There's no table called ${m[1]}. The shop has customers, products and orders.`;
  if ((m = message.match(/near "(.*)": syntax error/s))) return `SQL got stuck at "${m[1]}". The mistake is there or just before it. Look for a missing or extra comma, quote or bracket.`;
  if (/incomplete input/.test(message)) return 'The query stops too early. Check for a missing bracket or an unfinished line.';
  if ((m = message.match(/ambiguous column name: (.+)/))) return `Two tables have a column called ${m[1]}. Say which one you mean, such as o.id or p.id.`;
  return `The database said: ${message}`;
}

export function attempt(SQL, { shop, before, sql, task, answer }) {
  const open = () => { const db = new SQL.Database(); db.exec(shop); before.forEach(b => db.exec(b)); return db; };
  const db = open();
  try {
    let tables;
    try { tables = runAll(db, sql); } catch (e) { return { problem: explain(e.message) }; }
    if (!answer) return { tables };
    const model = open();
    try { return { tables, verdict: judge({ task, answer, want: runAll(model, answer), got: tables, wantShop: dump(model), gotShop: dump(db) }) }; } finally { model.close(); }
  } finally { db.close(); }
}
