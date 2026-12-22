import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import start from 'sql.js';
import { attempt } from '../src/lib/check.js';
import { expand, openShop, run } from '../src/lib/run-sql.js';
const SQL = await start(), shop = readFileSync('src/lib/shop.sql', 'utf8'), dir = 'src/content/sql';
const lessons = readdirSync(dir).filter(f => f.endsWith('.md')).map(f => {
  const m = expand(readFileSync(`${dir}/${f}`, 'utf8'), f).match(/id="steps">(.*)<\/script>/);
  return { f, steps: m ? JSON.parse(m[1]) : [] };
});
const go = (file, n, sql) => { const { steps } = lessons.find(l => l.f.startsWith(file)), t = steps.filter(s => s.task)[n], at = steps.indexOf(t); return attempt(SQL, { shop, before: steps.slice(0, at).map(s => s.sql), sql, task: t.task, answer: t.sql }); };
const right = (...a) => { const r = go(...a); assert.equal(r.verdict?.right, true, JSON.stringify(r)); return r.verdict.say; };
const wrong = (...a) => { const r = go(...a); assert.equal(r.verdict?.right, false, JSON.stringify(r)); return r.verdict.say; };

test('every query gives the same result in the browser as on the page', () => {
  let count = 0;
  for (const { f, steps } of lessons) {
    const db = openShop();
    steps.forEach((s, i) => {
      const mine = attempt(SQL, { shop, before: steps.slice(0, i).map(x => x.sql), sql: s.sql });
      assert.equal(mine.problem, undefined, `${f} ${s.sql}`);
      assert.deepEqual(mine.tables.map(({ columns, rows }) => ({ columns, rows })), run(db, s.sql), `${f}\n${s.sql}`); count++;
    });
  }
  console.log(`${count} queries`); assert.ok(count > 50);
});
test('every sample answer passes its own check', () => {
  let count = 0;
  for (const { f, steps } of lessons) steps.forEach((s, i) => { if (!s.task) return; count++; const r = attempt(SQL, { shop, before: steps.slice(0, i).map(x => x.sql), sql: s.sql, task: s.task, answer: s.sql }); assert.equal(r.verdict.say, 'That\'s right.', `${f} ${s.task}`); });
  console.log(`${count} tasks`); assert.ok(count > 10);
});
test('fair to other correct answers', () => {
  right('03', 0, 'select type, name from products'); right('03', 1, 'SELECT name, price, 20 + price FROM products;');
  assert.match(right('03', 0, 'SELECT * FROM products'), /extra column/);
  right('04', 0, "SELECT id, status, order_date FROM orders WHERE status IN ('pending','cancelled') ORDER BY id DESC");
  right('07', 0, 'SELECT name FROM products WHERE id NOT IN (SELECT product_id FROM orders)');
  assert.match(right('08', 0, "SELECT name, joined FROM customers WHERE joined < '2026-02-20' ORDER BY joined DESC"), /different order/);
  right('10', 0, "UPDATE orders SET status='paid' WHERE id=9; SELECT * FROM orders WHERE id = 9;");
  right('13', 0, "SELECT 1.0 * SUM(quantity * price) FROM orders, products WHERE products.id = product_id AND status = 'paid'");
});
test('catches wrong answers', () => {
  assert.match(wrong('03', 0, 'SELECT name FROM products'), /2 columns: name, type/);
  assert.match(wrong('04', 0, 'SELECT id, status, order_date FROM orders'), /10 rows.*has 2/);
  assert.match(wrong('06', 0, 'SELECT type, COUNT(*), MAX(price) AS h FROM products GROUP BY type ORDER BY h'), /order/);
  assert.match(wrong('03', 1, 'SELECT name, price, price + 10 FROM products'), /values are different/);
  assert.match(wrong('10', 0, "UPDATE orders SET status='paid'; SELECT id, status FROM orders WHERE id=9"), /which rows you changed/);
  assert.match(wrong('10', 0, "UPDATE orders SET status='paid' WHERE id=9"), /Add a SELECT/);
  wrong('10', 0, 'SELECT id, status FROM orders WHERE id = 9');
});
test('mistakes get a helpful message and never touch the next run', () => {
  assert.match(go('03', 0, 'SELECT nme FROM products').problem, /no column called nme/);
  assert.match(go('03', 0, 'SELECT name FROM product').problem, /no table called product/);
  assert.match(go('03', 0, 'SELECT name, FROM products').problem, /stuck at "FROM"/);
  assert.match(go('07', 0, 'SELECT id FROM products JOIN orders').problem, /Two tables/);
  go('03', 0, 'DROP TABLE orders; DELETE FROM products; SELECT 1'); right('03', 0, 'SELECT name, type FROM products');
  assert.equal(go('03', 0, 'WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM n) SELECT x FROM n').tables[0].rows.length, 200);
  assert.ok(!expand('```try\nQ\n---\nSELECT \'</script>\' AS a;\n```\n', 'x').match(/id="steps">.*?<\/script>.+<\/script>/s));
});
