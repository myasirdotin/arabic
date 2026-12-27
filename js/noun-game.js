/* The noun and pronoun game (noun-game.html). Each noun is asked about four times: number, status, gender, definiteness.
   A question answered wrongly comes back later in the round until it is right. */
(function () {
  // [noun, meaning, number (1, 2, m = men's plural, f = women's plural), ending (u, a, i), feminine?]
  // For the dual and the men's plural, u = marfū‘ and i = manṣūb or majrūr.
  var ONE = [
    ['كِتَابٌ', 'a book', 1, 'u', 0], ['الْكِتَابُ', 'the book', 1, 'u', 0], ['قَلَمٌ', 'a pen', 1, 'u', 0], ['الْبَيْتُ', 'the house', 1, 'u', 0],
    ['رَجُلًا', 'a man', 1, 'a', 0], ['طَعَامًا', 'food', 1, 'a', 0], ['الْمَسْجِدَ', 'the mosque', 1, 'a', 0], ['بَابٍ', 'a door', 1, 'i', 0],
    ['الطَّرِيقِ', 'the road', 1, 'i', 0], ['مَدْرَسَةٌ', 'a school', 1, 'u', 1], ['مُعَلِّمَةٌ', 'a teacher (woman)', 1, 'u', 1], ['سَيَّارَةً', 'a car', 1, 'a', 1],
    ['شَجَرَةٍ', 'a tree', 1, 'i', 1], ['الْمَدْرَسَةِ', 'the school', 1, 'i', 1], ['الْغُرْفَةِ', 'the room', 1, 'i', 1], ['الْحَقِيبَةُ', 'the bag', 1, 'u', 1], ['بِنْتٌ', 'a girl', 1, 'u', 1]];
  var TWO = [
    ['طَالِبَانِ', 'two students', 2, 'u', 0], ['صَدِيقَيْنِ', 'two friends', 2, 'i', 0], ['الْفَرِيقَانِ', 'the two teams', 2, 'u', 0], ['مُسْلِمَيْنِ', 'two Muslims', 2, 'i', 0],
    ['مِنْشَفَتَيْنِ', 'two towels', 2, 'i', 1], ['طَالِبَتَانِ', 'two students (women)', 2, 'u', 1], ['الطَّالِبَتَيْنِ', 'the two students (women)', 2, 'i', 1], ['مُعَلِّمَتَانِ', 'two teachers (women)', 2, 'u', 1]];
  var MANY = [
    ['مُسْلِمُونَ', 'Muslims', 'm', 'u', 0], ['مُسْلِمِينَ', 'Muslims', 'm', 'i', 0], ['الْمُعَلِّمُونَ', 'the teachers', 'm', 'u', 0], ['الْمُعَلِّمِينَ', 'the teachers', 'm', 'i', 0],
    ['مُهَنْدِسُونَ', 'engineers', 'm', 'u', 0], ['السَّيَّارَاتُ', 'the cars', 'f', 'u', 1], ['الْحَافِلَاتُ', 'the buses', 'f', 'u', 1], ['مُسْلِمَاتٌ', 'Muslims (women)', 'f', 'u', 1],
    ['مُعَلِّمَاتٍ', 'teachers (women)', 'f', 'i', 1], ['الطَّالِبَاتِ', 'the students (women)', 'f', 'i', 1]];
  var PRO = [
    ['هُوَ', 'he'], ['هُمَا', 'they two'], ['هُمْ', 'they, many men'], ['هِيَ', 'she'], ['هُنَّ', 'they, many women'],
    ['أَنْتَ', 'you, one man'], ['أَنْتُمَا', 'you two'], ['أَنْتُمْ', 'you, many men'], ['أَنْتِ', 'you, one woman'], ['أَنْتُنَّ', 'you, many women'],
    ['أَنَا', 'I'], ['نَحْنُ', 'we'],
    ['هٰذَا', 'this, for a boy'], ['هٰذِهِ', 'this, for a girl'], ['ذٰلِكَ', 'that, for a boy'], ['تِلْكَ', 'that, for a girl'],
    ['هٰؤُلَاءِ', 'these people, near'], ['أُولٰئِكَ', 'those people, far']];

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ar(x) { var s = el('span', 'ar', x); s.lang = 'ar'; s.dir = 'rtl'; return s; }
  function btn(c, x, f) { var b = el('button', c, x); b.type = 'button'; b.addEventListener('click', f); return b; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function say(x) { if (window.ArabicLessons) window.ArabicLessons.say(x); }
  // Plays without being asked only when it surely can, so the “no Arabic voice” note never covers the game.
  function auto(x) {
    var synth = window.speechSynthesis;
    if ((window.ArabicWordAudio || {})[x] || (synth && synth.getVoices().some(function (v) { return /^ar/i.test(v.lang); }))) say(x);
  }
  // English text with Arabic inside it
  function mixed(tag, c, x) {
    var e = el(tag, c);
    x.split(/([\u0600-\u06FF]+(?: [\u0600-\u06FF]+)*)/).forEach(function (p, i) { if (p) e.appendChild(i % 2 ? ar(p) : document.createTextNode(p)); });
    return e;
  }

  // Says the grammar words on the buttons, one after another. A recording is used if there is one, then the device's
  // Arabic voice, then an English voice with a close spelling, so a tap is never silent.
  var CLOSE = { 'Mufrad': 'moof-rad', 'Muthannā': 'moo-than-naa', 'Jam‘': 'jamm', 'Marfū‘': 'mar-foo', 'Manṣūb': 'man-soob', 'Majrūr': 'maj-roor', 'Manṣūb or majrūr': 'man-soob, or, maj-roor',
    'Mudhakkar': 'moo-thak-kar', 'Mu’annath': 'moo-an-nath', 'Ma‘rifah': 'mah-ree-fah', 'Nakirah': 'nah-kee-rah' };
  function sayTerms(list) {
    var map = window.ArabicWordAudio || {}, parts = list.map(function (o) { return o[1]; }).join(' / '), synth = window.speechSynthesis;
    if (parts.split(' / ').every(function (x) { return map[x]; })) return say(parts);
    if (!synth) return;
    var voices = synth.getVoices();
    function pick(l) { return voices.filter(function (v) { return v.lang.toLowerCase().indexOf(l) === 0; })[0]; }
    var arabic = pick('ar'), useAr = arabic || !voices.length, v = useAr ? arabic : pick('en');   // some phones list no voices but still speak
    synth.cancel();
    list.forEach(function (o) {
      var u = new SpeechSynthesisUtterance(useAr ? o[1].replace(' / ', ' أَوْ ') : CLOSE[o[0]]);
      if (v) u.voice = v; u.lang = v ? v.lang : useAr ? 'ar-SA' : 'en-GB'; u.rate = 0.8; synth.speak(u);
    });
  }

  // Why the tapped answer does not fit, then the correct way. Shown and read aloud after a wrong answer.
  function wrongWhy(w, qi, pick, q) {
    var n = w[2], nun = n === 2 || n === 'm', half = qi === 1 && q.a === 3 && (pick === 1 || pick === 2), t;
    function name(i) { return q.o[i][1].replace(' / ', ' or '); }
    if (qi === 0) t = 'That means ' + ['one', 'exactly two', 'three or more'][pick] + '.';
    else if (qi === 1) {
      if (half) t = 'That is only half of the answer. This ending is the same for ' + name(1) + ' and ' + name(2) + '.';
      else if (nun) t = pick === 0 ? 'That needs ' + (n === 2 ? 'ا' : 'و') + ' before the ن.' : 'That needs ي before the ن.';
      else if (n === 'f') t = pick === 0 ? 'That needs ḍammah at the end.' : 'That needs kasrah at the end.';
      else t = pick === 3 ? 'A word for one has a different ending for each of these, so it cannot be both.' : 'That needs ' + ['ḍammah', 'fatḥah', 'kasrah'][pick] + ' at the end.';
    } else if (qi === 2) t = pick ? 'That means feminine, and there is no feminine sign here.' : 'That means masculine.';
    else t = pick ? 'That means indefinite, like “a” in English.' : 'That means definite, like “the” in English, and it would need الـ at the front.';
    return 'You chose ' + name(pick) + '. ' + t + ' Here is the correct way. ' + q.why + ' So it is ' + name(q.a) + '.';
  }

  var STATUS = [['Marfū‘', 'مَرْفُوع'], ['Manṣūb', 'مَنْصُوب'], ['Majrūr', 'مَجْرُور'], ['Manṣūb or majrūr', 'مَنْصُوب / مَجْرُور']];
  function questions(w) {
    var n = w[2], v = w[3], al = /^ال/.test(w[0]), nun = n === 2 || n === 'm';
    var before = v === 'i' ? 'ي' : n === 2 ? 'ا' : 'و';
    return [
      { q: 'How many?', o: [['Mufrad', 'مُفْرَد'], ['Muthannā', 'مُثَنَّى'], ['Jam‘', 'جَمْع']], a: n === 1 ? 0 : n === 2 ? 1 : 2,
        why: n === 1 ? 'There is one, and no ending for two or many.' : n === 2 ? 'It ends in ' + (v === 'u' ? 'ـَانِ' : 'ـَيْنِ') + ', so there are two.' : n === 'm' ? 'It ends in ' + (v === 'u' ? 'ـُونَ' : 'ـِينَ') + ', so there are many.' : 'It ends in ـَات, so there are many.' },
      { q: 'What is its status?', o: STATUS, a: v === 'u' ? 0 : nun || n === 'f' ? 3 : v === 'a' ? 1 : 2,
        why: nun ? 'Look at the letter before the ن. It is ' + before + '.' + (v === 'i' ? ' The sentence decides which of the two it is.' : '')
          : n === 'f' ? 'It ends in ـَات, so look at the last vowel. It is ' + (v === 'u' ? 'ḍammah.' : 'kasrah, which this plural uses for both.')
          : 'Look at the last vowel. It is ' + { u: 'ḍammah.', a: 'fatḥah.', i: 'kasrah.' }[v] },
      { q: 'Masculine or feminine?', o: [['Mudhakkar', 'مُذَكَّر'], ['Mu’annath', 'مُؤَنَّث']], a: w[4],
        why: w[0] === 'بِنْتٌ' ? 'It has no sign, but a girl is female.' : !w[4] ? 'It has no feminine sign.' : n === 1 ? 'It ends in ة.' : n === 2 ? 'There is a ت before the ending. It was ة in the singular.' : 'The ending ـَات is the feminine plural.' },
      { q: 'Definite or indefinite?', o: [['Ma‘rifah', 'مَعْرِفَة'], ['Nakirah', 'نَكِرَة']], a: al ? 0 : 1,
        why: al ? 'It has الـ at the front.' : 'It has no الـ at the front.' }];
  }

  document.addEventListener('DOMContentLoaded', function () {
    var host = document.getElementById('noun-game'), tabs = [].slice.call(document.querySelectorAll('.verb-tabs button'));
    function card() { host.innerHTML = ''; var c = el('section', 'verb-card'); host.appendChild(c); return c; }
    function head(c, left, right, part) {
      var top = el('div', 'verb-top'); top.appendChild(el('span', null, left)); top.appendChild(el('span', null, right)); c.appendChild(top);
      var bar = el('div', 'bar'), fill = el('i'); fill.style.width = part * 100 + '%'; bar.appendChild(fill); c.appendChild(bar);
    }
    // Shows the answers; calls done(right) when the learner moves on.
    function choices(c, opts, right, make, why, next, done, sound, wrong) {
      var grid = el('div', 'verb-opts noun-opts'), fb = el('div', 'verb-fb'), over = false; fb.setAttribute('aria-live', 'polite');
      opts.forEach(function (o, i) {
        var b = btn('verb-opt', null, function () {
          if (over) { ArabicExplain.stop(); if (sound) say(o); else sayTerms([o]); return; }
          over = true; var ok = i === right;
          [].forEach.call(grid.children, function (x, k) { x.classList.toggle('correct', k === right); x.classList.toggle('wrong', k === i && !ok); });
          fb.appendChild(el('b', null, ok ? 'Correct.' : sound ? 'Not quite.' : 'Not quite. It is ' + opts[right][0] + '.')); 
          var text = ok ? why : wrong(i);
          fb.appendChild(mixed('p', null, text));
          if (!ok) fb.appendChild(btn('btn small', '🔊 Hear why', function () { ArabicExplain.say(text); }));
          if (!ok) ArabicExplain.say(text); else if (sound) auto(opts[right]); else sayTerms([o]);
          var nx = btn('btn primary wide', next, function () { ArabicExplain.stop(); done(ok); }); fb.appendChild(nx); nx.focus({ preventScroll: true });
          if (nx.getBoundingClientRect().bottom > innerHeight - 70) nx.scrollIntoView({ block: 'center', behavior: 'smooth' });
        });
        make(b, o); grid.appendChild(b);
      });
      c.appendChild(grid); c.appendChild(fb);
    }
    function end(score, total, missed, again) {
      var c = card(); c.appendChild(el('h2', null, 'You got ' + score + ' of ' + total + ' first time'));
      c.appendChild(el('p', null, missed.length ? 'You worked through these until they were right. Tap one to hear it again.' : 'Every answer was right the first time. Well done!'));
      if (missed.length) {
        var l = el('div', 'verb-forms');
        missed.forEach(function (w) {
          var r = el('div', 'verb-row'), left = el('div', 'verb-who'); left.appendChild(el('b', null, w[1])); r.appendChild(left);
          var b = btn('verb-form', null, function () { say(w[0]); }); b.setAttribute('aria-label', 'Hear ' + w[0]); b.appendChild(ar(w[0])); r.appendChild(b); l.appendChild(r);
        });
        c.appendChild(l);
      }
      c.appendChild(btn('btn primary wide', 'Play again', again));
    }

    function nouns() {
      var queue = shuffle(shuffle(ONE).slice(0, 3).concat(shuffle(TWO).slice(0, 2), shuffle(MANY).slice(0, 3)));
      var total = queue.length, met = 0, learnt = 0, score = 0, missed = [];
      queue = queue.map(function (w) { return { w: w, todo: [0, 1, 2, 3] }; });
      function word() {
        if (!queue.length) return end(score, total, missed, nouns);
        var item = queue.shift(), w = item.w, qs = questions(w), todo = item.todo, wrong = [], k = 0, seen = missed.indexOf(w) > -1;
        if (!seen) met++;
        (function ask() {
          var q = qs[todo[k]], c = card();
          head(c, seen ? 'Once more' : 'Noun ' + met + ' of ' + total, 'Question ' + (k + 1) + ' of ' + todo.length, learnt / total);
          var h = el('div', 'verb-q'), b = btn('noun-word', null, function () { say(w[0]); }); b.setAttribute('aria-label', 'Hear ' + w[0]);
          b.appendChild(ar(w[0])); b.appendChild(el('span', 'ic i-sound')); h.appendChild(b); h.appendChild(el('p', null, w[1])); c.appendChild(h);
          var want = el('div', 'verb-want'); want.appendChild(el('b', null, q.q)); c.appendChild(want);
          c.appendChild(el('p', 'small-note noun-tip', 'Tap an answer to hear its name. After you answer, tap any of them to hear it again.'));
          choices(c, q.o, q.a, function (x, o) { x.appendChild(el('b', null, o[0])); x.appendChild(ar(o[1])); }, q.why, k < todo.length - 1 ? 'Next question' : 'Next', function (ok) {
            if (!ok) wrong.push(todo[k]);
            window.scrollTo(0, 0);
            if (++k < todo.length) return ask();
            if (!wrong.length) { learnt++; if (!seen) score++; } else { if (!seen) missed.push(w); queue.push({ w: w, todo: wrong }); }
            word();
          }, false, function (i) { return wrongWhy(w, todo[k], i, q); });
        })();
        auto(w[0]);
      }
      word();
    }

    function pronouns() {
      var queue = shuffle(PRO), total = queue.length, learnt = 0, score = 0, missed = [];
      (function ask() {
        if (!queue.length) return end(score, total, missed, pronouns);
        var w = queue.shift(), seen = missed.indexOf(w) > -1, c = card();
        head(c, seen ? 'Once more' : 'Pronouns and pointing words', learnt + ' of ' + total + ' learnt', learnt / total);
        var h = el('div', 'verb-q'); h.appendChild(el('h2', null, w[1])); h.appendChild(el('p', null, 'Which word is it?')); c.appendChild(h);
        // the wrong answers come from the same group: pronouns with pronouns, pointing words with pointing words
        var at = PRO.indexOf(w), pool = at < 12 ? PRO.slice(0, 12) : PRO.slice(12);
        var opts = shuffle([w].concat(shuffle(pool.filter(function (x) { return x !== w; })).slice(0, 3))).map(function (x) { return x[0]; });
        choices(c, opts, opts.indexOf(w[0]), function (x, o) { x.appendChild(ar(o)); }, w[0] + ' is “' + w[1] + '”.', 'Next', function (ok) {
          if (ok) { learnt++; if (!seen) score++; } else { if (!seen) missed.push(w); queue.push(w); }
          window.scrollTo(0, 0); ask();
        }, true, function (i) {
          var got = PRO.filter(function (x) { return x[0] === opts[i]; })[0];
          return 'You chose ' + got[0] + '. That means “' + got[1] + '”. But we need “' + w[1] + '”. The correct word is ' + w[0] + '.';
        });
      })();
    }

    function show(t) { tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === t)); }); (t === 'pronouns' ? pronouns : nouns)(); }
    tabs.forEach(function (b) { b.addEventListener('click', function () { ArabicExplain.stop(); history.replaceState(null, '', '#' + b.dataset.tab); show(b.dataset.tab); }); });
    show(location.hash === '#pronouns' ? 'pronouns' : 'nouns');
  });
})();
