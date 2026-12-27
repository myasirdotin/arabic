// Builds js/explain/<lesson>.json from tools/explain/*.txt. Run: node tools/make-explain.mjs
// Text format:  @lesson   # part of the heading | YouTube search words   E: English   U: Urdu   A: Arabic
// [ ] marks Arabic inside English or Urdu, || starts a new paragraph. It stops if a heading has no explanation.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('..', import.meta.url), dir = new URL('tools/explain/', root), out = new URL('js/explain/', root);
const SKIP = /^(in this lesson|practice|test your learning|key points|watch and learn|more practice)/i;
// Headings of small tip boxes: the section around them already has its explanation.
const TIPS = /^(just remember the four|meaning first, then|learn each noun with|the dual is not optional|tanwīn on a name is only|the agreement is still|a third set you will|verb patterns built|a quick test)/i;
const norm = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const bare = s => s.toLowerCase().replace(/[\u064B-\u0652\u0670]/g, '');
// Searches seen to find several Shorts: only these use YouTube's Shorts-only filter, so no button opens an empty page.
const SHORTS = new Set(readFileSync(new URL('shorts-ok.list', dir), 'utf8').split(/\r?\n/).filter(Boolean));
// Recorded English explanations (audio/x). One is used only while its text is still the text that was recorded.
const CLIPS = JSON.parse(readFileSync(new URL('tools/voice/explain-clips.json', root), 'utf8'));
const all = {}, bad = [];
for (const f of readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
  let n = 0, cur;
  for (const line of readFileSync(new URL(f, dir), 'utf8').split(/\r?\n/)) {
    if (line[0] === '@') all[n = +line.slice(1)] = [];
    else if (line[0] === '#') { const i = line.lastIndexOf('|'); all[n].push(cur = { k: line.slice(1, i).trim(), q: line.slice(i + 1).trim(), used: 0 }); }
    else if (/^[EUA]: /.test(line)) cur[{ E: 'en', U: 'ur', A: 'ar' }[line[0]]] = line.slice(3).trim();
  }
}
mkdirSync(out, { recursive: true });
for (const f of readdirSync(root).filter(f => /^(0[1-9]|1\d)_.*\.html$/.test(f))) {
  const n = parseInt(f, 10), html = readFileSync(new URL(f, root), 'utf8'), res = {};
  for (const m of html.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/g)) {
    const t = norm(m[2]);
    if (m[1] === '2' && SKIP.test(t)) continue;
    const hit = all[n].filter(x => bare(t).includes(bare(x.k))).sort((a, b) => b.k.length - a.k.length)[0];
    if (!hit && TIPS.test(t)) continue;
    if (!hit) { bad.push(`${n}: no explanation for "${t}"`); continue; }
    hit.used++;
    for (const l of ['en', 'ur', 'ar', 'q']) if (!hit[l]) bad.push(`${n}: "${hit.k}" has no ${l}`);
    res[t] = { q: hit.q, s: SHORTS.has(hit.q) ? 1 : 0, en: hit.en, ur: hit.ur, ar: hit.ar };
    const c = (CLIPS[n] || {})[t];
    if (c && c[1] === hit.en) res[t].v = c[0]; else console.log(`${n}: "${t}" has no recording of its English text`);
  }
  all[n].forEach(x => { if (!x.used) bad.push(`${n}: "${x.k}" matches no heading`); if (x.used > 1) console.log(`${n}: "${x.k}" used ${x.used} times`); });
  writeFileSync(new URL(n + '.json', out), JSON.stringify(res));
  console.log(n, Object.keys(res).length, 'headings');
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
