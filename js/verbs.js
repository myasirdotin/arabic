/* Verbs: practise the forms of each verb first, then test yourself. The verbs are in quiz/data/verb.json
   (made by tools/make-verbs.mjs): 13 persons in the past and the present, five in the command. */
(function () {
  'use strict';
  var P = [
    ['he', 'هُوَ'], ['they two (m.)', 'هُمَا'], ['they (m.)', 'هُمْ'], ['she', 'هِيَ'], ['they two (f.)', 'هُمَا'], ['they (f.)', 'هُنَّ'],
    ['you (m.)', 'أَنْتَ'], ['you two', 'أَنْتُمَا'], ['you all (m.)', 'أَنْتُمْ'], ['you (f.)', 'أَنْتِ'], ['you all (f.)', 'أَنْتُنَّ'], ['I', 'أَنَا'], ['we', 'نَحْنُ']
  ];
  var T = [['past', 'Past', 'الْمَاضِي'], ['present', 'Present', 'الْمُضَارِعُ'], ['imperative', 'Command', 'الْأَمْرُ']];
  var RULES = {
    sound_verb_general: 'A regular verb: the three root letters stay the same and only the endings and beginnings change.',
    hollow_verb_past_present: 'The middle root letter is weak, so it often changes or drops out, as in قُلْتُ from قَالَ.',
    hamzated_first: 'Starts with hamzah. “I” in the present is written with آ, as in آكُلُ. The commands of أَكَلَ, أَخَذَ and أَمَرَ drop the hamzah.',
    hamzated_last: 'Ends in hamzah. The pattern is regular; only the seat of the hamzah changes with the vowel around it.',
    assimilated: 'Starts with و. It is regular in the past, and the و drops out in the present and the command, as in يَصِلُ from وَصَلَ.'
  };
  var COUNT = 14, SECONDS = 60, BEST = 'arabicQuiz_bestScore', TOTAL = 'arabicQuiz_totalQuizzes';
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function ar(text, cls) { var s = el('span', 'ar' + (cls ? ' ' + cls : ''), text); s.lang = 'ar'; s.dir = 'rtl'; return s; }
  function ur(text) { var s = el('span', 'ur', text); s.lang = 'ur'; s.dir = 'rtl'; return s; }
  // Arabic inside an English sentence keeps its own lettering.
  function mixed(tag, cls, text) {
    var x = el(tag, cls);
    text.split(/([\u0600-\u06FF]+)/).forEach(function (t) { if (/[\u0600-\u06FF]/.test(t)) x.appendChild(ar(t)); else if (t) x.appendChild(document.createTextNode(t)); });
    return x;
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function plain(s) { return (s || '').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').trim(); }
  function num(k) { try { return parseInt(localStorage.getItem(k), 10) || 0; } catch (e) { return 0; } }
  function put(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) { /* private window */ } }

  document.addEventListener('DOMContentLoaded', function () {
    var host = document.getElementById('verbs'); if (!host) return;
    var A = window.ArabicLessons, tabs = [].slice.call(document.querySelectorAll('.verb-tabs button')), data = {}, names = [];
    var tense = 'past', cover = false, query = '', timed = false, timer = null;
    function say(w) { if (A) A.say(w); }
    function clear() { clearInterval(timer); timer = null; host.textContent = ''; }
    function tab(name) { tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === name)); }); }
    function go(hash) { if (location.hash === hash) route(); else location.hash = hash; window.scrollTo(0, 0); }

    /* ---------- practise: the list of verbs ---------- */
    function list() {
      tab('practise'); clear();
      var box = el('div', 'filters'), q = el('input'); q.type = 'search'; q.value = query;
      q.placeholder = 'Search: write, go, كَتَبَ'; q.setAttribute('aria-label', 'Search verbs'); box.appendChild(q);
      var grid = el('div', 'verb-grid'), none = el('p', 'empty', 'No verb matches. Try a shorter word.');
      function paint() {
        query = q.value; grid.textContent = '';
        var w = plain(query);
        names.forEach(function (v, i) {
          var d = data[v];
          if (w && plain(v + ' ' + d.meaning_en + ' ' + (d.meaning_ur || '')).indexOf(w) < 0) return;
          var b = btn('verb-tile', null, function () { go('#verb-' + (i + 1)); });
          b.appendChild(ar(v)); b.appendChild(el('b', null, d.meaning_en));
          if (d.meaning_ur) b.appendChild(ur(d.meaning_ur));
          grid.appendChild(b);
        });
        none.hidden = !!grid.children.length;
      }
      q.addEventListener('input', paint);
      host.appendChild(el('p', 'lead', 'Choose a verb. Learn its forms, then hide them and try to remember.'));
      host.appendChild(box); host.appendChild(grid); host.appendChild(none); paint();
    }

    /* ---------- practise: one verb ---------- */
    function verb(i) {
      tab('practise'); clear();
      var v = names[i], d = data[v];
      host.appendChild(btn('link-btn', '← All verbs', function () { go('#practise'); }));
      var head = el('div', 'verb-head'), t = el('div');
      t.appendChild(el('h2', null, d.meaning_en)); if (d.meaning_ur) t.appendChild(ur(d.meaning_ur));
      head.appendChild(t); head.appendChild(ar(v)); host.appendChild(head);
      var seg = el('div', 'seg verb-seg'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Tense');
      T.forEach(function (x) {
        var b = btn(null, null, function () { tense = x[0]; verb(i); });
        b.appendChild(el('b', null, x[1])); b.appendChild(ar(x[2])); b.setAttribute('aria-pressed', String(tense === x[0])); seg.appendChild(b);
      });
      host.appendChild(seg);
      var lab = el('label', 'verb-cover'), c = el('input'); c.type = 'checkbox'; c.checked = cover;
      c.addEventListener('change', function () { cover = c.checked; verb(i); });
      lab.appendChild(c); lab.appendChild(document.createTextNode(' Hide the answers, then tap to check')); host.appendChild(lab);
      var forms = el('div', 'verb-forms');
      (d[tense] || []).forEach(function (f, k) {
        if (!f) return;
        var r = el('div', 'verb-row'), left = el('div', 'verb-who'); left.appendChild(el('b', null, P[k][0])); left.appendChild(ar(P[k][1])); r.appendChild(left);
        var b = btn('verb-form' + (cover ? ' covered' : ''), null, function () { b.classList.remove('covered'); b.setAttribute('aria-label', 'Hear ' + f); say(f); });
        b.setAttribute('aria-label', cover ? 'Show the answer' : 'Hear ' + f); b.appendChild(ar(f)); r.appendChild(b); forms.appendChild(r);
      });
      host.appendChild(forms);
      if (RULES[d.rule_key]) host.appendChild(mixed('p', 'note', RULES[d.rule_key]));
      var acts = el('div', 'verb-acts');
      acts.appendChild(btn('btn', 'Next verb', function () { go('#verb-' + ((i + 1) % names.length + 1)); }));
      acts.appendChild(btn('btn primary', 'Test me on this verb', function () { test([v]); }));
      host.appendChild(acts);
    }

    /* ---------- test ---------- */
    function testStart() {
      tab('test'); clear();
      var c = el('section', 'verb-card');
      c.appendChild(el('h2', null, 'Test yourself'));
      c.appendChild(el('p', null, COUNT + ' questions from ' + names.length + ' verbs. Choose the right form for each person.'));
      if (num(TOTAL)) c.appendChild(el('p', 'verb-best', 'Best score: ' + num(BEST) + ' of ' + COUNT + ' · tests done: ' + num(TOTAL)));
      var lab = el('label', 'verb-cover'), t = el('input'); t.type = 'checkbox'; t.checked = timed;
      t.addEventListener('change', function () { timed = t.checked; });
      lab.appendChild(t); lab.appendChild(document.createTextNode(' Use a timer: ' + SECONDS + ' seconds for each question')); c.appendChild(lab);
      c.appendChild(btn('btn primary wide', 'Start the test', function () { test(names); }));
      c.appendChild(btn('btn wide', 'Practise first', function () { go('#practise'); }));
      host.appendChild(c);
    }
    function test(from) {
      tab('test');
      var all = [], one = from.length === 1;
      from.forEach(function (v) { T.forEach(function (t) { (data[v][t[0]] || []).forEach(function (f, k) { if (f) all.push({ v: v, t: t, k: k, f: f }); }); }); });
      var qs = shuffle(all).slice(0, one ? 10 : COUNT), n = 0, score = 0, missed = [];
      function ask() {
        clear();
        var q = qs[n], d = data[q.v], done = false, c = el('section', 'verb-card');
        var top = el('div', 'verb-top'), clock = el('span', 'verb-clock'); top.appendChild(el('span', null, 'Question ' + (n + 1) + ' of ' + qs.length)); top.appendChild(clock); c.appendChild(top);
        var bar = el('div', 'bar'), fill = el('i'); fill.style.width = (n / qs.length * 100) + '%'; bar.appendChild(fill); c.appendChild(bar);
        var h = el('div', 'verb-q'); h.appendChild(ar(q.v)); h.appendChild(el('p', null, d.meaning_en)); c.appendChild(h);
        var want = el('div', 'verb-want'); want.appendChild(el('span', 'chip beginner', q.t[1]));
        var who = el('b', null, P[q.k][0] + ' '); who.appendChild(ar(P[q.k][1])); want.appendChild(who); c.appendChild(want);
        var opts = [q.f], pool = shuffle((d[q.t[0]] || []).filter(Boolean).slice());
        pool.forEach(function (f) { if (opts.length < 4 && opts.indexOf(f) < 0) opts.push(f); });
        var grid = el('div', 'verb-opts'), fb = el('div', 'verb-fb'); fb.setAttribute('aria-live', 'polite');
        function mark(f) {
          if (done) return; done = true; clearInterval(timer);
          [].forEach.call(grid.children, function (b) { b.classList.toggle('correct', b.dataset.f === q.f); b.classList.toggle('wrong', b.dataset.f === f && f !== q.f); });
          if (f === q.f) { score++; fb.appendChild(el('b', null, 'Correct.')); }
          else { missed.push(q); fb.appendChild(mixed('b', null, (f ? 'Not quite. ' : 'Time is up. ') + 'It is ' + q.f + '.')); if (RULES[d.rule_key]) fb.appendChild(mixed('p', null, RULES[d.rule_key])); }
          say(q.f);
          var nx = btn('btn primary wide', n === qs.length - 1 ? 'See my score' : 'Next question', function () { n++; if (n < qs.length) ask(); else end(); window.scrollTo(0, 0); });
          fb.appendChild(nx); nx.focus({ preventScroll: true });
          if (nx.getBoundingClientRect().bottom > innerHeight - 70) nx.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
        shuffle(opts).forEach(function (f) { var b = btn('verb-opt', null, function () { if (done) say(f); else mark(f); }); b.dataset.f = f; b.appendChild(ar(f)); grid.appendChild(b); });
        c.appendChild(grid); c.appendChild(fb); host.appendChild(c);
        if (timed) { var left = SECONDS; clock.textContent = left + 's'; timer = setInterval(function () { left--; clock.textContent = left + 's'; if (left <= 0) mark(null); }, 1000); }
      }
      function end() {
        clear();
        if (!one) { put(TOTAL, num(TOTAL) + 1); if (score > num(BEST)) put(BEST, score); }
        var c = el('section', 'verb-card'); c.appendChild(el('h2', null, 'You got ' + score + ' of ' + qs.length));
        c.appendChild(el('p', null, score === qs.length ? 'Every answer was right. Well done!' : score >= qs.length * 0.6 ? 'Good work. Look at these again:' : 'Practise a little more, then try again. Look at these:'));
        if (missed.length) {
          var l = el('div', 'verb-forms');
          missed.forEach(function (q) {
            var r = el('div', 'verb-row'), left = el('div', 'verb-who'); left.appendChild(el('b', null, data[q.v].meaning_en)); left.appendChild(el('small', null, q.t[1] + ' · ' + P[q.k][0])); r.appendChild(left);
            var b = btn('verb-form', null, function () { say(q.f); }); b.setAttribute('aria-label', 'Hear ' + q.f); b.appendChild(ar(q.f)); r.appendChild(b); l.appendChild(r);
          });
          c.appendChild(l);
        }
        c.appendChild(btn('btn primary wide', 'Try again', function () { test(from); }));
        var pv = missed.length ? missed[0].v : from[0];
        c.appendChild(btn('btn wide', missed.length || one ? 'Practise “' + data[pv].meaning_en + '”' : 'Back to the verbs', function () { go(missed.length || one ? '#verb-' + (names.indexOf(pv) + 1) : '#practise'); }));
        host.appendChild(c);
      }
      ask();
    }

    function route() {
      var m = /^#verb-(\d+)$/.exec(location.hash);
      if (m && names[m[1] - 1]) verb(m[1] - 1); else if (location.hash === '#test') testStart(); else list();
    }
    tabs.forEach(function (b) { b.addEventListener('click', function () { go('#' + b.dataset.tab); }); });
    window.addEventListener('hashchange', route);
    fetch('quiz/data/verb.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { data = d; names = Object.keys(d); route(); })
      .catch(function () { host.textContent = 'The verbs could not be loaded. Check your connection and open the page again.'; });
  });
})();
