// Exports the 20 grammar lessons and all practice tools (Listen, Speak, Level Test, Verb/Noun Quiz)
// into clean JSON files for the Expo app: content/lessons.json, content/practice.json, and app/content/.
// Run: node tools/export-course.mjs   (from the repository root).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));

const stripTags = (s) => decode(s.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').trim();

// Which kind of text an inline tag holds; null = same as the text around it.
function inlineKind(tag, attrs) {
  const cls = getClass(attrs).split(/\s+/);
  if (cls.includes('ar') || /\bdir="rtl"/.test(attrs)) return 'ar';
  if (cls.includes('tr')) return 'tr';
  if (cls.includes('hl')) return 'hl';
  if (tag === 'strong' || tag === 'b') return 'b';
  if (tag === 'em' || tag === 'i') return 'em';
  return null;
}

// Extract inline spans so Arabic renders in Amiri font inline inside English text.
// Spaces are kept exactly as the web page shows them: a run of spaces is one space, <br> is a new line,
// and pieces with no space between them (a coloured ending inside one Arabic word) stay joined.
// Returns compact string when no special inline tags exist, or array of { t, v } segments.
function parseInline(html) {
  const segs = [];
  const stack = [];
  const add = (raw) => {
    let v = decode(raw);
    const last = segs[segs.length - 1];
    if (!last || /\s$/.test(last.v)) v = v.replace(/^ +/, '');
    if (!v) return;
    // Inside Arabic everything stays Arabic, so one word is never split between two fonts.
    const kinds = stack.map((x) => x.kind).filter(Boolean);
    const t = kinds.includes('ar') ? 'ar' : kinds[kinds.length - 1] || 'text';
    if (last && last.t === t) last.v += v;
    else segs.push({ t, v });
  };
  const newLine = () => {
    const last = segs[segs.length - 1];
    if (!last) return;
    last.v = last.v.replace(/ +$/, '');
    if (!last.v) segs.pop();
    if (segs.length && !segs[segs.length - 1].v.endsWith('\n')) segs[segs.length - 1].v += '\n';
  };
  for (const part of html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').split(/(<[^>]+>)/)) {
    const m = /^<(\/?)([a-zA-Z0-9]+)([^>]*)>$/.exec(part);
    if (!m) { if (part) add(part); continue; }
    const tag = m[2].toLowerCase();
    if (tag === 'br') { newLine(); continue; }
    if (m[1]) {
      const at = stack.map((x) => x.tag).lastIndexOf(tag);
      if (at >= 0) stack.length = at;
    } else {
      if (tag === 'small') newLine(); // the page shows <small> on its own line
      stack.push({ tag, kind: inlineKind(tag, m[3]) });
    }
  }
  while (segs.length) {
    const last = segs[segs.length - 1];
    last.v = last.v.replace(/\s+$/, '');
    if (last.v) break;
    segs.pop();
  }
  if (!segs.length) return '';
  return segs.length === 1 && segs[0].t === 'text' ? segs[0].v : segs;
}

// The text of a card's part (ar, tr, en, why). The pages write a part as <p class="ar"> or <span class="ar">.
function partText(html, cls) {
  return splitTopLevelBlocks(html)
    .filter((b) => (b.tag === 'p' || b.tag === 'span') && hasClass(b.attrs, cls))
    .map((b) => {
      const text = parseInline(b.inner);
      return typeof text === 'string' ? text : text.map((x) => x.v).join('');
    })
    .join('\n');
}
const parseExample = (html) => ({ ar: partText(html, 'ar'), tr: partText(html, 'tr'), en: partText(html, 'en'), why: partText(html, 'why') });

// Parse balanced HTML elements at the top level of a container snippet.
function splitTopLevelBlocks(html) {
  const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link']);
  const blocks = [];
  let i = 0;
  while (i < html.length) {
    const open = html.indexOf('<', i);
    if (open < 0) break;
    if (html.startsWith('<!--', open)) {
      const close = html.indexOf('-->', open + 4);
      i = close < 0 ? html.length : close + 3;
      continue;
    }
    const m = /^<([a-zA-Z0-9]+)([^>]*)>/.exec(html.slice(open));
    if (!m) { i = open + 1; continue; }
    const tag = m[1].toLowerCase();
    const attrs = m[2] || '';
    const afterOpen = open + m[0].length;
    if (VOID.has(tag) || /\/\s*$/.test(attrs)) {
      i = afterOpen;
      continue;
    }
    let depth = 1;
    let cur = afterOpen;
    const tagRe = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
    tagRe.lastIndex = afterOpen;
    let tm;
    let end = html.length;
    let innerEnd = html.length;
    while ((tm = tagRe.exec(html)) !== null) {
      if (tm[1] === '/') {
        depth--;
        if (depth === 0) {
          innerEnd = tm.index;
          end = tagRe.lastIndex;
          break;
        }
      } else if (!/\/\s*$/.test(tm[0])) {
        depth++;
      }
      cur = tagRe.lastIndex;
    }
    blocks.push({ tag, attrs, inner: html.slice(afterOpen, innerEnd), raw: html.slice(open, end) });
    i = end;
  }
  return blocks;
}

const getClass = (attrs) => (/\bclass="([^"]*)"/.exec(attrs) || [])[1] || '';
const hasClass = (attrs, cls) => getClass(attrs).split(/\s+/).includes(cls);

