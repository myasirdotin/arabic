// Turns the website's stories into clean data files for the app: content/index.json and content/stories/<n>.json.
// Run: node tools/export-content.mjs   (from the repository root). The website stays as it is.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

// Word meanings and notes (G, W) as js/gloss.js builds them, without a browser.
const gloss = read('js/gloss.js').split('\n');
const start = gloss.findIndex((l) => l.includes('var G = {'));
const end = gloss.findIndex((l) => l.includes('Object.keys(S).forEach(function (w) { var e = S[w];'));
const { G, W } = new Function(gloss.slice(start, end + 1).join('\n') + '\nreturn { G: G, W: W };')();
const win = {};
new Function('window', read('js/story-words.js'))(win);
const SW = win.ArabicStoryWords;
new Function('window', read('js/word-audio.js'))(win);
const WA = win.ArabicWordAudio || {};

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const text = (s) => decode(s.replace(/<[^>]+>/g, '')).trim();
const PUNCT = /[؟،.!:«»“”"]/g;

function story(n) {
  const h = read(`story-${n}.html`);
  const one = (re) => { const m = re.exec(h); return m ? m[1] : ''; };
  const sw = SW[String(n)] || {};
  const word = (raw) => {
    const key = raw.replace(PUNCT, '');
    const g = G[key] || [];
    const d = sw[key] || [];
    const wa = WA[key];
    return {
      w: raw, key,
      en: d[4] || g[0] || null,
      base: g[1] || null, baseEn: g[2] || null,
      note: d[5] || W[key] || null,
      ur: d[0] || null, root: d[1] || null, tr: d[2] || null, form: d[3] || null,
      audio: wa ? `audio/w/${String(wa).padStart(3, '0')}.mp3` : null,
    };
  };
  const box = h.slice(h.indexOf('<div class="story"'), h.indexOf('<h3>Words from the story'));
  const lines = []; const scenes = [];
  const parts = box.split(/(?=<figure class="s-pic">)|(?=<p class="s-line")/);
  for (const p of parts) {
    if (p.startsWith('<figure')) {
      const pins = [...p.matchAll(/<span class="pin" style="left:([\d.]+)%;top:([\d.]+)%"><span class="ar"[^>]*>(.*?)<\/span><span class="en">(.*?)<\/span>/g)]
        .map((m) => ({ x: +m[1], y: +m[2], ar: text(m[3]), en: text(m[4]) }));
      const img = /<img src="([^"]+)" alt="([^"]*)" width="(\d+)" height="(\d+)"/.exec(p);
      scenes.push({ image: img[1], alt: decode(img[2]), width: +img[3], height: +img[4], pins, fromLine: lines.length });
    } else if (p.startsWith('<p class="s-line"')) {
      const m = /<p class="s-line" data-t="([\d.]+)"><span class="ar"[^>]*>(.*?)<\/span><span class="en">(.*?)<\/span>(?:<span class="ur"[^>]*>(.*?)<\/span>)?<\/p>/.exec(p);
      if (!m) throw new Error(`story ${n}: cannot read line ${p.slice(0, 80)}`);
      const ar = text(m[2]);
      lines.push({ t: +m[1], ar, en: text(m[3]), ur: m[4] ? text(m[4]) : null, words: ar.split(/\s+/).filter(Boolean).map(word) });
    }
  }
  const vocab = [...h.matchAll(/<div class="vocab"><span class="ar"[^>]*>(.*?)<\/span><span class="en">(.*?)<\/span><\/div>/g)].map((m) => ({ ar: text(m[1]), en: text(m[2]) }));
  const questions = [...h.matchAll(/<div class="q" data-clip="([^"]+)" data-from="([\d.]+)" data-to="([\d.]+)" data-answer="(\d)">([\s\S]*?)<\/div>/g)].map((m) => {
    const body = m[5];
    const q = text(/<p class="q-text">([\s\S]*?)<\/p>/.exec(body)[1]);
    const options = [...body.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((o) => text(o[1]));
    const explain = text((/<p class="q-explain">([\s\S]*?)<\/p>/.exec(body) || [, ''])[1]);
    return { ar: q, words: q.split(/\s+/).filter(Boolean).map(word), clip: m[1].split('?')[0], from: +m[2], to: +m[3], options, answer: +m[4] - 1, explain };
  });
  const audio = one(/<div class="story" data-src="([^"?]+)/);
  // Urdu voice: a second recording with one start time per sentence.
  const audioUr = (h.match(/data-ur-src="([^"?]+)/) || [])[1] || null;
  const urTimes = ((h.match(/data-ur-t="([^"]+)/) || [])[1] || '').split(',').filter(Boolean).map(Number);
  return {
    id: n,
    title: text(one(/<h1 class="story-h">([\s\S]*?)<\/h1>/)),
    titleAr: text(one(/<p class="ar-title">([\s\S]*?)<\/p>/)),
    intro: text(one(/<\/p>\s*<p>([\s\S]*?)<\/p>\s*<div class="story"/)),
    audio, audioUr, urTimes, lines, scenes, vocab, questions,
    sayIt: text(one(/<div class="tip"><h3>Say it<\/h3><p>([\s\S]*?)<\/p>/)),
  };
}

