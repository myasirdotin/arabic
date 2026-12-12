/* Arabic Lessons — shared site behaviour: navigation, progress, quizzes, audio. */
(function () {
  'use strict';

  var LESSONS = [
    { n: 1,  file: '01_noun.html',               title: 'Nouns',                    ar: 'الاِسْم',                  level: 'beginner',     desc: 'What counts as a noun, and the four properties every noun carries.' },
    { n: 2,  file: '02_gender.html',             title: 'Gender',                   ar: 'المُذَكَّر وَالمُؤَنَّث',   level: 'beginner',     desc: 'Masculine and feminine nouns, and the three signs of the feminine.' },
    { n: 3,  file: '03_number.html',             title: 'Number',                   ar: 'المُفْرَد وَالمُثَنَّى وَالجَمْع', level: 'beginner', desc: 'Singular, dual and plural, with sound and broken plurals.' },
    { n: 4,  file: '04_irab.html',               title: 'I‘rāb: Case Endings',      ar: 'الإِعْرَاب',               level: 'beginner',     desc: 'Raf‘, naṣb and jarr: how endings show a word’s role.' },
    { n: 5,  file: '05_definite.html',           title: 'Definiteness',             ar: 'المَعْرِفَة وَالنَّكِرَة',  level: 'beginner',     desc: 'The article ال, tanwīn, and sun and moon letters.' },
    { n: 6,  file: '06_adjectives.html',         title: 'Adjectives',               ar: 'الصِّفَة',                 level: 'intermediate', desc: 'How an adjective follows and matches its noun in four ways.' },
    { n: 7,  file: '07_possession.html',         title: 'Possession (Iḍāfah)',      ar: 'الإِضَافَة',               level: 'intermediate', desc: 'Joining two nouns to say “the X of Y”.' },
    { n: 8,  file: '08_demonstratives.html',     title: 'Demonstratives',           ar: 'أَسْمَاء الإِشَارَة',      level: 'intermediate', desc: 'This, that, these and those.' },
    { n: 9,  file: '09_pronouns.html',           title: 'Pronouns',                 ar: 'الضَّمَائِر',              level: 'intermediate', desc: 'Detached and attached pronouns for all fourteen persons.' },
    { n: 10, file: '10_verbs.html',              title: 'Verbs: An Introduction',   ar: 'الفِعْل',                  level: 'intermediate', desc: 'Roots, past, present and command.' },
    { n: 11, file: '11_verb_types.html',         title: 'Verb Types',               ar: 'أَنْوَاع الفِعْل',         level: 'advanced',     desc: 'Sound and weak verbs, transitive and intransitive.' },
    { n: 12, file: '12_advanced_verbs.html',     title: 'Verb Moods',               ar: 'إِعْرَاب المُضَارِع',      level: 'advanced',     desc: 'Indicative, subjunctive and jussive, plus the passive.' },
    { n: 13, file: '13_sentence_structure.html', title: 'Sentence Structure',       ar: 'الجُمْلَة',                level: 'advanced',     desc: 'Nominal and verbal sentences and their parts.' },
    { n: 14, file: '14_questions.html',          title: 'Questions',                ar: 'الاِسْتِفْهَام',           level: 'advanced',     desc: 'Yes/no questions and the question words.' },
    { n: 15, file: '15_negation.html',           title: 'Negation',                 ar: 'النَّفْي',                 level: 'advanced',     desc: 'لا, ما, لم, لن and ليس, and when to use each.' },
    { n: 16, file: '16_verb_doubling.html',      title: 'Verb Forms II & IV',       ar: 'فَعَّلَ وَأَفْعَلَ',        level: 'advanced',     desc: 'How doubling a letter or adding a hamzah changes a verb’s meaning.' },
    { n: 17, file: '17_advanced_sentences.html', title: 'Advanced Sentences',       ar: 'الشَّرْط وَالمَوْصُول',    level: 'advanced',     desc: 'Conditionals, relative clauses, إنّ and كان.' },
    { n: 18, file: '18_reading_practice.html',   title: 'Reading Practice',         ar: 'القِرَاءَة',               level: 'practice',     desc: 'Short graded texts with vocabulary and questions.' },
    { n: 19, file: '19_writing_practice.html',   title: 'Writing Practice',         ar: 'الكِتَابَة',               level: 'practice',     desc: 'Guided exercises from single words to a paragraph.' },
    { n: 20, file: '20_review_test.html',        title: 'Final Review Test',        ar: 'المُرَاجَعَة',             level: 'practice',     desc: 'Check everything you have learned.' }
  ];
  var PARTS = [
    { name: 'Part 1 · The Noun',           blurb: 'Start here. The five ideas behind every Arabic noun.',     from: 1,  to: 5 },
    { name: 'Part 2 · Phrases and Verbs',  blurb: 'Put nouns together, then meet the verb.',                  from: 6,  to: 10 },
    { name: 'Part 3 · Going Deeper',       blurb: 'Verb patterns and full sentences.',                        from: 11, to: 17 },
    { name: 'Part 4 · Practice',           blurb: 'Read, write and test yourself.',                           from: 18, to: 20 }
  ];
  var LEVEL = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', practice: 'Practice' };
  var KEY = 'arabic-lessons-v1';

  /* ---------- storage ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private mode */ }
  }
  var state = load();
  state.done = state.done || {};
  state.scores = state.scores || {};

  /* ---------- theme (runs before first paint) ---------- */
  var theme = state.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;

  /* ---------- analytics ---------- */
  var ga = document.createElement('script');
  ga.async = true;
  ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-E8RSVHS80Z';
  document.head.appendChild(ga);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-E8RSVHS80Z');

  /* ---------- helpers ---------- */
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function doneCount() {
    return LESSONS.filter(function (l) { return state.done[l.n]; }).length;
  }
  function startAt() { return (state.placement && state.placement.start) || 1; }
  function nextUp() {
    var i;
    for (i = startAt() - 1; i < LESSONS.length; i++) if (!state.done[LESSONS[i].n]) return LESSONS[i];
    for (i = 0; i < LESSONS.length; i++) if (!state.done[LESSONS[i].n]) return LESSONS[i];
    return LESSONS[0];
  }

  /* ---------- top bar ---------- */
  function buildTopbar(current, hasSidebar) {
    var page = location.pathname.split('/').pop() || 'index.html';
    function link(href, label, icon) {
      var cur = page === href ? ' aria-current="page"' : '';
      return '<a href="' + href + '"' + cur + '><span aria-hidden="true">' + icon + '</span><span class="label">' + label + '</span></a>';
    }
    var bar = el('header', { class: 'topbar' },
      (hasSidebar ? '<button class="icon-btn menu-btn" type="button" aria-label="Open lesson list">☰</button>' : '') +
      '<a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">ع</span><span class="brand-name">Arabic Lessons</span></a>' +
      '<nav aria-label="Main">' +
        link('index.html', 'Home', '🏠') +
        link('contents.html', 'Lessons', '📚') +
        link('listen.html', 'Listen', '🎧') +
        link('speak.html', 'Speak', '🎙') +
        '<button class="icon-btn theme-btn" type="button" aria-label="Switch between light and dark theme"></button>' +
      '</nav>');
    document.body.prepend(bar);

    var tb = bar.querySelector('.theme-btn');
    function paint() { tb.textContent = document.documentElement.dataset.theme === 'dark' ? '☀️' : '🌙'; }
    paint();
    tb.addEventListener('click', function () {
      state.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = state.theme;
      save(state); paint();
    });
    var mb = bar.querySelector('.menu-btn');
    if (mb) mb.addEventListener('click', function () { document.body.classList.toggle('menu-open'); });
  }

  /* ---------- lesson page chrome ---------- */
  function buildSidebar(current) {
    var html = '<div class="sidebar-progress"><span class="progress-text"></span><div class="bar"><span></span></div></div>';
    PARTS.forEach(function (p) {
      html += '<h4>' + p.name + '</h4>';
      LESSONS.forEach(function (l) {
        if (l.n < p.from || l.n > p.to) return;
        html += '<a href="' + l.file + '" data-n="' + l.n + '"' + (l.n === current ? ' aria-current="page"' : '') + '>' +
          '<span class="num">' + l.n + '</span><span>' + l.title + '</span></a>';
      });
    });
    return el('aside', { class: 'sidebar', 'aria-label': 'Lessons' }, html);
  }

  function paintProgress() {
    var d = doneCount(), pct = Math.round(d / LESSONS.length * 100);
    document.querySelectorAll('.progress-text').forEach(function (t) {
      t.textContent = d + ' of ' + LESSONS.length + ' lessons completed';
    });
    document.querySelectorAll('.bar > span').forEach(function (b) { b.style.width = pct + '%'; });
    document.querySelectorAll('[data-n]').forEach(function (a) {
      a.classList.toggle('done', !!state.done[a.dataset.n]);
    });
  }

  function initLesson(n) {
    var lesson = LESSONS[n - 1];
    var main = document.querySelector('main.lesson');
    if (!lesson || !main) return;
    var prev = LESSONS[n - 2], next = LESSONS[n];

    buildTopbar(n, true);
    var shell = el('div', { class: 'shell' });
    main.parentNode.insertBefore(shell, main);
    shell.appendChild(buildSidebar(n));
    shell.appendChild(main);
    var scrim = el('div', { class: 'scrim' });
    scrim.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
    document.body.appendChild(scrim);
    document.body.appendChild(el('div', { class: 'read-progress' }));

    var words = main.textContent.trim().split(/\s+/).length;
    var mins = Math.max(5, Math.round(words / 130));
    main.prepend(el('div', { class: 'lesson-meta' },
      '<span class="chip">Lesson ' + n + ' of ' + LESSONS.length + '</span>' +
      '<span class="chip ' + lesson.level + '">' + LEVEL[lesson.level] + '</span>' +
      '<span class="chip">⏱ about ' + mins + ' min</span>'));

    var end = el('section', { class: 'lesson-end' },
      '<h2>Now say it aloud</h2>' +
      '<p>Reading is half the lesson. Spend five minutes using <strong>' + lesson.title.toLowerCase() + '</strong> in conversation: the teacher asks in Arabic, you answer aloud, and your mistakes are explained in English.</p>' +
      '<div class="lesson-actions"><a class="btn primary" href="speak.html?lesson=' + n + '">🎙 Practise speaking this lesson</a>' +
      '<a class="btn" href="listen.html">🎧 Listening practice</a></div>' +
      '<p style="margin-top:22px">Finished? Mark the lesson so your progress is saved on this device.</p>' +
      '<div class="lesson-actions">' +
        '<button type="button" class="btn mark-btn"></button>' +
        '<button type="button" class="btn print-btn">🖨 Print or save as PDF</button>' +
        '<button type="button" class="btn share-btn">🔗 Share</button>' +
      '</div>');
    main.appendChild(end);
    main.appendChild(el('nav', { class: 'pager', 'aria-label': 'Previous and next lesson' },
      (prev ? '<a class="prev" href="' + prev.file + '"><small>← Previous</small><strong>' + prev.title + '</strong></a>' : '') +
      (next ? '<a class="next" href="' + next.file + '"><small>Next →</small><strong>' + next.title + '</strong></a>'
            : '<a class="next" href="index.html"><small>Finished →</small><strong>Back to all lessons</strong></a>')));

    var mark = end.querySelector('.mark-btn');
    function paintMark() {
      var d = !!state.done[n];
      mark.textContent = d ? '✓ Completed' : 'Mark lesson as complete';
      mark.classList.toggle('is-done', d);
      mark.setAttribute('aria-pressed', d);
    }
    mark.addEventListener('click', function () {
      if (state.done[n]) delete state.done[n]; else state.done[n] = true;
      save(state); paintMark(); paintProgress();
    });
    paintMark();

    end.querySelector('.print-btn').addEventListener('click', function () { window.print(); });
    var share = end.querySelector('.share-btn');
    share.addEventListener('click', function () {
      var data = { title: document.title, url: location.href };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href).then(function () {
          share.textContent = '✓ Link copied';
          setTimeout(function () { share.textContent = '🔗 Share'; }, 2000);
        });
      }
    });

    var rp = document.querySelector('.read-progress');
    window.addEventListener('scroll', function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      rp.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%';
    }, { passive: true });

    var cur = document.querySelector('.sidebar a[aria-current="page"]');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  }

  /* ---------- content enhancements ---------- */
  function wrapTables(root) {
    root.querySelectorAll('table').forEach(function (t) {
      if (t.parentNode.classList.contains('table-wrap')) return;
      var w = el('div', { class: 'table-wrap' });
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }

  function initQuizzes(root, n) {
    root.querySelectorAll('.quiz').forEach(function (quiz, qi) {
      var qs = quiz.querySelectorAll('.q');
      var id = (n || location.pathname) + ':' + qi;
      var score = 0, answered = 0;
      var foot = el('div', { class: 'quiz-foot' },
        '<span class="quiz-score" role="status"></span><button type="button" class="btn retry">Try again</button>');
      quiz.appendChild(foot);
      var out = foot.querySelector('.quiz-score');

      function paint() {
        var best = state.scores[id];
        if (answered < qs.length) {
          out.textContent = answered + ' of ' + qs.length + ' answered' + (best != null ? ' · best so far ' + best + '/' + qs.length : '');
        } else {
          if (best == null || score > best) { state.scores[id] = score; save(state); }
          quiz.dispatchEvent(new CustomEvent('quizdone', { bubbles: true, detail: { score: score, total: qs.length } }));
          out.textContent = 'You scored ' + score + ' out of ' + qs.length +
            (score === qs.length ? ' — excellent, مُمْتَاز!' : score >= qs.length * 0.6 ? ' — good work.' : ' — review the lesson and try again.');
        }
      }

      qs.forEach(function (q) {
        var ans = parseInt(q.dataset.answer, 10);
        q.querySelectorAll('.q-options li').forEach(function (li, i) {
          var b = el('button', { type: 'button' }, li.innerHTML);
          li.textContent = '';
          li.appendChild(b);
          b.addEventListener('click', function () {
            if (q.classList.contains('answered')) return;
            q.classList.add('answered');
            answered++;
            var all = q.querySelectorAll('button');
            all.forEach(function (x) { x.disabled = true; });
            if (all[ans - 1]) all[ans - 1].classList.add('correct');
            if (i + 1 === ans) score++; else b.classList.add('wrong');
            paint();
          });
        });
      });

      foot.querySelector('.retry').addEventListener('click', function () {
        score = 0; answered = 0;
        qs.forEach(function (q) {
          q.classList.remove('answered');
          q.querySelectorAll('button').forEach(function (x) { x.disabled = false; x.className = ''; });
        });
        paint();
        quiz.scrollIntoView({ block: 'start' });
      });
      paint();
    });
  }

  /* Click-to-hear, using the browser's own Arabic voice where one is installed. */
  function initSpeech(root) {
    if (!('speechSynthesis' in window)) return;
    var voice = null, added = false;
    function pick() {
      var vs = speechSynthesis.getVoices();
      voice = vs.filter(function (v) { return /^ar/i.test(v.lang); })[0] || null;
      if (voice && !added) { added = true; addButtons(); }
    }
    function addButtons() {
      root.querySelectorAll('.vocab, .ex').forEach(function (box) {
        var ar = box.querySelector('.ar');
        if (!ar) return;
        var b = el('button', { type: 'button', class: 'speak', 'aria-label': 'Listen', title: 'Listen' }, '🔊');
        b.addEventListener('click', function () {
          speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(ar.textContent);
          u.voice = voice; u.lang = voice.lang; u.rate = 0.8;
          speechSynthesis.speak(u);
        });
        box.appendChild(b);
      });
    }
    pick();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', pick);
  }

  /* Recorded conversations: plays the lines in order and highlights the speaker. */
  function initDialogues(root) {
    root.querySelectorAll('.dialogue').forEach(function (box) {
      var lines = [].slice.call(box.querySelectorAll('.line'));
      var audio = new Audio(), i = -1, playing = false;
      var bar = el('div', { class: 'dialogue-bar' },
        '<button type="button" class="btn primary play">▶ Play conversation</button>' +
        (box.dataset.transcript === 'never' ? '' : '<button type="button" class="btn show">Show transcript</button>') +
        '<label class="slow"><input type="checkbox"> Slower</label>');
      box.prepend(bar);
      var play = bar.querySelector('.play'), slow = bar.querySelector('input');
      function stop() {
        playing = false; audio.pause(); i = -1;
        lines.forEach(function (l) { l.classList.remove('now'); });
        play.textContent = '▶ Play again';
      }
      function step() {
        i++;
        lines.forEach(function (l) { l.classList.remove('now'); });
        if (i >= lines.length) { stop(); return; }
        lines[i].classList.add('now');
        audio.src = lines[i].dataset.src;
        audio.playbackRate = slow.checked ? 0.75 : 1;
        audio.play().catch(stop);
      }
      audio.addEventListener('ended', function () { if (playing) setTimeout(step, 450); });
      audio.addEventListener('error', function () { if (playing) stop(); });
      play.addEventListener('click', function () {
        if (playing) { stop(); return; }
        playing = true; i = -1; play.textContent = '■ Stop'; step();
      });
      var show = bar.querySelector('.show');
      if (show) show.addEventListener('click', function () {
        var open = box.classList.toggle('open');
        show.textContent = open ? 'Hide transcript' : 'Show transcript';
      });
    });
  }

  window.ArabicLessons = {
    lessons: LESSONS,
    get: function () { return state; },
    set: function (k, v) { state[k] = v; save(state); }
  };

  /* ---------- home and contents pages ---------- */
  function cardHTML(l) {
    return '<a class="card" href="' + l.file + '" data-n="' + l.n + '" data-level="' + l.level + '">' +
      '<div class="card-top"><span class="num">' + l.n + '</span><span class="ar" lang="ar" dir="rtl">' + l.ar + '</span></div>' +
      '<h3>' + l.title + '</h3><p>' + l.desc + '</p>' +
      '<span class="go">' + (state.done[l.n] ? '✓ Completed · review' : l.n < startAt() ? 'Below your level · optional review' : l.n === startAt() && state.placement ? '★ Your starting point →' : 'Open lesson →') + '</span></a>';
  }

  function initHome() {
    buildTopbar(0, false);
    var host = document.getElementById('lesson-parts');
    if (host) {
      host.innerHTML = PARTS.map(function (p) {
        return '<div class="section-title"><h2>' + p.name + '</h2><p>' + p.blurb + '</p></div><div class="cards">' +
          LESSONS.filter(function (l) { return l.n >= p.from && l.n <= p.to; }).map(cardHTML).join('') + '</div>';
      }).join('');
    }
    var cont = document.getElementById('continue-btn');
    if (cont) {
      var nx = nextUp(), d = doneCount();
      cont.href = nx.file;
      if (!state.placement && d === 0) {
        cont.href = 'assess.html';
        cont.textContent = 'Find my level (10 min test) →';
      } else {
        cont.textContent = d === LESSONS.length ? 'Review from lesson 1 →' : 'Continue: lesson ' + nx.n + ' · ' + nx.title + ' →';
      }
    }
    var lv = document.getElementById('level-line');
    if (lv && state.placement) {
      lv.innerHTML = 'Your level: <strong>' + state.placement.label + '</strong> · starting at lesson ' + state.placement.start +
        ' · <a href="assess.html">retake the test</a>';
    }
  }

  function initContents() {
    buildTopbar(0, false);
    var host = document.getElementById('all-lessons');
    var input = document.getElementById('search');
    var buttons = document.querySelectorAll('.filters button');
    var level = 'all';
    function render() {
      var q = (input.value || '').trim().toLowerCase();
      var list = LESSONS.filter(function (l) {
        return (level === 'all' || l.level === level) &&
          (!q || (l.title + ' ' + l.desc + ' ' + l.ar + ' lesson ' + l.n).toLowerCase().indexOf(q) > -1);
      });
      host.innerHTML = list.length ? list.map(cardHTML).join('') : '<p class="empty">No lessons match. Try a different word.</p>';
      paintProgress();
    }
    input.addEventListener('input', render);
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        level = b.dataset.level;
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        render();
      });
    });
    render();
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var body = document.body;
    var n = parseInt(body.dataset.lesson, 10);
    if (n) initLesson(n);
    else if (body.dataset.page === 'home') initHome();
    else if (body.dataset.page === 'contents') initContents();
    else if (body.dataset.page) buildTopbar(0, false);

    wrapTables(document);
    initQuizzes(document, n);
    initSpeech(document);
    initDialogues(document);
    paintProgress();

    if (!document.querySelector('.site-foot')) {
      document.body.appendChild(el('footer', { class: 'site-foot' },
        'A learner’s Arabic notebook, shared freely. If it helps you, pass it on. · <a href="contents.html">All lessons</a>'));
    }
  });
})();