function parseQuizQuestions(html) {
  return splitTopLevelBlocks(html)
    .filter((b) => b.tag === 'div' && hasClass(b.attrs, 'q'))
    .map((b) => {
      const ans = Number((/data-answer="(\d+)"/.exec(b.attrs) || [])[1] || 1) - 1;
      const clip = (/data-clip="([^"]+)"/.exec(b.attrs) || [])[1] || null;
      const from = (/data-from="([\d.]+)"/.exec(b.attrs) || [])[1];
      const to = (/data-to="([\d.]+)"/.exec(b.attrs) || [])[1];
      const kids = splitTopLevelBlocks(b.inner);
      const qEl = kids.find((k) => hasClass(k.attrs, 'q-text'));
      const optEl = kids.find((k) => hasClass(k.attrs, 'q-options'));
      const exEl = kids.find((k) => hasClass(k.attrs, 'q-explain'));
      const options = optEl ? [...optEl.inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => parseInline(x[1])) : [];
      const item = {
        q: qEl ? parseInline(qEl.inner) : '',
        options,
        answer: Math.max(0, ans),
        explain: exEl ? parseInline(exEl.inner) : '',
      };
      if (clip) {
        item.clip = clip.split('?')[0];
        if (from != null) item.from = +from;
        if (to != null) item.to = +to;
      }
      return item;
    });
}

