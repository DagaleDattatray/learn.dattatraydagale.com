// Runs the SQL in the lessons while the site is being built, so every result on the page is real.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
const seed = () => readFileSync('src/lib/shop.sql', 'utf8');
const esc = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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
export function table({ columns, rows }, caption = 'Result') {
  const cell = v => v === null ? '<td class="null">NULL</td>' : `<td${typeof v === 'number' ? ' class="num"' : ''}>${esc(v)}</td>`;
  return `<div class="result" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption>${esc(caption)}</caption><thead><tr>${columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(cell).join('')}</tr>`).join('') || `<tr><td colspan="${columns.length}">No rows</td></tr>`}</tbody></table></div>`;
}

// Turns the special blocks in a lesson (see README) into code, results, quizzes and answers.
export function expand(body, name) {
  const db = openShop(), code = s => '```sql\n' + s.trim() + '\n```', inline = s => esc(s.trim()).replace(/`([^`]+)`/g, '<code>$1</code>');
  return body.replace(/^```(sql run|sql show|sql|quiz|try)\n([\s\S]*?)^```$/gm, (_, kind, text) => {
    try {
      if (kind === 'sql show') return code(text);
      if (kind === 'sql') { run(db, text); return code(text); }
      if (kind === 'sql run') return code(text) + '\n\n' + run(db, text).map(t => table(t)).join('');
      if (kind === 'try') {
        const [question, sql] = text.split(/^---$/m);
        return `<div class="try"><p class="label">Your turn</p><p>${inline(question)}</p><details><summary>Show the answer</summary>\n\n${code(sql)}\n\n${run(db, sql).map(t => table(t)).join('')}\n\n</details></div>`;
      }
      const lines = text.trim().split('\n'), options = lines.filter(l => /^[-*] /.test(l)), why = lines.find(l => l.startsWith('= '));
      if (options.filter(l => l[0] === '*').length !== 1 || !why) throw new Error('A quiz needs one line starting with * and one starting with =');
      return `<div class="quiz"><p class="label">Quick check</p><p>${inline(lines[0])}</p><div>${options.map(l => `<button type="button"${l[0] === '*' ? ' data-right' : ''}>${inline(l.slice(2))}</button>`).join('')}</div><p class="why" role="status" data-why="${inline(why.slice(2)).replace(/"/g, '&quot;')}"></p></div>`;
    } catch (e) { throw new Error(`${name}: ${e.message}\n${text}`); }
  });
}
