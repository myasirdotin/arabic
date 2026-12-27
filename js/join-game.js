/* The joining game (join-game.html). Level 1: join the right ending to a word. Level 2: put the words of a story sentence in order.
   A wrong answer is explained in writing and aloud (js/explain-voice.js), and comes back until it is right. */
document.addEventListener('DOMContentLoaded', function () {
  // Nouns for people that take all the regular endings.
  var NOUNS = [['مُسْلِم', 'Muslim'], ['مُؤْمِن', 'believer'], ['مُعَلِّم', 'teacher'], ['مُهَنْدِس', 'engineer'], ['لَاعِب', 'player'], ['مُسَافِر', 'traveller'], ['مُمَرِّض', 'nurse'], ['خَبَّاز', 'baker']];
  // who, how many, is it for women, and the endings for marfū‘, manṣūb, majrūr
  var KINDS = [
    { who: 'one man', n: 1, f: 0, e: ['ـٌ', 'ـًا', 'ـٍ'] }, { who: 'one woman', n: 1, f: 1, e: ['ـَةٌ', 'ـَةً', 'ـَةٍ'] },
    { who: 'two men', n: 2, f: 0, e: ['ـَانِ', 'ـَيْنِ', 'ـَيْنِ'] }, { who: 'two women', n: 2, f: 1, e: ['ـَتَانِ', 'ـَتَيْنِ', 'ـَتَيْنِ'] },
    { who: 'many men', n: 3, f: 0, e: ['ـُونَ', 'ـِينَ', 'ـِينَ'] }, { who: 'many women', n: 3, f: 1, e: ['ـَاتٌ', 'ـَاتٍ', 'ـَاتٍ'] }];
  var FRAMES = [
    { ar: ['جَاءَ', 'جَاءَتْ'], en: 'came', why: 'Whoever came is the doer, so the noun is مَرْفُوع.' },
    { ar: ['رَأَيْتُ', 'رَأَيْتُ'], en: 'I saw', why: 'Whoever I saw is the object, so the noun is مَنْصُوب.' },
    { ar: ['مَعَ', 'مَعَ'], en: 'with', why: 'After مَعَ, which means with, the noun is مَجْرُور.' }];
  // sentence, meaning, recording, from, to, how it is built
  var S1 = 'audio/s1.mp3?v=3', S2 = 'audio/s2.mp3?v=3', S3 = 'audio/s3.mp3?v=3', S4 = 'audio/s4.mp3?v=3', S5 = 'audio/s5.mp3?v=3', S6 = 'audio/s6.mp3?v=1', S11 = 'audio/s11.mp3?v=1';
  var LINES = [
    ['ضَحِكَ الْأَسَدُ وَتَرَكَهُ', 'The lion laughed and let him go.', S1, 23.84, 26.08, 'Start with the verb, ضَحِكَ, laughed. Then who did it, الْأَسَدُ, the lion. The word with “and” comes last, وَتَرَكَهُ.'],
    ['صَاحَ الْأَسَدُ بِصَوْتٍ عَالٍ', 'The lion cried out in a loud voice.', S1, 37.08, 39.52, 'Start with the verb, صَاحَ, cried out. Then who did it, الْأَسَدُ, the lion. Then how, بِصَوْتٍ, with a voice. The describing word follows its noun, عَالٍ, loud.'],
    ['خَجِلَ جُحَا مِنْ كَلَامِهِمْ', 'Juha was embarrassed by their words.', S4, 19.84, 21.96, 'Start with the verb, خَجِلَ, was embarrassed. Then who, جُحَا, Juha. Then what caused it, مِنْ كَلَامِهِمْ, by their words.'],
    ['فَهِمَ سَامِي كَلَامَ الْمُدَرِّبِ', 'Sami understood the coach’s words.', S5, 31.88, 34.04, 'Start with the verb, فَهِمَ, understood. Then who, سَامِي, Sami. Then what he understood, كَلَامَ, the words. The owner follows the thing owned, الْمُدَرِّبِ, of the coach.'],
    ['جَاءَ الْعَامِلُ وَأَصْلَحَ الْمُكَيِّفَ', 'The worker came and fixed the air conditioner.', S11, 63.04, 65.64, 'Start with the verb, جَاءَ, came. Then who, الْعَامِلُ, the worker. Then the second verb, وَأَصْلَحَ, and fixed. Then what he fixed, الْمُكَيِّفَ.'],
    ['تَرَكَ النَّاسُ أَعْمَالَهُمْ لِيُسَاعِدُوهُ', 'The people left their work to help him.', S3, 11.68, 14.68, 'Start with the verb, تَرَكَ, left. Then who, النَّاسُ, the people. Then what they left, أَعْمَالَهُمْ, their work. The reason comes last, لِيُسَاعِدُوهُ, to help him.'],
    ['نَامَ الْأَرْنَبُ تَحْتَ شَجَرَةٍ كَبِيرَةٍ', 'The rabbit slept under a big tree.', S6, 32.88, 35.92, 'Start with the verb, نَامَ, slept. Then who, الْأَرْنَبُ, the rabbit. Then where, تَحْتَ شَجَرَةٍ, under a tree. The describing word follows its noun, كَبِيرَةٍ, big.'],
    ['طَارَ الْغُرَابُ فَوْقَ الْأَشْجَارِ وَالْبُيُوتِ', 'The crow flew over the trees and the houses.', S2, 4.347, 7.4, 'Start with the verb, طَارَ, flew. Then who, الْغُرَابُ, the crow. Then where, فَوْقَ الْأَشْجَارِ, over the trees. Then وَالْبُيُوتِ, and the houses.'],
    ['فَرِحَ الْغُرَابُ وَنَزَلَ إِلَى الْجَرَّةِ', 'The crow was glad and came down to the jar.', S2, 16.44, 19.08, 'Start with the verb, فَرِحَ, was glad. Then who, الْغُرَابُ, the crow. Then the second verb, وَنَزَلَ, and came down. Then where, إِلَى الْجَرَّةِ, to the jar.'],
    ['غَضِبَ النَّاسُ وَرَجَعُوا إِلَى الْقَرْيَةِ', 'The people were angry and went back to the village.', S3, 22.16, 24.987, 'Start with the verb, غَضِبَ, were angry. Then who, النَّاسُ, the people. Then the second verb, وَرَجَعُوا, and went back. Then where, إِلَى الْقَرْيَةِ, to the village.'],
    ['وَقَفَ جُحَا وَنَظَرَ إِلَى ابْنِهِ', 'Juha stopped and looked at his son.', S4, 43, 45.467, 'Start with the verb, وَقَفَ, stopped. Then who, جُحَا, Juha. Then the second verb, وَنَظَرَ, and looked. Then at whom, إِلَى ابْنِهِ, at his son.'],
    ['كَانَ أَسَدٌ نَائِمًا فِي الْغَابَةِ', 'A lion was sleeping in the forest.', S1, 0, 2.667, 'Start with كَانَ, was. Then who, أَسَدٌ, a lion. Then what he was, نَائِمًا, sleeping. Then where, فِي الْغَابَةِ, in the forest.'],
    ['شَكَرَ الْفَأْرُ الْأَسَدَ وَرَجَعَ إِلَى بَيْتِهِ', 'The mouse thanked the lion and went back to his home.', S1, 26.08, 29.24, 'Start with the verb, شَكَرَ, thanked. The doer has ḍammah, الْفَأْرُ, the mouse. The one he thanked has fatḥah, الْأَسَدَ, the lion. Then وَرَجَعَ إِلَى بَيْتِهِ, and went back to his home.']];

  var host = document.getElementById('join-game'), tabs = [].slice.call(document.querySelectorAll('.verb-tabs button')), clip = null;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ar(x, c) { var s = el('span', 'ar' + (c ? ' ' + c : ''), x); s.lang = 'ar'; s.dir = 'rtl'; return s; }
  function btn(c, x, f) { var b = el('button', c, x); b.type = 'button'; b.addEventListener('click', f); return b; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mixed(tag, c, x) { var e = el(tag, c); x.split(/([\u0600-\u06FF]+(?: [\u0600-\u06FF]+)*)/).forEach(function (p, i) { if (p) e.appendChild(i % 2 ? ar(p) : document.createTextNode(p)); }); return e; }
  function quiet() { ArabicExplain.stop(); if (clip) { clip.pause(); clip = null; } }
  function card() { quiet(); host.textContent = ''; var c = el('section', 'verb-card'); host.appendChild(c); return c; }
  function head(c, left, right, part) {
    var t = el('div', 'verb-top'); t.appendChild(el('span', null, left)); t.appendChild(el('span', null, right)); c.appendChild(t);
    var b = el('div', 'bar'), i = el('i'); i.style.width = part * 100 + '%'; b.appendChild(i); c.appendChild(b);
  }
  function hinter(c, text) {
    var p = mixed('p', 'note game-hint', text), b = btn('btn wide', 'Hint', function () { p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); });
    p.hidden = true; b.setAttribute('aria-expanded', 'false'); c.appendChild(b); c.appendChild(p);
    return function () { b.remove(); p.remove(); };
  }
  function hear(text) { return btn('btn small', '🔊 Hear why', function () { quiet(); ArabicExplain.say(text); }); }
  function show(b) { b.focus({ preventScroll: true }); if (b.getBoundingClientRect().bottom > innerHeight - 70) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  function end(score, total, again, other) {
    var c = card(); c.appendChild(el('h2', null, 'You got ' + score + ' of ' + total + ' first time'));
    c.appendChild(el('p', null, score === total ? 'Every one was right the first time. Well done!' : 'You kept going until they were all right. That is how it sticks.'));
    c.appendChild(btn('btn primary wide', 'Play again', again)); c.appendChild(btn('btn wide', other[0], function () { go(other[1]); }));
  }
  // Plays one sentence of the story recording.
  function play(l) {
    quiet(); var a = clip = new Audio(l[2]);
    a.muted = l[3] > 0;                                     // silent until it has jumped to this sentence
    a.addEventListener('loadedmetadata', function () { if (l[3] > 0) a.currentTime = l[3]; });
    a.addEventListener('seeked', function () {
      if (Math.abs(a.currentTime - l[3]) < 1) { a.muted = false; return; }
      a.pause(); if (clip === a && window.ArabicLessons) ArabicLessons.say(l[0].split(' ').join(' / '));   // it could not jump: say the recorded words one by one
    });
    a.addEventListener('timeupdate', function () { if (a.currentTime >= l[4] - 0.05) a.pause(); });
    var p = a.play(); if (p) p.catch(function () {});
  }

  /* ---------- level 1: join the ending ---------- */
  function words() {
    var all = []; KINDS.forEach(function (k, i) { [0, 1, 2].forEach(function (s) { if (k.n > 1 || s < 2 || i % 2) all.push([i, s]); }); });
    var hard = shuffle(all.filter(function (x) { return x[0] > 1; })).slice(0, 7), easy = shuffle(all.filter(function (x) { return x[0] < 2; })).slice(0, 3);
    var nouns = shuffle(NOUNS), queue = easy.concat(hard).map(function (x, i) { return { k: x[0], s: x[1], w: nouns[i % nouns.length] }; });
    var total = queue.length, learnt = 0, score = 0;
    (function ask() {
      if (!queue.length) return end(score, total, words, ['Next: build the sentence', 'sentences']);
      var q = queue.shift(), k = KINDS[q.k], fr = FRAMES[q.s], right = k.e[q.s], word = q.w[0] + right.slice(1), frame = fr.ar[k.f], over = false;
      var c = card(); head(c, q.again ? 'Once more' : 'Join the word', learnt + ' of ' + total + ' joined', learnt / total);
      c.appendChild(el('p', 'join-ask', k.who.replace(/ (man|men|woman|women)$/, '') + ' ' + q.w[1] + (k.n > 1 ? 's' : '') + ' (' + k.who.split(' ')[1] + ')'));
      var line = el('p', 'join-line'); line.lang = 'ar'; line.dir = 'rtl';
      line.appendChild(ar(frame + ' ')); var box = el('span', 'join-word'); box.appendChild(ar(q.w[0], 'join-stem')); var slot = el('span', 'join-slot'); box.appendChild(slot); line.appendChild(box); c.appendChild(line);
      c.appendChild(mixed('p', 'join-frame', frame + ' means “' + fr.en + '”. Tap the ending that joins on.'));
      // the same people in another status, and other people in the same status
      var pool = k.e.concat(shuffle(KINDS.filter(function (x) { return x !== k; })).map(function (x) { return x.e[q.s]; }), KINDS[q.k ^ 1].e), opts = [right];
      pool.forEach(function (e) { if (opts.length < 6 && opts.indexOf(e) < 0) opts.push(e); });
      var grid = el('div', 'verb-opts join-ends'), fb = el('div', 'verb-fb'), unhint; fb.setAttribute('aria-live', 'polite');
      shuffle(opts).forEach(function (e) {
        var b = btn('verb-opt', null, function () {
          if (over) return; over = true; unhint(); var ok = e === right, text;
          [].forEach.call(grid.children, function (x) { x.classList.toggle('correct', x.dataset.e === right); x.classList.toggle('wrong', x === b && !ok); x.disabled = true; });
          slot.replaceWith(); box.textContent = ''; var full = ar(word, 'join-done'); box.appendChild(full);
          if (ok) { learnt++; if (!q.again) score++; text = right + ' is for ' + k.who + '. ' + fr.why; ArabicExplain.say([frame + ' ' + word]); }
          else {
            var got = KINDS.filter(function (x) { return x.e.indexOf(e) > -1; })[0];
            text = 'You chose ' + e + '. ' + (got === k ? 'That is for ' + k.who + ', which is right, but the status is not. ' : 'That is for ' + got.who + ', but here we need ' + k.who + '. ') + fr.why + ' So we join ' + right + ', and the word is ' + word + '.';
            queue.push({ k: q.k, s: q.s, w: q.w, again: true }); ArabicExplain.say(text);
          }
          fb.appendChild(el('b', null, ok ? 'Joined!' : 'Not quite.')); fb.appendChild(mixed('p', null, text)); fb.appendChild(hear(text));
          var nx = btn('btn primary wide', queue.length ? 'Next word' : 'See my score', function () { ask(); window.scrollTo(0, 0); }); fb.appendChild(nx); show(nx);
        });
        b.dataset.e = e; b.appendChild(ar(e)); grid.appendChild(b);
      });
      c.appendChild(grid); c.appendChild(fb);
      unhint = hinter(c, 'First ask how many: ' + k.who + '. Then ask the status. ' + fr.why);
    })();
  }

  /* ---------- level 2: build the sentence ---------- */
  function sentences() {
    var list = shuffle(LINES).slice(0, 8).sort(function (a, b) { return a[0].split(' ').length - b[0].split(' ').length; }), at = 0, score = 0;
    (function ask() {
      if (at >= list.length) return end(score, list.length, sentences, ['Back to joining words', 'words']);
      var l = list[at], goal = l[0].split(' '), put = [], clean = true, done = false;
      var c = card(); head(c, 'Build the sentence', (at + 1) + ' of ' + list.length, at / list.length);
      c.appendChild(el('p', 'join-ask', l[1])); c.appendChild(el('p', 'join-frame', 'Tap the words in order, starting from the right. Tap a placed word to take it back.'));
      var row = el('div', 'join-row'), tray = el('div', 'join-tray'), fb = el('div', 'verb-fb'), unhint; row.dir = tray.dir = 'rtl'; fb.setAttribute('aria-live', 'polite');
      var mix; do { mix = shuffle(goal); } while (mix.join(' ') === l[0]);
      var tiles = mix.map(function (w) {
        var b = btn('verb-opt join-tile', null, function () {
          if (done) return; quiet();
          if (put.indexOf(b) > -1) { put.splice(put.indexOf(b), 1); tray.appendChild(b); return; }
          put.push(b); row.appendChild(b); b.classList.remove('wrong');
          if (put.length === goal.length) return check();
          if (window.ArabicLessons) ArabicLessons.say(w);
        });
        b.dataset.w = w; b.appendChild(ar(w)); return b;
      });
      tiles.forEach(function (b) { tray.appendChild(b); });
      function check() {
        var i = 0; while (i < goal.length && put[i].dataset.w === goal[i]) i++;
        fb.textContent = '';
        if (i === goal.length) {
          done = true; if (clean) score++; unhint(); tray.remove(); tiles.forEach(function (b) { b.classList.add('correct'); });
          play(l); fb.appendChild(el('b', null, 'That is the sentence!')); fb.appendChild(mixed('p', null, l[5]));
          fb.appendChild(btn('btn small', '🔊 Hear the sentence', function () { play(l); })); fb.appendChild(document.createTextNode(' ')); fb.appendChild(hear(l[5]));
          var nx = btn('btn primary wide', at === list.length - 1 ? 'See my score' : 'Next sentence', function () { at++; ask(); window.scrollTo(0, 0); }); fb.appendChild(nx); show(nx);
          return;
        }
        // keep the words that are already right and send the others back
        clean = false; put.splice(i).forEach(function (b) { b.classList.add('wrong'); tray.appendChild(b); });
        var text = (i ? 'The first ' + (i === 1 ? 'word is' : i + ' words are') + ' right. ' : '') + 'Here is how the sentence is built. ' + l[5];
        fb.appendChild(el('b', null, 'Not quite. Try the rest again.')); fb.appendChild(mixed('p', null, text)); fb.appendChild(hear(text)); ArabicExplain.say(text);
      }
      c.appendChild(row); c.appendChild(tray); c.appendChild(fb);
      unhint = hinter(c, 'Arabic stories usually begin with the verb. Then comes who did it, and then the rest. The first word here is ' + goal[0] + '.');
    })();
  }

  function level(t) { tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === t)); }); (t === 'sentences' ? sentences : words)(); }
  function go(t) { history.replaceState(null, '', '#' + t); level(t); window.scrollTo(0, 0); }
  tabs.forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.tab); }); });
  level(location.hash === '#sentences' ? 'sentences' : 'words');
});