function parseLessonBlocks(html) {
  const out = [];
  for (const b of splitTopLevelBlocks(html)) {
    const cls = getClass(b.attrs);
    if (b.tag === 'header' || b.tag === 'script') continue;
    if (b.tag === 'h2') { out.push({ type: 'h2', text: stripTags(b.inner) }); continue; }
    if (b.tag === 'h3') { out.push({ type: 'h3', text: stripTags(b.inner) }); continue; }
    if (b.tag === 'p') {
      const text = parseInline(b.inner);
      if (text && (!Array.isArray(text) || text.length)) out.push({ type: 'p', text });
      continue;
    }
    if (b.tag === 'ul' || b.tag === 'ol') {
      const items = [...b.inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map((x) => parseInline(x[1]));
      if (items.length) out.push({ type: 'list', ordered: b.tag === 'ol', items });
      continue;
    }
    if (b.tag === 'table') {
      const thead = (/<thead[^>]*>([\s\S]*?)<\/thead>/i.exec(b.inner) || [])[1] || '';
      const tbody = (/<tbody[^>]*>([\s\S]*?)<\/tbody>/i.exec(b.inner) || [])[1] || b.inner;
      const headRow = [...thead.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((x) => stripTags(x[1]));
      const rows = [...tbody.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)]
        .map((tr) => [...tr[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => {
          const isAr = /\bclass="[^"]*\bar\b/.test(c[0]);
          const content = parseInline(c[1]);
          return isAr && typeof content === 'string' ? [{ t: 'ar', v: content }] : content;
        }))
        .filter((r) => r.length);
      if (headRow.length || rows.length) out.push({ type: 'table', head: headRow, rows });
      continue;
    }
    if (hasClass(b.attrs, 'vocab-grid')) {
      const items = splitTopLevelBlocks(b.inner)
        .filter((c) => hasClass(c.attrs, 'vocab'))
        .map((c) => ({
          ar: stripTags((/<span class="ar"[^>]*>([\s\S]*?)<\/span>/i.exec(c.inner) || [])[1] || ''),
          tr: stripTags((/<span class="tr"[^>]*>([\s\S]*?)<\/span>/i.exec(c.inner) || [])[1] || ''),
          en: stripTags((/<span class="en"[^>]*>([\s\S]*?)<\/span>/i.exec(c.inner) || [])[1] || ''),
        }))
        .filter((x) => x.ar || x.en);
      if (items.length) out.push({ type: 'vocab', items });
      continue;
    }
    if (hasClass(b.attrs, 'ex-grid')) {
      const items = splitTopLevelBlocks(b.inner)
        .filter((c) => hasClass(c.attrs, 'ex'))
        .map((c) => parseExample(c.inner))
        .filter((x) => x.ar || x.en);
      if (items.length) out.push({ type: 'examples', items });
      continue;
    }
    if (hasClass(b.attrs, 'ex')) {
      const item = parseExample(b.inner);
      if (item.ar || item.en) out.push({ type: 'examples', items: [item] });
      continue;
    }
    if (b.tag === 'section' && hasClass(b.attrs, 'quiz')) {
      const questions = parseQuizQuestions(b.inner);
      if (questions.length) out.push({ type: 'quiz', questions });
      continue;
    }
    if (b.tag === 'details') {
      const sum = (/<summary[^>]*>([\s\S]*?)<\/summary>/i.exec(b.inner) || [])[1] || 'Show answer';
      const rest = b.inner.replace(/<summary[^>]*>[\s\S]*?<\/summary>/i, '');
      out.push({ type: 'reveal', title: stripTags(sum), body: parseLessonBlocks(rest) });
      continue;
    }
    if (/\b(goals|note|tip|warn|summary|resources)\b/.test(cls)) {
      const kind = ['goals', 'note', 'tip', 'warn', 'summary', 'resources'].find((k) => hasClass(b.attrs, k));
      out.push({ type: 'box', kind, blocks: parseLessonBlocks(b.inner) });
      continue;
    }
    // Generic wrapper div/section: recurse cleanly.
    if (b.tag === 'div' || b.tag === 'section') {
      out.push(...parseLessonBlocks(b.inner));
    }
  }
  return out;
}

// 1. Load LESSONS and PARTS directly from js/site.js so metadata stays single-source-of-truth.
const siteJs = read('js/site.js');
const lStart = siteJs.indexOf('var LESSONS = [');
const pEnd = siteJs.indexOf('var LEVEL =');
const { LESSONS, PARTS } = new Function(siteJs.slice(lStart, pEnd) + '\nreturn { LESSONS: LESSONS, PARTS: PARTS };')();

const lessons = LESSONS.map((meta) => {
  const h = read(meta.file);
  const mainMatch = /<main[^>]*>([\s\S]*)<\/main>/i.exec(h);
  const main = mainMatch ? mainMatch[1] : h;
  const lead = stripTags((/<p class="lead"[^>]*>([\s\S]*?)<\/p>/i.exec(main) || [])[1] || meta.desc);
  const blocks = parseLessonBlocks(main);
  const quizCount = blocks.reduce((acc, bl) => {
    if (bl.type === 'quiz') return acc + bl.questions.length;
    if (bl.type === 'box') return acc + bl.blocks.reduce((a, c) => a + (c.type === 'quiz' ? c.questions.length : 0), 0);
    return acc;
  }, 0);
  const partIndex = PARTS.findIndex((p) => meta.n >= p.from && meta.n <= p.to);
  return {
    n: meta.n,
    file: meta.file,
    title: meta.title,
    ar: meta.ar,
    level: meta.level,
    desc: meta.desc,
    lead,
    part: partIndex + 1,
    quizCount,
    blocks,
  };
});

// 2. Listen conversations (listen.html)
const listenHtml = (/<main[^>]*>([\s\S]*)<\/main>/i.exec(read('listen.html')) || [])[1] || '';
const listenClips = [];
const listenParts = listenHtml.split(/(?=<h2[^>]*>\d+\.)/).slice(1);
for (const part of listenParts) {
  const title = stripTags((/<h2[^>]*>([\s\S]*?)<\/h2>/i.exec(part) || [])[1] || '');
  const desc = stripTags((/<p>([\s\S]*?)<\/p>/i.exec(part) || [])[1] || '');
  const lines = [...part.matchAll(/<p class="line" data-src="([^"]+)">[\s\S]*?<span class="who">([\s\S]*?)<\/span>[\s\S]*?<span class="ar"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<span class="en">([\s\S]*?)<\/span>/gi)]
    .map((m) => ({ audio: m[1].split('?')[0], who: stripTags(m[2]), ar: stripTags(m[3]), en: stripTags(m[4]) }));
  const qMatch = /<section class="quiz">([\s\S]*?)<\/section>/i.exec(part);
  const questions = qMatch ? parseQuizQuestions(qMatch[1]) : [];
  const level = listenClips.length === 2 || listenClips.length === 5 ? 'Medium' : 'Easy';
  listenClips.push({ id: listenClips.length + 1, title: title.replace(/^\d+\.\s*/, ''), desc, level, lines, questions });
}

// 3. Speak prompts (js/speak.js)
const speakJs = read('js/speak.js');
const sStart = speakJs.indexOf('var SETS = {');
const sEnd = speakJs.indexOf('};', speakJs.indexOf('intermediate:', sStart));
const speakSets = new Function(speakJs.slice(sStart, sEnd + 2) + '\nreturn SETS;')();

// 4. Placement / Level test (assess.html)
const assessHtml = read('assess.html');
const sectionNames = {
  reading: 'Reading',
  vocabulary: 'Vocabulary',
  verbs: 'Verbs',
  structure: 'Sentences',
  translation: 'Translation',
  listening: 'Listening',
};
const levelSections = [];
for (const m of assessHtml.matchAll(/<section class="quiz" data-section="([^"]+)">([\s\S]*?)<\/section>/gi)) {
  const key = m[1];
  const questions = parseQuizQuestions(m[2]);
  // Check preceding audio lines inside the listening step if present
  levelSections.push({ key, name: sectionNames[key] || key, questions });
}
const assessDialogues = [...assessHtml.matchAll(/<p class="line" data-src="([^"]+)">[\s\S]*?<span class="who">([\s\S]*?)<\/span>[\s\S]*?<span class="ar"[^>]*>([\s\S]*?)<\/span>[\s\S]*?<span class="en">([\s\S]*?)<\/span>/gi)]
  .map((m) => ({ audio: m[1].split('?')[0], who: stripTags(m[2]), ar: stripTags(m[3]), en: stripTags(m[4]) }));

