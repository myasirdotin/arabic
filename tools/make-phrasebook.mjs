// Builds the Umrah & Hajj pocket phrasebook from the travel stories (7 to 13): content/phrasebook.json.
// Run: node tools/make-phrasebook.mjs   (after tools/export-content.mjs). Nothing new is recorded: each phrase
// plays the sentence it comes from in the story recording (audio, from, to).
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const story = (n) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'stories', `${n}.json`), 'utf8'));

// In the order a traveller meets them.
const TOPICS = [
  [10, 'airport', 'Airport', '✈️'],
  [11, 'hotel', 'Hotel', '🏨'],
  [7, 'umrah', 'Umrah: shop, taxi, Haram', '🚕'],
  [8, 'madinah', 'Madinah: car and visits', '🚗'],
  [9, 'restaurant', 'Restaurant', '🍚'],
  [12, 'help', 'Help, police, pharmacy', '🆘'],
  [13, 'phone', 'Phone and money', '📱'],
];
// Sentences where the spoken words cannot be cut out by rule: [story:line] → the phrases, written out.
const BY_HAND = {
  '7:15': [
    { who: 'say', ar: 'أَيْنَ الْمَسْعَى؟', en: 'Where is the Masʿa?', ur: 'مسعیٰ کہاں ہے؟' },
    { who: 'hear', ar: 'مِنْ هٰذِهِ الْجِهَةِ.', en: 'This way.', ur: 'اس طرف سے۔' },
  ],
  '9:11': [{ who: 'say', ar: 'بِسْمِ اللّٰهِ.', en: 'In the name of Allah.', ur: 'بسم اللہ۔' }],
};
// The people the traveller talks to; when one of them is the speaker, the phrase is one "you may hear".
const LOCALS = ['الْمُوَظَّفُ', 'الْبَائِعُ', 'السَّائِقُ', 'الرَّجُلُ', 'رَجُلٌ', 'الْحَلَّاقُ', 'النَّادِلُ', 'الْعَامِلُ', 'الشُّرْطِيُّ', 'الصَّيْدَلِيُّ'];

const PUNCT = /[؟،.!:«»“”"]/g;
const bare = (s) => s.replace(PUNCT, '').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/\s+/g, ' ').trim();
const sentences = (s) => s.match(/[^.؟!?۔]+[.؟!?۔]*/g).map((x) => x.trim()).filter(Boolean);

const seen = new Set();
const topics = [];
for (const [n, id, title, icon] of TOPICS) {
  const s = story(n);
  const phrases = [];
  const add = (p, line, i) => {
    const key = bare(p.ar);
    if (seen.has(key)) return; // السَّلَامُ عَلَيْكُمْ is said in several stories: keep the first
    seen.add(key);
    const tr = p.ar.split(/\s+/).map((w) => (line.words.find((x) => x.key === w.replace(PUNCT, '')) || {}).tr).filter(Boolean).join(' ');
    phrases.push({ ...p, tr: tr || null, story: n, audio: s.audio, from: line.t, to: s.lines[i + 1] ? s.lines[i + 1].t : null });
  };
  s.lines.forEach((line, i) => {
    const hand = BY_HAND[`${n}:${i}`];
    if (hand) { hand.forEach((p) => add(p, line, i)); return; }
    const cut = line.ar.indexOf(':');
    if (cut < 0) return; // told by the narrator, nobody is speaking
    const who = LOCALS.some((l) => line.ar.slice(0, cut).includes(l)) ? 'hear' : 'say';
    const ar = line.ar.slice(cut + 1).trim();
    const en = [...line.en.matchAll(/“([^”]+)”/g)].map((m) => m[1]).join(' ');
    const urCut = (line.ur || '').indexOf(':');
    const ur = urCut < 0 ? null : line.ur.slice(urCut + 1).trim();
    if (!en || !ur) throw new Error(`story ${n} line ${i}: cannot find the spoken words; add it to BY_HAND`);
    // Two or three short sentences in one breath become separate cards when all three languages split the same way.
    const [A, E, U] = [sentences(ar), sentences(en), sentences(ur)];
    if (A.length > 1 && A.length === E.length && A.length === U.length) A.forEach((a, k) => add({ who, ar: a, en: E[k], ur: U[k] }, line, i));
    else add({ who, ar, en, ur }, line, i);
  });
  topics.push({ id, title, icon, story: n, storyTitle: s.title, phrases });
}
fs.writeFileSync(path.join(ROOT, 'content', 'phrasebook.json'), JSON.stringify({ version: 1, topics }, null, 1) + '\n');
console.log(topics.map((t) => `${t.title}: ${t.phrases.length}`).join('\n'), `\ntotal ${topics.reduce((a, t) => a + t.phrases.length, 0)} phrases`);
