// Runs the SQL in the lessons while the site is being built, so every result on the page is real.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { esc, table } from './table.js';
export { table };
const seed = () => readFileSync('src/lib/shop.sql', 'utf8');

export function openShop() { const db = new DatabaseSync(':memory:'); db.exec(seed()); return db; }

// Returns one table for each SELECT. A mistake in the SQL stops the build.
export function run(db, sql) {
  const tables = [];
  for (const part of sql.replace(/--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) {
    const q = db.prepare(part), columns = q.columns().map(c => c.name);
    if (columns.length) tables.push({ columns, rows: q.all().map(r => columns.map(c => r[c])) }); else q.run();
  }
  return tables;
}
// Turns the special blocks in a lesson (see README) into code, results, quizzes and answers.
export function expand(body, name) {
  const db = openShop(), code = s => '```sql\n' + s.trim() + '\n```', inline = s => esc(s.trim()).replace(/`([^`]+)`/g, '<code>$1</code>');
  const steps = [], step = (sql, task) => steps.push({ sql: sql.trim(), task }) - 1; // the page uses these to run a visitor's own SQL
  const page = body.replace(/^```(sql run|sql show|sql|quiz|try)\n([\s\S]*?)^```$/gm, (_, kind, text) => {
    try {
      if (kind === 'sql show') return code(text);
      if (kind === 'sql') { run(db, text); step(text); return code(text); }
      if (kind === 'sql run') return `<div class="live" data-n="${step(text)}">\n\n${code(text)}\n\n${run(db, text).map(t => table(t)).join('')}\n\n</div>`;
      if (kind === 'try') {
        const [question, sql] = text.split(/^---$/m), results = run(db, sql), needs = results.at(-1).columns, told = needs.every(c => question.includes(`\`${c}\``));
        return `<div class="try" data-n="${step(sql, question.trim())}"><p class="label">Your turn</p><p>${inline(question)}</p>${told ? '' : `<p class="needs">Columns to show: ${needs.map(c => `<code>${esc(c)}</code>`).join(', ')}</p>`}<details><summary>Show the answer</summary>\n\n${code(sql)}\n\n${results.map(t => table(t)).join('')}\n\n</details></div>`;
      }
      const lines = text.trim().split('\n'), options = lines.filter(l => /^[-*] /.test(l)), why = lines.find(l => l.startsWith('= '));
      if (options.filter(l => l[0] === '*').length !== 1 || !why) throw new Error('A quiz needs one line starting with * and one starting with =');
      return `<div class="quiz"><p class="label">Quick check</p><p>${inline(lines[0])}</p><div>${options.map(l => `<button type="button"${l[0] === '*' ? ' data-right' : ''}>${inline(l.slice(2))}</button>`).join('')}</div><p class="why" role="status" data-why="${inline(why.slice(2)).replace(/"/g, '&quot;')}"></p></div>`;
    } catch (e) { throw new Error(`${name}: ${e.message}\n${text}`); }
  });
  return page + (steps.length ? `\n\n<script type="application/json" id="steps">${JSON.stringify(steps).replace(/</g, '\\u003c')}</script>\n` : '');
}
