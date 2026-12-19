import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expand } from './lib/run-sql.js';

// Lessons are read in file-name order: 01-what-is-sql.md becomes lesson 1 at /sql/what-is-sql/.
const sql = defineCollection({
  loader: {
    name: 'sql-lessons',
    async load({ store, parseData, renderMarkdown, watcher }) {
      const dir = 'src/content/sql';
      const load = async () => {
        const lessons = [];
        for (const file of (await readdir(dir)).filter(f => /^\d\d-.*\.md$/.test(f)).sort()) {
          const [, head, body] = (await readFile(`${dir}/${file}`, 'utf8')).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
          const id = file.slice(3, -3), raw = Object.fromEntries(head.split('\n').map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
          lessons.push({ id, body, data: await parseData({ id, data: { ...raw, number: Number(file.slice(0, 2)) } }), rendered: await renderMarkdown(expand(body, file)) });
        }
        store.clear(); lessons.forEach(l => store.set(l));
      };
      await load();
      watcher?.add([resolve(dir), resolve('src/lib/shop.sql')]);
      watcher?.on('change', f => { if (/content\/sql\/|shop\.sql$/.test(f)) load().catch(e => console.error(e.message)); });
    },
  },
  schema: z.object({ number: z.number().int(), title: z.string(), description: z.string(), learn: z.string() }),
});
export const collections = { sql };
