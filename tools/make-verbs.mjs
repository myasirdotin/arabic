// Builds the verb bank of the conjugation quiz: quiz/data/verb.json.
// Run: node tools/make-verbs.mjs   (from the repository root). Add a verb to LIST below and run it again.
// Every form is written with full harakat. Order of the 13 forms (the same as `pronouns` in quiz/js/app.js):
// huwa, huma (m), hum, hiya, huma (f), hunna, anta, antuma, antum, anti, antunna, ana, nahnu.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const A = '\u064E', U = '\u064F', I = '\u0650', S = '\u0652', SH = '\u0651';
const V = { a: A, u: U, i: I };

const PAST_END = [A, A + 'ا', U + 'وا', A + 'تْ', A + 'تَا', S + 'نَ', S + 'تَ', S + 'تُمَا', S + 'تُمْ', S + 'تِ', S + 'تُنَّ', S + 'تُ', S + 'نَا'];
const PRES_PRE = ['يَ', 'يَ', 'يَ', 'تَ', 'تَ', 'يَ', 'تَ', 'تَ', 'تَ', 'تَ', 'تَ', 'أَ', 'نَ'];
const PRES_END = [U, A + 'انِ', U + 'ونَ', U, A + 'انِ', S + 'نَ', U, A + 'انِ', U + 'ونَ', I + 'ينَ', S + 'نَ', U, U];
const IMP_END = [S, A + 'ا', U + 'وا', I + 'ي', S + 'نَ'];
const imp = (five) => [null, null, null, null, null, null, ...five, null, null];

// Spelling: two of the same letter meeting (نْ + نَ) are written once with a shaddah; hamzah takes the seat its vowel needs.
const tidy = (w) => w
  .replace(/نْنَ/g, 'ن' + SH + A).replace(/تْتَ/g, 'ت' + SH + A)
  .replace(/أَا/g, 'آ').replace(/أُو/g, 'ؤُو').replace(/أِي/g, 'ئِي');

/** Sound verbs: all three root letters stay in every form. pv / rv = the middle vowel in the past / present. */
function sound([c1, c2, c3], pv, rv, opt = {}) {
  const past = PAST_END.map((e) => c1 + A + c2 + V[pv] + c3 + e);
  const present = PRES_END.map((e, i) => PRES_PRE[i] + c1 + S + c2 + V[rv] + c3 + e);
  // "I" form of a verb that starts with hamzah: أَ + أْ is written آ
  if (c1 === 'أ') present[11] = 'آ' + c2 + V[rv] + c3 + U;
  const imperative = opt.shortImp
    ? IMP_END.map((e) => c2 + V[rv] + c3 + e) // كُلْ، خُذْ، مُرْ: the hamzah drops out
    : IMP_END.map((e) => 'ا' + (rv === 'u' ? U : I) + c1 + S + c2 + V[rv] + c3 + e);
  return { past, present, imperative: imp(imperative) };
}

/** Hollow verbs with و in the middle (قَالَ يَقُولُ): the long vowel is shortened before an ending that starts with sukūn. */
function hollowW([c1, , c3]) {
  const past = PAST_END.map((e, i) => (i < 5 ? c1 + A + 'ا' + c3 + e : c1 + U + c3 + e));
  const present = PRES_END.map((e, i) => PRES_PRE[i] + c1 + U + (e.startsWith(S) ? '' : 'و') + c3 + e);
  const imperative = IMP_END.map((e) => c1 + U + (e.startsWith(S) ? '' : 'و') + c3 + e);
  return { past, present, imperative: imp(imperative) };
}

/** Verbs that start with و (وَصَلَ يَصِلُ): the و drops out in the present and the command. */
function assimilated([c1, c2, c3], pv, rv) {
  const past = PAST_END.map((e) => c1 + A + c2 + V[pv] + c3 + e);
  const present = PRES_END.map((e, i) => PRES_PRE[i] + c2 + V[rv] + c3 + e);
  const imperative = IMP_END.map((e) => c2 + V[rv] + c3 + e);
  return { past, present, imperative: imp(imperative) };
}

