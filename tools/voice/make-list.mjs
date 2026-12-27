// Lists every line to record for the games and noun-story.html, straight from their own code, and groups them into scripts.
// Run: node tools/voice/make-list.mjs   (from the repository root)
// Writes tools/voice/lines.json (one entry per line: id, text, group, place in the group) and tools/voice/group-NN.txt (the text for ElevenLabs).
import fs from 'node:fs';
const src = (f) => fs.readFileSync(f, 'utf8');
const part = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return s.slice(i, j); };
const G = src('js/noun-game.js'), V = src('js/verbs.js');
const { ONE, TWO, MANY, PRO, questions, wrongWhy } = new Function(part(G, 'var ONE', 'function el(') + part(G, '// Why the tapped answer', 'document.addEventListener') + ';return {ONE,TWO,MANY,PRO,questions,wrongWhy};')();
const { P, WHO, SIGN } = new Function(part(V, 'var P =', 'var T =') + part(V, 'var WHO', '// Forms that serve') + ';return {P,WHO,SIGN};')();
// Letters, endings and grammar words are written as Arabic words, so the Arabic voice says them properly.
const SOUND = { 'ـَانِ': 'آنِ', 'ـَيْنِ': 'أَيْنِ', 'ـُونَ': 'أُونَ', 'ـِينَ': 'إِينَ', 'ـَات': 'آتْ', 'انِ': 'آنِ', 'ن': 'نُونْ', 'ي': 'يَاءْ', 'ا': 'أَلِفْ', 'و': 'وَاوْ', 'ت': 'تَاءْ', 'ة': 'تَاءْ مَرْبُوطَة', 'الـ': 'أَلْ', 'تْ': 'تَاءْ سَاكِنَة' };
const WORDS = [['‘alif', 'أَلِفْ'], ['ḍammah', 'ضَمَّة'], ['fatḥah', 'فَتْحَة'], ['kasrah', 'كَسْرَة'], ['hamzah', 'هَمْزَة'], ['tā’ marbūṭah', 'تَاءْ مَرْبُوطَة'], ['muthannā', 'مُثَنَّى'], ['marfū‘', 'مَرْفُوع'], ['manṣūb', 'مَنْصُوب'], ['majrūr', 'مَجْرُور'], ['mufrad', 'مُفْرَد'], ['jam‘', 'جَمْع'],
  ['mudhakkar', 'مُذَكَّر'], ['mu’annath', 'مُؤَنَّث'], ['ma‘rifah', 'مَعْرِفَة'], ['nakirah', 'نَكِرَة'], ['hā’ulā’i', 'هٰؤُلَاءِ'], ['ulā’ika', 'أُولٰئِكَ'], ['naḥnu', 'نَحْنُ'], ['antumā', 'أَنْتُمَا'], ['humā', 'هُمَا'], ['anta', 'أَنْتَ'], ['anā', 'أَنَا'], ['hum', 'هُمْ'], ['yā’', 'يَاءْ'], ['nūn', 'نُونْ'], ['wāw', 'وَاوْ']];
const speak = (t) => {
  t = t.split(/([\u0600-\u06FF]+)/).map((p, i) => i % 2 ? (SOUND[p] || p) : p).join('');
  for (const [a, b] of WORDS) t = t.split(a).join(b);
  if (/[āīūḍḥṣṭ]/.test(t)) throw new Error('not turned into Arabic: ' + t);
  return t.replace(/\s+/g, ' ').trim();
};
const lines = new Map(), shown = new Map();                 // shown: the words on the page -> the line that says them
const add = (id, text) => { const t = speak(text); shown.set(text.trim(), t); for (const [k, v] of lines) if (v === t) return k; if (lines.has(id)) id += '-' + lines.size; lines.set(id, t); return id; };
const CUT = ' Here is the correct way.';
for (const w of [...ONE, ...TWO, ...MANY]) questions(w).forEach((q, qi) => q.o.forEach((o, i) => {
  if (i === q.a) return;
  const t = wrongWhy(w, qi, i, q), at = t.indexOf(CUT);
  add('noun-a', t.slice(0, at)); add('noun-b', t.slice(at));
}));
PRO.forEach((x, i) => { add('pro-a-' + i, 'You chose ' + x[0] + '. That means “' + x[1] + '”.'); add('pro-b-' + i, 'But we need “' + x[1] + '”. The correct word is ' + x[0] + '.'); });
const who = (k) => WHO[k].split('.')[0];
add('verb-chose', 'You chose'); add('verb-here', 'But the verb here is');
for (const t of ['past', 'present']) P.forEach((p, k) => add(`verb-sign-${t}-${k}`, SIGN[t][k]));
P.forEach((p, k) => { add('verb-goes-' + k, `That goes with ${p[1]}, for ${who(k)}.`); add('verb-need-' + k, `But here we need ${p[1]}, for ${who(k)}.`); });
add('verb-way', 'Here is the correct way.'); add('verb-say', 'So we say');
P.forEach((p, k) => add('verb-for-' + k, `You chose ${p[1]}. That is for ${who(k)}, and its verb is`));
const html = src('noun-story.html'); let n = 0;
for (const m of html.matchAll(/<div class="ex" data-explain>\s*<p class="ar"[^>]*>([^<]+)<\/p>[\s\S]*?<p class="why"[^>]*>([^<]+)<\/p>/g)) { n++; add('story-' + n, m[1]); add('story-why-' + n, m[2]); const say = m[0].match(/data-say="([^"]+)"/); if (say) shown.set(say[1], speak(m[2])); }
const out = []; let g = 1, size = 0, idx = 0, last = '';
const groups = [];
for (const [id, text] of lines) {
  const kind = id.split('-')[0];
  if (size && (size + text.length > 2700 || kind !== last)) { g++; size = 0; idx = 0; }
  last = kind; size += text.length + 15; out.push({ id, text, group: g, place: ++idx }); (groups[g] ||= []).push(text);
}
// The words on the page -> its recording in audio/x. The join-game lines were recorded later (join-lines.json).
const file = new Map(out.map((x) => [x.text, `g${x.group}-${String(x.place).padStart(2, '0')}`])), map = {};
for (const [t, s] of shown) map[t] = file.get(s);
Object.assign(map, JSON.parse(src('tools/voice/join-lines.json')));
for (const f of Object.values(map)) if (!fs.existsSync(`audio/x/${f}.mp3`)) console.warn('no recording yet: ' + f);
fs.writeFileSync('js/explain-audio.js', '/* Recorded explanations for the games: the words on the page and their mp3 in audio/x. Made by tools/voice/make-list.mjs. */\nwindow.ArabicExplainAudio = ' + JSON.stringify(map) + ';\n');
fs.writeFileSync('tools/voice/lines.json', JSON.stringify(out, null, 1) + '\n');
groups.forEach((t, i) => fs.writeFileSync(`tools/voice/group-${String(i).padStart(2, '0')}.txt`, '[warm, clear, patient teacher] ' + t.join(' [long pause] ')));
console.log(out.length, 'lines,', groups.length - 1, 'groups,', out.reduce((a, x) => a + x.text.length, 0), 'characters');
