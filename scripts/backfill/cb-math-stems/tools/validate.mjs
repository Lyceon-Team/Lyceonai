// usage: node validate.mjs <ndjson files...>  — KaTeX + contamination + shape gate
// (set KATEX=/path/to/node_modules/katex when running outside the repo root)
import fs from 'node:fs';

const katex = (await import(process.env.KATEX ?? 'katex')).default;
const BAD = /Rationale|Correct Answer|Question Difficulty|\bID:|Question ID/;
function spans(s) {            // split on unescaped $; returns {ok, spans}
  const out = []; let cur = null, i = 0;
  for (; i < s.length; i++) {
    const c = s[i];
    if (c === '\\' ) { if (cur !== null) cur += c + (s[i+1] ?? ''); i++; continue; }
    if (c === '$') { if (cur === null) cur = ''; else { out.push(cur); cur = null; } continue; }
    if (cur !== null) cur += c;
  }
  return { ok: cur === null, spans: out };
}
let fails = [], n = 0, ids = [];
for (const f of process.argv.slice(2)) {
  for (const [ln, line] of fs.readFileSync(f, 'utf8').split('\n').entries()) {
    if (!line.trim()) continue; n++;
    let r; try { r = JSON.parse(line); } catch (e) { fails.push([f, ln, 'json', String(e)]); continue; }
    ids.push(r.id);
    if (!/^[0-9a-f]{8}$/.test(r.id)) fails.push([f, r.id, 'id']);
    if (!['MCQ', 'SPR'].includes(r.item_type)) fails.push([f, r.id, 'item_type']);
    if (r.item_type === 'SPR' && r.options !== null) fails.push([f, r.id, 'spr-options']);
    if (r.item_type === 'MCQ' && (!r.options || ['A','B','C','D'].some(k => typeof r.options[k] !== 'string' || !r.options[k].trim()) || Object.keys(r.options).length !== 4)) fails.push([f, r.id, 'mcq-options']);
    const fields = [['stem', r.stem], ...Object.entries(r.options || {})];
    for (const [k, v] of fields) {
      if (typeof v !== 'string' || !v.trim()) { fails.push([f, r.id, k, 'empty']); continue; }
      if (BAD.test(v)) fails.push([f, r.id, k, 'contamination']);
      if (/\$\$|\\\(|\\\)/.test(v)) fails.push([f, r.id, k, 'delim']);
      const sp = spans(v);
      if (!sp.ok) { fails.push([f, r.id, k, 'unbalanced $']); continue; }
      for (const s of sp.spans) { try { katex.renderToString(s, { throwOnError: true }); } catch (e) { fails.push([f, r.id, k, 'katex', s.slice(0, 80), String(e.message).slice(0, 100)]); } }
    }
  }
}
console.log(JSON.stringify({ lines: n, unique: new Set(ids).size, fails: fails.length }));
for (const x of fails) console.log(JSON.stringify(x));