// 5. Verb & Noun conjugation quiz data (52-verb map from PR #8's tools/make-verbs.mjs)
const rawVerbData = JSON.parse(read('quiz/data/verb.json'));
const verbs = Array.isArray(rawVerbData.verbs)
  ? rawVerbData.verbs
  : Object.entries(rawVerbData).map(([arabic, v]) => ({
      arabic,
      root: v.root || '',
      meaning_en: v.meaning_en || '',
      meaning_ar: v.meaning_ar || '',
      meaning_ur: v.meaning_ur || '',
      type: v.type || 'sound',
      past: v.past || [],
      present: v.present || [],
      imperative: v.imperative || [],
      ...(v.rule ? { rule: v.rule } : {}),
    }));

const PRONOUN_LABELS = [
  'He (هُوَ)',
  'They 2 m. (هُمَا)',
  'They pl. m. (هُمْ)',
  'She (هِيَ)',
  'They 2 f. (هُمَا)',
  'They pl. f. (هُنَّ)',
  'You m. (أَنْتَ)',
  'You 2 (أَنْتُمَا)',
  'You pl. m. (أَنْتُمْ)',
  'You f. (أَنْتِ)',
  'You pl. f. (أَنْتُنَّ)',
  'I (أَنَا)',
  'We (نَحْنُ)',
];

