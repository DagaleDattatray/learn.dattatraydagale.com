// Finished lessons are remembered only in the visitor's own browser.
const key = 'sql-done';
export function done() { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } }
export function setDone(id, yes) { try { localStorage.setItem(key, JSON.stringify([...done().filter(d => d !== id), ...(yes ? [id] : [])])); } catch {} }