const list = read('stories.html');
const cards = [...list.matchAll(/<a class="story-card big" href="story-(\d+)\.html"[\s\S]*?<span class="teaser">([\s\S]*?)<\/span><small><span class="chip [a-z]+">(\w+)<\/span>/g)];
const outDir = path.join(ROOT, 'content', 'stories');
fs.mkdirSync(outDir, { recursive: true });
const index = { version: 1, generated: new Date().toISOString().slice(0, 10), base: 'https://raw.githubusercontent.com/myasirdotin/arabic/master/', stories: [] };
for (const [, num, teaser, level] of cards) {
  const s = story(+num);
  fs.writeFileSync(path.join(outDir, `${num}.json`), JSON.stringify(s, null, 1) + '\n');
  const missing = s.lines.flatMap((l) => l.words).filter((w) => !w.en).map((w) => w.key);
  index.stories.push({
    id: s.id, title: s.title, titleAr: s.titleAr, teaser: text(teaser), level,
    lines: s.lines.length, questions: s.questions.length, seconds: Math.round(s.lines.at(-1).t + 4),
    cover: s.scenes[0]?.image || null, free: s.id <= 2,
    files: [`content/stories/${num}.json`, s.audio, ...(s.audioUr ? [s.audioUr] : []), ...new Set(s.questions.map((q) => q.clip)), ...s.scenes.map((x) => x.image)],
  });
  console.log(`story ${num}: ${s.lines.length} lines, ${s.scenes.length} pictures, ${s.questions.length} questions, ${s.vocab.length} words, words without meaning: ${missing.length ? missing.join(' ') : 'none'}`);
}
fs.writeFileSync(path.join(ROOT, 'content', 'index.json'), JSON.stringify(index, null, 1) + '\n');

// Root families: every story word that shares a root, e.g. ك ت ب → كِتَابٌ، كَتَبَ، مَكْتَبٌ. Words are listed once,
// in their dictionary form where one is known, with the stories they come from. Only roots with two or more words are kept.
const fam = {};
for (const sid of Object.keys(SW).map(Number).sort((a, b) => a - b)) {
  for (const [key, d] of Object.entries(SW[String(sid)])) {
    if (!d[1]) continue;
    const g = G[key] || [];
    const ar = g[1] || key, en = g[1] ? g[2] : d[4] || g[0];
    if (!en) continue;
    // the story data writes a hamzah root letter as ء or أ; they are one root
    const list = (fam[d[1].replace(/[أإآ]/g, 'ء')] ||= []);
    const hit = list.find((x) => x.ar === ar);
    if (hit) { if (!hit.stories.includes(sid)) hit.stories.push(sid); } else list.push({ ar, en, stories: [sid] });
  }
}
const roots = Object.fromEntries(Object.entries(fam).filter(([, l]) => l.length > 1).sort(([a], [b]) => a.localeCompare(b, 'ar')));
fs.writeFileSync(path.join(ROOT, 'content', 'roots.json'), JSON.stringify(roots) + '\n');
console.log(`roots: ${Object.keys(roots).length} families with two or more words`);

// Keep the app's built-in offline copy in sync with the exported stories and root families.
const appContentDir = path.join(ROOT, 'app', 'content');
if (fs.existsSync(appContentDir)) {
  fs.copyFileSync(path.join(ROOT, 'content', 'index.json'), path.join(appContentDir, 'index.json'));
  fs.copyFileSync(path.join(ROOT, 'content', 'roots.json'), path.join(appContentDir, 'roots.json'));
  for (const n of [1, 2]) {
    const src = path.join(outDir, `${n}.json`);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(appContentDir, `story-${n}.json`));
  }
  console.log('synced app/content/ (index.json, roots.json, story-1.json, story-2.json)');
}
