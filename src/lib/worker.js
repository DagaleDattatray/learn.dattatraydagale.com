// Runs SQL away from the page, so a query that never ends can be stopped.
import start from 'sql.js/dist/sql-wasm-browser.js';
import file from 'sql.js/dist/sql-wasm-browser.wasm?url';
import shop from './shop.sql?raw';
import { attempt } from './check.js';
const ready = start({ locateFile: () => file });
ready.then(() => postMessage({ ready: true }), () => postMessage({ broken: true }));
onmessage = async ({ data }) => { const SQL = await ready; try { postMessage({ id: data.id, ...attempt(SQL, { shop, ...data }) }); } catch (e) { postMessage({ id: data.id, problem: e.message }); } };
