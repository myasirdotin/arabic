/* Free speaking practice: uses the browser's own speech recognition (no paid service).
   The recogniser returns unvowelled text, so words and word order are checked, not case endings. */
(function () {
  'use strict';

  // kind: repeat = say the sentence shown; answer = reply to a question; translate = say it in Arabic;
  //       change = transform the sentence as asked.
  // accept: model answers. "*" stands for one or more words of the learner's own. free: true = cannot be marked.
  var SETS = {
    beginner: [
      { kind: 'repeat', ar: 'السَّلَامُ عَلَيْكُمْ', en: 'Peace be upon you.', accept: ['السَّلَامُ عَلَيْكُمْ'], note: 'The lām of the article is silent before س: say as-salāmu, not al-salāmu.' },
      { kind: 'answer', ar: 'كَيْفَ حَالُكَ؟', en: 'How are you?', accept: ['أَنَا بِخَيْرٍ', 'بِخَيْرٍ الْحَمْدُ لِلّٰهِ', 'الْحَمْدُ لِلّٰهِ', 'أَنَا بِخَيْرٍ الْحَمْدُ لِلّٰهِ'], note: 'The usual reply is أَنَا بِخَيْرٍ (I am well), often followed by الْحَمْدُ لِلّٰهِ.' },
      { kind: 'answer', ar: 'مَا اسْمُكَ؟', en: 'What is your name?', accept: ['اِسْمِي *'], model: 'اِسْمِي أَحْمَدُ', note: 'Start with اِسْمِي (my name), then your name. The ـِي ending means “my”.' },
      { kind: 'answer', ar: 'مِنْ أَيْنَ أَنْتَ؟', en: 'Where are you from?', accept: ['أَنَا مِنْ *', 'مِنْ *'], model: 'أَنَا مِنْ كَشْمِيرَ', note: 'Use أَنَا مِنْ (I am from) and then the place. No word for “am” is needed.' },
      { kind: 'translate', en: 'This is a book.', accept: ['هٰذَا كِتَابٌ'], note: 'هٰذَا followed by a noun without ال makes a full sentence: “This is a book.”' },
      { kind: 'translate', en: 'The house is big.', accept: ['الْبَيْتُ كَبِيرٌ'], note: 'The noun has ال and the description does not. الْبَيْتُ الْكَبِيرُ would mean “the big house”, which is only a phrase.' },
      { kind: 'translate', en: 'I am a student.', accept: ['أَنَا طَالِبٌ', 'أَنَا طَالِبَةٌ'], note: 'أَنَا طَالِبٌ for a man, أَنَا طَالِبَةٌ for a woman. Arabic has no word for “a”.' },
      { kind: 'translate', en: 'Where is the mosque?', accept: ['أَيْنَ الْمَسْجِدُ'], note: 'The question word أَيْنَ comes first, then the noun with ال.' },
      { kind: 'answer', ar: 'هَلْ أَنْتَ طَالِبٌ؟', en: 'Are you a student?', accept: ['نَعَمْ أَنَا طَالِبٌ', 'نَعَمْ أَنَا طَالِبَةٌ', 'لَا *'], model: 'نَعَمْ، أَنَا طَالِبٌ', note: 'Answer a هَلْ question with نَعَمْ (yes) or لَا (no), then a full sentence.' },
      { kind: 'repeat', ar: 'بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ', en: 'In the name of Allah, the Most Merciful, the Especially Merciful.', accept: ['بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيمِ'], note: 'Three words in a row are in jarr, each ending in kasrah: اللهِ، الرَّحْمٰنِ، الرَّحِيمِ.' }
    ],
    elementary: [
      { kind: 'translate', en: 'The new book is on the desk.', accept: ['الْكِتَابُ الْجَدِيدُ عَلَى الْمَكْتَبِ'], note: 'The adjective follows its noun and copies its ال: الْكِتَابُ الْجَدِيدُ.' },
      { kind: 'translate', en: 'This is my sister’s house.', accept: ['هٰذَا بَيْتُ أُخْتِي'], note: 'In a possessive phrase the first noun never takes ال: بَيْتُ أُخْتِي, not الْبَيْتُ أُخْتِي.' },
      { kind: 'answer', ar: 'أَيْنَ تَسْكُنُ؟', en: 'Where do you live?', accept: ['أَسْكُنُ فِي *', 'أَنَا أَسْكُنُ فِي *'], model: 'أَسْكُنُ فِي كَشْمِيرَ', note: 'The question has تَسْكُنُ (you live); your answer needs أَسْكُنُ (I live), with the “I” prefix أَ.' },
      { kind: 'answer', ar: 'كَمْ أَخًا لَكَ؟', en: 'How many brothers do you have?', accept: ['لِي *', 'لَيْسَ لِي *'], model: 'لِي أَخٌ وَاحِدٌ', note: 'Arabic says “to me is …”: لِي أَخٌ وَاحِدٌ. For none, say لَيْسَ لِي أَخٌ.' },
      { kind: 'translate', en: 'I go to the mosque.', accept: ['أَذْهَبُ إِلَى الْمَسْجِدِ', 'أَنَا أَذْهَبُ إِلَى الْمَسْجِدِ'], note: 'أَذْهَبُ already contains “I”. After إِلَى the noun is in jarr: الْمَسْجِدِ.' },
      { kind: 'translate', en: 'She reads the newspaper.', accept: ['هِيَ تَقْرَأُ الْجَرِيدَةَ', 'تَقْرَأُ الْجَرِيدَةَ'], note: 'The prefix تَـ marks “she” in the present tense: تَقْرَأُ.' },
      { kind: 'change', ar: 'هُوَ طَالِبٌ جَدِيدٌ', en: 'Make it feminine: “He is a new student.”', accept: ['هِيَ طَالِبَةٌ جَدِيدَةٌ'], note: 'All three words change: هُوَ → هِيَ, and both the noun and its adjective take ة.' },
      { kind: 'answer', ar: 'مَاذَا تَشْرَبُ فِي الصَّبَاحِ؟', en: 'What do you drink in the morning?', accept: ['أَشْرَبُ *', 'أَنَا أَشْرَبُ *'], model: 'أَشْرَبُ الشَّايَ', note: 'Answer with أَشْرَبُ (I drink) and then the drink, for example الشَّايَ (tea) or الْمَاءَ (water).' },
      { kind: 'translate', en: 'These are my books.', accept: ['هٰذِهِ كُتُبِي'], note: 'A plural of things is treated as feminine singular, so it is هٰذِهِ كُتُبِي, not هٰؤُلَاءِ.' },
      { kind: 'repeat', ar: 'أَعْطِنِي الْكِتَابَ مِنْ فَضْلِكَ', en: 'Give me the book, please.', accept: ['أَعْطِنِي الْكِتَابَ مِنْ فَضْلِكَ'], note: 'أَعْطِنِي is a request, “give me”. The ـنِي ending is “me” attached to a verb.' }
    ],
    intermediate: [
      { kind: 'translate', en: 'I wrote the lesson yesterday.', accept: ['كَتَبْتُ الدَّرْسَ أَمْسِ'], note: 'Past tense “I” ends in ـْتُ: كَتَبْتُ. The object الدَّرْسَ is in naṣb.' },
      { kind: 'translate', en: 'I did not go to the market.', accept: ['لَمْ أَذْهَبْ إِلَى السُّوقِ', 'مَا ذَهَبْتُ إِلَى السُّوقِ'], note: 'Past negation is لَمْ with the present verb (لَمْ أَذْهَبْ) or مَا with the past verb (مَا ذَهَبْتُ). Do not mix them.' },
      { kind: 'translate', en: 'I will visit my grandmother tomorrow.', accept: ['سَأَزُورُ جَدَّتِي غَدًا', 'سَوْفَ أَزُورُ جَدَّتِي غَدًا'], note: 'The future is the present verb with سَـ or سَوْفَ in front: سَأَزُورُ.' },
      { kind: 'answer', ar: 'مَاذَا فَعَلْتَ أَمْسِ؟', en: 'What did you do yesterday?', free: true, model: 'ذَهَبْتُ إِلَى الْعَمَلِ ثُمَّ رَجَعْتُ إِلَى الْبَيْتِ', note: 'Use past verbs ending in ـْتُ for “I”: ذَهَبْتُ، قَرَأْتُ، كَتَبْتُ، زُرْتُ.' },
      { kind: 'change', ar: 'يَذْهَبُ أَحْمَدُ إِلَى الْمَدْرَسَةِ', en: 'Make it negative: “Ahmad goes to the school.”', accept: ['لَا يَذْهَبُ أَحْمَدُ إِلَى الْمَدْرَسَةِ'], note: 'A present-tense verb is negated with لَا placed straight before it.' },
      { kind: 'change', ar: 'يَكْتُبُ الطَّالِبُ الدَّرْسَ', en: 'Put it in the past: “The student writes the lesson.”', accept: ['كَتَبَ الطَّالِبُ الدَّرْسَ'], note: 'Drop the present prefix يَـ and use the past pattern: يَكْتُبُ → كَتَبَ.' },
      { kind: 'translate', en: 'The teacher who came is from Egypt.', accept: ['الْمُعَلِّمُ الَّذِي جَاءَ مِنْ مِصْرَ'], note: 'After a definite noun use الَّذِي (who, masculine) to join the clause.' },
      { kind: 'translate', en: 'If you study, you will succeed.', accept: ['إِنْ تَدْرُسْ تَنْجَحْ', 'إِذَا دَرَسْتَ نَجَحْتَ'], note: 'إِنْ takes two present verbs with sukūn. إِذَا is followed by past-form verbs.' },
      { kind: 'answer', ar: 'لِمَاذَا تَتَعَلَّمُ الْعَرَبِيَّةَ؟', en: 'Why are you learning Arabic?', free: true, model: 'أَتَعَلَّمُ الْعَرَبِيَّةَ لِأُسَافِرَ إِلَى مِصْرَ', note: 'Give the purpose with لِـ and a present verb: لِأُسَافِرَ (in order to travel).' },
      { kind: 'translate', en: 'We want to read this book.', accept: ['نُرِيدُ أَنْ نَقْرَأَ هٰذَا الْكِتَابَ'], note: '“Want to” is أَنْ plus a present verb for the same person: نُرِيدُ أَنْ نَقْرَأَ.' }
    ]
  };
  var KIND = { repeat: 'Repeat after reading', answer: 'Answer the question', translate: 'Say it in Arabic', change: 'Change the sentence' };
  var PASS = 0.8;

  /* ---------- text comparison ---------- */
  function norm(s) {
    return (s || '')
      .replace(/[ً-ٰٟۖ-ۭـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^ء-ي*\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function words(s) { var n = norm(s); return n ? n.split(' ') : []; }

  // Longest common subsequence; returns which expected words were matched, in order.
  function lcs(exp, said) {
    var m = exp.length, n = said.length, t = [], i, j;
    for (i = 0; i <= m; i++) { t.push([]); for (j = 0; j <= n; j++) t[i].push(0); }
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      t[i][j] = exp[i - 1] === said[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
    }
    var hit = exp.map(function () { return false; });
    i = m; j = n;
    while (i > 0 && j > 0) {
      if (exp[i - 1] === said[j - 1]) { hit[i - 1] = true; i--; j--; }
      else if (t[i - 1][j] >= t[i][j - 1]) i--; else j--;
    }
    return hit;
  }

  function grade(item, heard) {
    var said = words(heard), best = null;
    (item.accept || []).forEach(function (a) {
      var raw = a.split(/\s+/), exp = words(a.replace(/\*/g, ''));
      var open = a.indexOf('*') > -1;
      var hit = lcs(exp, said), got = hit.filter(Boolean).length;
      var extra = said.length - got;
      var score = exp.length ? got / exp.length : 0;
      if (open) { if (extra < 1) score = Math.min(score, 0.6); }
      else if (extra > 0) score -= Math.min(0.3, extra * 0.1);
      var r = { answer: a, raw: raw, exp: exp, hit: hit, score: Math.max(0, score), open: open, extra: extra, said: said };
      if (!best || r.score > best.score) best = r;
    });
    return best;
  }

  function explain(item, r) {
    var out = [], missing = r.exp.filter(function (w, i) { return !r.hit[i]; });
    if (!r.said.length) return ['Nothing was heard. Check the microphone, speak a little closer, or type your answer.'];
    var allThere = r.exp.every(function (w) { return r.said.indexOf(w) > -1; });
    if (missing.length && allThere) out.push('You used the right words but in a different order. Arabic word order matters here.');
    missing.forEach(function (w) {
      if (w.indexOf('ال') === 0 && r.said.indexOf(w.slice(2)) > -1) out.push('You said “' + w.slice(2) + '” without ال. Here it needs the article: ' + w + '.');
      else if (r.said.indexOf('ال' + w) > -1) out.push('You said “ال' + w + '” with ال. Here the word has no article: ' + w + '.');
    });
    if (r.open && r.extra < 1) out.push('You gave the frame but not your own word. Finish the sentence, as in the model answer.');
    if (!r.open && r.extra > 1 && !missing.length) out.push('All the words are there, with some extra words added. Try to say only the sentence.');
    if (item.note) out.push(item.note);
    return out;
  }

  /* ---------- page ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('drill');
    if (!root) return;
    var api = window.ArabicLessons, st = api.get();
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    var levelSel = document.getElementById('level');
    var saved = st.speak || {};
    var placed = st.placement && st.placement.level;
    levelSel.value = saved.level || (placed === 'advanced' ? 'intermediate' : placed) || 'beginner';

    var voice = null;
    function pickVoice() {
      if (!('speechSynthesis' in window)) return;
      voice = speechSynthesis.getVoices().filter(function (v) { return /^ar/i.test(v.lang); })[0] || null;
    }
    pickVoice();
    if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', pickVoice);
    function say(text) { api.say(text); }

    var items, idx, results, tries, rec = null, listening = false;

    // Same slim Back / name / Next row as the story pages.
    var main = root.closest('main');
    main.classList.add('stepped');
    var bar = document.createElement('nav');
    bar.className = 'stepbar'; bar.setAttribute('aria-label', 'Tasks');
    bar.innerHTML = '<button type="button" class="btn prev" aria-label="Previous task"><span class="ic i-back" aria-hidden="true"></span><span>Back</span></button>' +
      '<label class="step-pick"><span class="step-count"></span><span class="step-short" aria-hidden="true"></span><select aria-label="Jump to a task"></select></label>' +
      '<button type="button" class="btn primary next">Next <span class="unit">task </span><span class="ic i-next" aria-hidden="true"></span></button>';
    document.body.appendChild(bar);
    var sel = bar.querySelector('select');
    bar.querySelector('.prev').addEventListener('click', function () { if (idx >= items.length) { idx = items.length - 1; show(); } else if (idx > 0) { idx--; show(); } });
    bar.querySelector('.next').addEventListener('click', next);
    sel.addEventListener('change', function () { idx = parseInt(sel.value, 10); show(); });
    function paintBar() {
      var done = idx >= items.length;
      sel.innerHTML = items.map(function (it, i) { return '<option value="' + i + '">' + (i + 1) + '. ' + KIND[it.kind] + (results[i] ? ' ✓' : '') + '</option>'; }).join('');
      if (!done) sel.value = idx;
      bar.querySelector('.step-count').textContent = done ? 'Done' : (idx + 1) + ' / ' + items.length;
      bar.querySelector('.step-short').textContent = (done ? 'Done' : 'Task ' + (idx + 1) + ' of ' + items.length) + ' ▾';
      bar.querySelector('.prev').disabled = idx === 0;
      var nx = bar.querySelector('.next');
      nx.style.visibility = done ? 'hidden' : '';
      nx.innerHTML = idx === items.length - 1 ? 'Finish →' : 'Next <span class="unit">task </span>→';
    }

    function start() {
      items = SETS[levelSel.value].slice();
      idx = 0; results = [];
      saved.level = levelSel.value; api.set('speak', saved);
      show();
    }

    function show() {
      tries = 0;
      var it = items[idx];
      var prompt = it.kind === 'translate'
        ? '<p class="drill-en">' + it.en + '</p>'
        : '<p class="ar drill-ar" lang="ar" dir="rtl">' + it.ar + '</p><p class="drill-en">' + it.en + '</p>';
      root.innerHTML =
        '<div class="drill-top"><span class="chip intermediate">' + KIND[it.kind] + '</span></div>' +
        prompt +
        '<div class="drill-icons">' +
          (Rec ? '<button type="button" class="ico-btn mic" aria-label="Tap and speak" title="Tap and speak"><span class="ic i-mic" aria-hidden="true"></span></button>' : '') +
          (it.ar && api.canSay ? '<button type="button" class="ico-btn hear" aria-label="Hear it" title="Hear it"><span class="ic i-sound" aria-hidden="true"></span></button>' : '') +
          '<button type="button" class="ico-btn type-btn" aria-label="Type your answer" title="Type your answer"><span class="ic i-keys" aria-hidden="true"></span></button>' +
          '<button type="button" class="ico-btn reveal-btn" aria-label="Show model answer" title="Show model answer"><span class="ic i-bulb" aria-hidden="true"></span></button>' +
        '</div>' +
        '<form class="type-form"' + (Rec ? ' hidden' : '') + '><input type="text" dir="rtl" lang="ar" placeholder="اكتب جوابك هنا" aria-label="Type your answer in Arabic"><button class="ico-btn" type="submit" aria-label="Check" title="Check">✓</button></form>' +
        '<div class="drill-out" role="status" aria-live="polite"></div>';
      paintBar();
      root.querySelector('.type-btn').addEventListener('click', function () {
        var f = root.querySelector('.type-form'); f.hidden = !f.hidden; this.classList.toggle('on', !f.hidden);
        if (!f.hidden) f.querySelector('input').focus();
      });
      if (!Rec) root.querySelector('.type-btn').classList.add('on');
      var hear = root.querySelector('.hear');
      if (hear) hear.addEventListener('click', function () { say(it.ar); });
      var mic = root.querySelector('.mic');
      if (mic) mic.addEventListener('click', function () { listen(mic); });
      root.querySelector('.type-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var v = e.target.querySelector('input').value;
        if (v.trim()) check(v);
      });
      root.querySelector('.reveal-btn').addEventListener('click', function () { revealModel(true); });
      if (it.ar && it.kind !== 'repeat') say(it.ar);
    }

    function modelOf(it) { return it.model || (it.accept && it.accept[0]) || ''; }

    function revealModel(spoken) {
      var it = items[idx], out = root.querySelector('.drill-out');
      if (!out.querySelector('.model')) {
        out.insertAdjacentHTML('beforeend', '<p class="model">Model answer: <span class="ar" lang="ar" dir="rtl">' + modelOf(it) + '</span></p>');
      }
      if (spoken) say(modelOf(it));
    }

    function listen(mic) {
      if (listening && rec) { rec.stop(); return; }
      rec = new Rec();
      rec.lang = 'ar-SA'; rec.interimResults = false; rec.maxAlternatives = 3;
      var out = root.querySelector('.drill-out');
      listening = true; mic.textContent = '⏹'; mic.setAttribute('aria-label', 'Listening, tap to stop'); mic.classList.add('live');
      out.innerHTML = '<p class="fb">Listening… speak now.</p>';
      var got = false;
      rec.onresult = function (e) {
        got = true;
        var alts = [].slice.call(e.results[0]).map(function (a) { return a.transcript; });
        var it = items[idx], bestAlt = alts[0], bestScore = -1;
        if (!it.free) alts.forEach(function (a) { var g = grade(it, a); if (g && g.score > bestScore) { bestScore = g.score; bestAlt = a; } });
        check(bestAlt);
      };
      rec.onerror = function (e) {
        got = true;
        var msg = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'The microphone is blocked. Allow it in your browser’s site settings, or type your answer.'
          : e.error === 'no-speech' ? 'No speech was heard. Tap the button and speak straight away.'
          : e.error === 'network' ? 'Speech recognition needs an internet connection. You can type your answer instead.'
          : 'Speech recognition did not work this time (' + e.error + '). You can type your answer instead.';
        out.innerHTML = '<p class="fb bad">' + msg + '</p>';
      };
      rec.onend = function () {
        listening = false; mic.innerHTML = '<span class="ic i-mic" aria-hidden="true"></span>'; mic.setAttribute('aria-label', 'Tap and speak'); mic.classList.remove('live');
        if (!got) out.innerHTML = '<p class="fb bad">No speech was heard. Tap the button and speak straight away.</p>';
      };
      try { rec.start(); } catch (err) { listening = false; }
    }

    function check(heard) {
      var it = items[idx], out = root.querySelector('.drill-out');
      tries++;
      var html = '<p class="heard">You said: <span class="ar" lang="ar" dir="rtl">' + heard.replace(/[<>&]/g, '') + '</span></p>';
      if (it.free) {
        html += '<p class="fb ok">This one has no single right answer. Compare what you said with the model, then say the model aloud.</p><p class="fb">' + it.note + '</p>';
        out.innerHTML = html; revealModel(false);
        record(1);
        return;
      }
      var r = grade(it, heard), pct = Math.round(r.score * 100);
      var chips = r.raw.map(function (w) {
        if (w === '*') return '<span class="w own">your word</span>';
        var k = r.exp.indexOf(norm(w));
        var ok = k > -1 && r.hit[k];
        if (k > -1) r.exp[k] = '\u0000' + r.exp[k];           // consume, so repeated words map in order
        return '<span class="w ' + (ok ? 'ok' : 'miss') + '">' + (ok || tries > 1 ? w : '؟') + '</span>';
      }).join(' ');
      r.exp = r.exp.map(function (w) { return w.replace('\u0000', ''); });
      html += '<p class="chips" dir="rtl" lang="ar">' + chips + '</p>';
      if (r.score >= PASS) {
        html += '<p class="fb ok"><strong>أَحْسَنْتَ!</strong> Well done' + (pct < 100 ? ' (' + pct + '% match)' : '') + '. Say it once more from memory, then move on.</p>';
        out.innerHTML = html; revealModel(false);
        record(tries === 1 ? 1 : 0.5);
      } else {
        html += '<p class="fb bad"><strong>Not quite</strong> (' + pct + '% match). ' + (tries === 1 ? 'Green words were right; ؟ marks a word you missed.' : 'The missing words are now shown in red.') + '</p>' +
          '<ul class="why">' + explain(it, r).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
          '<p class="fb"><strong>Now say it again in Arabic.</strong></p>';
        out.innerHTML = html;
        if (tries >= 2) revealModel(false);
        record(0);
      }
    }

    function record(v) { results[idx] = Math.max(results[idx] || 0, v); paintBar(); }

    function next() {
      if (results[idx] == null) results[idx] = 0;
      idx++;
      if (idx < items.length) { show(); window.scrollTo(0, 0); return; }
      paintBar(); window.scrollTo(0, 0);
      var first = results.filter(function (x) { return x === 1; }).length;
      var later = results.filter(function (x) { return x === 0.5; }).length;
      var redo = items.filter(function (it, i) { return results[i] === 0; });
      saved.sessions = (saved.sessions || 0) + 1; api.set('speak', saved);
      root.innerHTML = '<h2>Session complete</h2>' +
        '<p class="big">' + first + ' right first time · ' + later + ' right after correction · ' + redo.length + ' to redo</p>' +
        (redo.length ? '<h3>Say these again tomorrow</h3><ul>' + redo.map(function (it) {
          return '<li><span class="ar" lang="ar" dir="rtl">' + modelOf(it) + '</span><br><span class="tr">' + it.en + '</span></li>';
        }).join('') + '</ul>' : '<p>Nothing to redo. Try the next level up.</p>') +
        '<p class="tr">Sessions completed on this device: ' + saved.sessions + '</p>' +
        '<div class="lesson-actions" style="justify-content:flex-start"><button type="button" class="btn primary again">Practise again</button><a class="btn" href="listen.html">🎧 Listening practice</a></div>';
      root.querySelector('.again').addEventListener('click', start);
    }

    document.getElementById('support').hidden = !!Rec;
    document.getElementById('support').innerHTML = Rec ? ''
      : 'This browser has no speech recognition, so type your answers in Arabic instead. For speaking, open this page in Chrome, Edge or Safari.';
    levelSel.addEventListener('change', start);
    start();
  });
})();