// [root, past vowel, present vowel, English, Urdu, verbal noun (Arabic meaning), kind]
const LIST = [
  ['كتب', 'a', 'u', 'to write', 'لکھنا', 'الْكِتَابَةُ'],
  ['قرأ', 'a', 'a', 'to read', 'پڑھنا', 'الْقِرَاءَةُ', 'hamzated_last'],
  ['ذهب', 'a', 'a', 'to go', 'جانا', 'الذَّهَابُ'],
  ['رجع', 'a', 'i', 'to return', 'واپس آنا', 'الرُّجُوعُ'],
  ['خرج', 'a', 'u', 'to go out', 'نکلنا', 'الْخُرُوجُ'],
  ['دخل', 'a', 'u', 'to enter', 'داخل ہونا', 'الدُّخُولُ'],
  ['جلس', 'a', 'i', 'to sit', 'بیٹھنا', 'الْجُلُوسُ'],
  ['أكل', 'a', 'u', 'to eat', 'کھانا', 'الْأَكْلُ', 'hamzated_first'],
  ['شرب', 'i', 'a', 'to drink', 'پینا', 'الشُّرْبُ'],
  ['أخذ', 'a', 'u', 'to take', 'لینا', 'الْأَخْذُ', 'hamzated_first'],
  ['فتح', 'a', 'a', 'to open', 'کھولنا', 'الْفَتْحُ'],
  ['سمع', 'i', 'a', 'to hear', 'سننا', 'السَّمَاعُ'],
  ['نظر', 'a', 'u', 'to look', 'دیکھنا', 'النَّظَرُ'],
  ['علم', 'i', 'a', 'to know', 'جاننا', 'الْعِلْمُ'],
  ['فهم', 'i', 'a', 'to understand', 'سمجھنا', 'الْفَهْمُ'],
  ['درس', 'a', 'u', 'to study', 'سبق پڑھنا', 'الدِّرَاسَةُ'],
  ['حفظ', 'i', 'a', 'to memorise', 'یاد کرنا، حفظ کرنا', 'الْحِفْظُ'],
  ['سأل', 'a', 'a', 'to ask', 'پوچھنا', 'السُّؤَالُ'],
  ['طلب', 'a', 'u', 'to ask for', 'مانگنا، طلب کرنا', 'الطَّلَبُ'],
  ['بحث', 'a', 'a', 'to search', 'تلاش کرنا', 'الْبَحْثُ'],
  ['عمل', 'i', 'a', 'to work, to do', 'کام کرنا', 'الْعَمَلُ'],
  ['لعب', 'i', 'a', 'to play', 'کھیلنا', 'اللَّعِبُ'],
  ['غسل', 'a', 'i', 'to wash', 'دھونا', 'الْغَسْلُ'],
  ['طبخ', 'a', 'u', 'to cook', 'پکانا', 'الطَّبْخُ'],
  ['لبس', 'i', 'a', 'to wear', 'پہننا', 'اللُّبْسُ'],
  ['حمل', 'a', 'i', 'to carry', 'اٹھانا', 'الْحَمْلُ'],
  ['رفع', 'a', 'a', 'to raise', 'بلند کرنا، اٹھانا', 'الرَّفْعُ'],
  ['جمع', 'a', 'a', 'to gather', 'جمع کرنا', 'الْجَمْعُ'],
  ['ركب', 'i', 'a', 'to ride, to get in', 'سوار ہونا', 'الرُّكُوبُ'],
  ['نزل', 'a', 'i', 'to go down, to get off', 'اترنا', 'النُّزُولُ'],
  ['ضحك', 'i', 'a', 'to laugh', 'ہنسنا', 'الضَّحِكُ'],
  ['فرح', 'i', 'a', 'to be glad', 'خوش ہونا', 'الْفَرَحُ'],
  ['شكر', 'a', 'u', 'to thank', 'شکر ادا کرنا', 'الشُّكْرُ'],
  ['صبر', 'a', 'i', 'to be patient', 'صبر کرنا', 'الصَّبْرُ'],
  ['صدق', 'a', 'u', 'to tell the truth', 'سچ بولنا', 'الصِّدْقُ'],
  ['نصر', 'a', 'u', 'to help', 'مدد کرنا', 'النَّصْرُ'],
  ['غفر', 'a', 'i', 'to forgive', 'معاف کرنا', 'الْمَغْفِرَةُ'],
  ['ذكر', 'a', 'u', 'to remember, to mention', 'یاد کرنا، ذکر کرنا', 'الذِّكْرُ'],
  ['حمد', 'i', 'a', 'to praise', 'تعریف کرنا', 'الْحَمْدُ'],
  ['عبد', 'a', 'u', 'to worship', 'عبادت کرنا', 'الْعِبَادَةُ'],
  ['ركع', 'a', 'a', 'to bow (in prayer)', 'رکوع کرنا', 'الرُّكُوعُ'],
  ['سجد', 'a', 'u', 'to prostrate', 'سجدہ کرنا', 'السُّجُودُ'],
  ['أمر', 'a', 'u', 'to command', 'حکم دینا', 'الْأَمْرُ', 'hamzated_first'],
  ['قول', 'a', 'u', 'to say', 'کہنا', 'الْقَوْلُ', 'hollow_waw'],
  ['كون', 'a', 'u', 'to be', 'ہونا', 'الْكَوْنُ', 'hollow_waw'],
  ['زور', 'a', 'u', 'to visit', 'ملنے جانا، زیارت کرنا', 'الزِّيَارَةُ', 'hollow_waw'],
  ['صوم', 'a', 'u', 'to fast', 'روزہ رکھنا', 'الصِّيَامُ', 'hollow_waw'],
  ['قوم', 'a', 'u', 'to stand up', 'کھڑا ہونا', 'الْقِيَامُ', 'hollow_waw'],
  ['وصل', 'a', 'i', 'to arrive', 'پہنچنا', 'الْوُصُولُ', 'assimilated'],
  ['وجد', 'a', 'i', 'to find', 'پانا', 'الْوُجُودُ', 'assimilated'],
  ['وقف', 'a', 'i', 'to stop, to stand', 'ٹھہرنا، کھڑا ہونا', 'الْوُقُوفُ', 'assimilated'],
  ['وضع', 'a', 'a', 'to put', 'رکھنا', 'الْوَضْعُ', 'assimilated'],
];
const RULE = { sound: 'sound_verb_general', hollow_waw: 'hollow_verb_past_present', hamzated_first: 'hamzated_first', hamzated_last: 'hamzated_last', assimilated: 'assimilated' };

const out = {};
for (const [root, pv, rv, en, ur, ar, kind = 'sound'] of LIST) {
  const r = [...root];
  const forms = kind === 'hollow_waw' ? hollowW(r) : kind === 'assimilated' ? assimilated(r, pv, rv) : sound(r, pv, rv, { shortImp: kind === 'hamzated_first' });
  for (const t of ['past', 'present', 'imperative']) forms[t] = forms[t].map((w) => (w ? tidy(w) : w));
  out[forms.past[0]] = { root: r.join(' '), meaning_en: en, meaning_ar: ar, meaning_ur: ur, type: kind, ...forms, rule_key: RULE[kind] };
}
fs.writeFileSync(path.join(ROOT, 'quiz/data/verb.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`quiz/data/verb.json: ${Object.keys(out).length} verbs`);