const VERB_RULES = {
  sound: 'Sound verbs (like كَتَبَ) follow standard patterns without weak letters or hamzah changing the stem.',
  hollow_waw: 'Hollow verbs (like قَالَ) have a weak middle letter that shortens with vowelled endings (قُلْتُ) and in the command (قُلْ).',
  hamzated_first: 'Hamzah-initial verbs (like أَكَلَ) write “I” in the present with آ (آكُلُ); أَكَلَ، أَخَذَ and أَمَرَ drop the hamzah in the command (كُلْ، خُذْ، مُرْ).',
  hamzated_last: 'Hamzah-final verbs (like قَرَأَ) follow the regular pattern; only the seat of the hamzah shifts with the vowel around it.',
  assimilated: 'و-initial verbs (like وَصَلَ) are regular in the past, then drop the و in the present and command (يَصِلُ، صِلْ).',
};

const nounData = JSON.parse(read('quiz/data/noun.json'));

const lessonsPayload = {
  version: 1,
  generated: new Date().toISOString().slice(0, 10),
  parts: PARTS,
  lessons,
};

const practicePayload = {
  version: 2,
  generated: new Date().toISOString().slice(0, 10),
  listen: listenClips,
  speak: speakSets,
  levelTest: {
    sections: levelSections,
    dialogues: assessDialogues,
    advice: {
      reading: 'Reading was your weakest area, so the course starts you at the beginning. Read every example aloud with its vowel marks.',
      vocabulary: 'Build vocabulary: learn the word cards in each lesson and say each new word aloud in a sentence of your own.',
      verbs: 'Verbs need work: Lesson 10 (conjugation) is essential before the advanced lessons.',
      structure: 'Sentence building needs work: Lessons 6, 7 and 13 cover phrases and sentence types.',
      translation: 'Translation needs work: do the reading practice in Lesson 18 after each part of the course.',
      listening: 'Listening needs work: use Listen daily and play each clip slowly first.',
    },
  },
  pronouns: PRONOUN_LABELS,
  verbRules: VERB_RULES,
  verbs,
  nouns: nounData.nouns || [],
};

const outDir = path.join(ROOT, 'content');
const appOutDir = path.join(ROOT, 'app', 'content');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(appOutDir, { recursive: true });

fs.writeFileSync(path.join(outDir, 'lessons.json'), JSON.stringify(lessonsPayload) + '\n');
fs.writeFileSync(path.join(outDir, 'practice.json'), JSON.stringify(practicePayload) + '\n');
fs.copyFileSync(path.join(outDir, 'lessons.json'), path.join(appOutDir, 'lessons.json'));
fs.copyFileSync(path.join(outDir, 'practice.json'), path.join(appOutDir, 'practice.json'));
if (fs.existsSync(path.join(outDir, 'phrasebook.json'))) {
  fs.copyFileSync(path.join(outDir, 'phrasebook.json'), path.join(appOutDir, 'phrasebook.json'));
}

const totalQ = lessons.reduce((a, l) => a + l.quizCount, 0);
const speakTotal = Object.values(speakSets).reduce((a, arr) => a + arr.length, 0);
const levelQ = levelSections.reduce((a, s) => a + s.questions.length, 0);
console.log(`lessons.json: ${lessons.length} lessons across ${PARTS.length} parts, ${totalQ} quiz questions (${Math.round(fs.statSync(path.join(outDir, 'lessons.json')).size / 1024)} KB)`);
console.log(`practice.json: ${listenClips.length} listen clips, ${speakTotal} speak prompts, ${levelSections.length} level-test sections (${levelQ} qs), ${verbs.length} verbs, ${(nounData.nouns || []).length} nouns (${Math.round(fs.statSync(path.join(outDir, 'practice.json')).size / 1024)} KB)`);
