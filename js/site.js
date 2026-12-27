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
    { n: 16, file: '16_verb_doubling.html',      title: 'Verb Forms II to X',       ar: 'أَوْزَان الفِعْل',          level: 'advanced',     desc: 'How added letters change a verb’s meaning: forms II to X.' },
    { n: 17, file: '17_advanced_sentences.html', title: 'Advanced Sentences',       ar: 'الشَّرْط وَالمَوْصُول',    level: 'advanced',     desc: 'Conditionals, relative clauses, إنّ and كان.' },
    { n: 18, file: '18_reading_practice.html',   title: 'Reading Practice',         ar: 'القِرَاءَة',               level: 'practice',     desc: 'Short graded texts with vocabulary and questions.' },
    { n: 19, file: '19_writing_practice.html',   title: 'Writing Practice',         ar: 'الكِتَابَة',               level: 'practice',     desc: 'Guided exercises from single words to a paragraph.' },
    { n: 20, file: '20_review_test.html',        title: 'Final Review Test',        ar: 'المُرَاجَعَة',             level: 'practice',     desc: 'Check everything you have learned.' }
  ];
  var PARTS = [
    { name: 'Part 1 · The Noun',           blurb: 'Start here. The five ideas behind every Arabic noun.',     from: 1,  to: 5,
      extra: { file: 'noun-cheat-sheet.html', title: 'Noun cheat sheet', ar: 'خُلَاصَة الاِسْم', desc: 'Lessons 1 to 5 in one place: the names, the signs and an example of each.' },
      story: { file: 'noun-story.html', title: 'Four questions, one story', ar: 'الْحَقِيبَةُ الضَّائِعَةُ', desc: 'Status, number, gender and definiteness together in a short story, with the 14 pronouns.', icon: 'stories' } },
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
  // Day streak: counts days in a row on which the site was opened. Kept on this device only.
  (function () {
    function day(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    var now = new Date(), today = day(now), y = new Date(now); y.setDate(y.getDate() - 1);
    var st = state.streak || { n: 0, last: '' };
    if (st.last !== today) {
      st.n = st.last === day(y) ? st.n + 1 : 1; st.last = today;
      st.best = Math.max(st.best || 0, st.n);
      state.streak = st; save(state);
    }
  })();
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
  // Line icons (drawn in css/styles.css, coloured like the text around them).
  function ic(name) { return '<span class="ic i-' + name + '" aria-hidden="true"></span>'; }
  // The sheet that closes a part of the course (PARTS[].extra), as a row under that part's lessons.
  // PARTS[].story is a practice story listed after it.
  function extras(p) { return [p.extra, p.story].filter(Boolean); }
  function extraRow(x) {
    return '<a class="row" href="' + x.file + '"><span class="num">' + ic(x.icon || 'rules') + '</span>' +
      '<span class="row-main"><b>' + x.title + '</b><small>' + x.desc + '</small></span>' +
      '<span class="row-ar ar" lang="ar" dir="rtl">' + x.ar + '</span></a>';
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
  // The learner's choice of Arabic lettering; the extra fonts are only downloaded when chosen.
  var FONT_CSS = { nastaliq: 'Noto+Nastaliq+Urdu:wght@400;700' }, FONT_OK = { indopak: 1, nastaliq: 1 };  // indopak is a local file, see css
  function applyFont() {
    var f = FONT_OK[state.font] ? state.font : '';
    if (FONT_CSS[f] && !document.getElementById('font-' + f)) {
      document.head.appendChild(el('link', { id: 'font-' + f, rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=' + FONT_CSS[f] + '&display=swap' }));
    }
    if (f) document.documentElement.dataset.font = f; else delete document.documentElement.dataset.font;
    document.documentElement.style.setProperty('--ar-scale', String(state.arSize || 1));
  }
  applyFont();
  var FONTS = [['amiri', 'Arab style (Amiri)'], ['indopak', 'Indo-Pak style'], ['nastaliq', 'Nastaliq (Urdu style)']];
  // Size and lettering controls, used in the top-bar settings and in each story's settings.
  var lookPanelRef = null;
  function lookHTML(group) {
    return '<b>Arabic text size</b><div class="size-row"><button type="button" class="btn size-dn" aria-label="Smaller Arabic text">A−</button><span class="size-now"></span><button type="button" class="btn size-up" aria-label="Larger Arabic text">A+</button></div>' +
      '<b>Arabic lettering</b>' + FONTS.map(function (f) {
        return '<label><input type="radio" name="font-' + group + '" data-font="' + f[0] + '"> ' + f[1] + '</label>';
      }).join('') + '<b>Colours</b><label><input type="checkbox" data-dark> Dark mode</label>';
  }
  function setTheme(t) {
    state.theme = t; document.documentElement.dataset.theme = t; save(state);
    var b = document.querySelector('.theme-btn'); if (b) b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon');
    paintLook();
  }
  function paintLook() {
    [].forEach.call(document.querySelectorAll('input[data-dark]'), function (i) { i.checked = document.documentElement.dataset.theme === 'dark'; });
    [].forEach.call(document.querySelectorAll('.size-now'), function (x) { x.textContent = Math.round((state.arSize || 1) * 100) + '%'; });
    [].forEach.call(document.querySelectorAll('input[data-font]'), function (i) { i.checked = (state.font || 'amiri') === i.dataset.font; });
  }
  function wireLook(panel) {
    panel.addEventListener('click', function (e) {
      var up = e.target.closest('.size-up'), dn = e.target.closest('.size-dn');
      if (!up && !dn) return;
      var s = Math.round(((state.arSize || 1) + (up ? 0.1 : -0.1)) * 10) / 10;
      state.arSize = Math.max(0.8, Math.min(1.8, s)); save(state); applyFont(); paintLook();
    });
    panel.addEventListener('change', function (e) {
      if ('dark' in e.target.dataset) { setTheme(e.target.checked ? 'dark' : 'light'); return; }
      if (e.target.dataset.font) { state.font = e.target.dataset.font; save(state); applyFont(); paintLook(); }
    });
  }

  // Pages with their own bar at the bottom show only a back arrow and a title at the top of a phone.
  function focusOn() {
    var d = document.body.dataset, l = LESSONS[parseInt(d.lesson, 10) - 1];
    if (l) return ['contents.html', 'Lesson ' + l.n + ' · ' + l.title, 'All lessons'];
    if (d.story) return ['stories.html', 'Story ' + d.story + ' of 13', 'All stories'];
    var t = { listen: 'Listen', speak: 'Speak', assess: 'Level test' }[d.page];
    return t ? ['practise.html', t, 'Practise'] : null;
  }
  // Where the back arrow leads on every other page (none on the home page).
  function backTo(page) {
    var up = { 'noun-story.html': ['stories.html', 'Stories'], 'noun-cheat-sheet.html': ['contents.html', 'Lessons'], 'verbs.html': ['practise.html', 'Practise'], 'noun-game.html': ['practise.html', 'Practise'], 'phrasebook.html': ['practise.html', 'Practise'], 'join-game.html': ['practise.html', 'Practise'] };
    return up[page] || (page === 'index.html' || !page ? null : ['index.html', 'Home']);
  }
  // Every page of the site, for the menu button at the top.
  var MENU = [['Learn', [['index.html', 'Home', 'home'], ['contents.html', 'Lessons', 'lessons'], ['noun-cheat-sheet.html', 'Noun cheat sheet', 'rules'], ['stories.html', 'Stories', 'stories'], ['noun-story.html', 'Noun story and cartoon', 'stories']]],
    ['Games and practice', [['practise.html', 'All practice', 'practise'], ['noun-game.html', 'Noun and pronoun game', 'grid'], ['join-game.html', 'Joining game', 'next'], ['verbs.html', 'Verb game', 'keys'], ['verbs.html#test', 'Verb test', 'practise'], ['vocab.html', 'Words', 'words'], ['listen.html', 'Listen', 'listen'], ['speak.html', 'Speak', 'mic'], ['phrasebook.html', 'Phrasebook', 'case'], ['assess.html', 'Level test', 'compass'], ['20_review_test.html', 'Final test', 'flag']]]];
  function siteMenu(bar, page) {
    var b = bar.querySelector('.site-menu-btn'), box = el('nav', { class: 'site-menu', 'aria-label': 'All pages', id: 'site-menu' }, MENU.map(function (m) {
      return '<h4>' + m[0] + '</h4>' + m[1].map(function (x) { return '<a href="' + x[0] + '"' + (x[0] === page ? ' aria-current="page"' : '') + '>' + ic(x[2]) + '<span>' + x[1] + '</span></a>'; }).join('');
    }).join(''));
    box.hidden = true; bar.after(box);
    function open(on) { box.hidden = !on; b.setAttribute('aria-expanded', String(on)); }
    b.addEventListener('click', function (e) { e.stopPropagation(); open(box.hidden); });
    box.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
    document.addEventListener('click', function (e) { if (!box.hidden && !box.contains(e.target)) open(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { open(false); b.focus(); } });
  }
  function buildTopbar(current, hasSidebar) {
    var focus = focusOn();
    if (focus) document.body.classList.add('focus');
    var page = location.pathname.split('/').pop() || 'index.html';
    function link(href, label, icon) {
      var cur = (page === href || (href === 'contents.html' && /^(\d\d_|noun-cheat|noun-story)/.test(page)) || (href === 'stories.html' && /^story-\d/.test(page)) || (href === 'practise.html' && /^(listen|speak|phrasebook|assess|verbs|noun-game|join-game)\.html$/.test(page))) ? ' aria-current="page"' : '';
      return '<a href="' + href + '"' + cur + '>' + ic(icon) + '<span class="label">' + label + '</span></a>';
    }
    var up = focus ? null : backTo(page);
    var bar = el('header', { class: 'topbar' },
      (hasSidebar ? '<button class="icon-btn menu-btn" type="button" aria-label="Open lesson list">' + ic('lessons') + '</button>' : '') +
      (focus ? '<a class="back-btn" href="' + focus[0] + '" aria-label="Back to ' + focus[2] + '">' + ic('back') + '</a><span class="bar-title">' + focus[1] + '</span>' : '') +
      (up ? '<a class="back-btn on" href="' + up[0] + '" aria-label="Back to ' + up[1] + '" title="Back to ' + up[1] + '">' + ic('back') + '</a>' : '') +
      '<a class="brand" href="index.html"><img class="brand-mark" src="icons/logo-96.png" width="40" height="40" alt=""><span class="brand-name">Arabic Lessons</span></a>' +
      '<nav aria-label="Main">' +
        link('index.html', 'Home', 'home') +
        link('contents.html', 'Lessons', 'lessons') +
        link('stories.html', 'Stories', 'stories') +
        link('vocab.html', 'Words', 'words') +
        link('practise.html', 'Practise', 'practise') +
        '<button class="icon-btn look-btn" type="button" aria-label="Arabic text size and lettering" aria-expanded="false">' + ic('settings') + '</button>' +
        '<button class="icon-btn theme-btn" type="button" aria-label="Switch between light and dark theme"></button>' +
        '<button class="icon-btn site-menu-btn" type="button" aria-label="Menu: all pages" aria-expanded="false" aria-controls="site-menu">' + ic('menu') + '</button>' +
      '</nav>');
    document.body.prepend(bar);
    var look = el('div', { class: 'tools-panel look-panel' }, lookHTML('top'));
    look.hidden = true; bar.after(look); wireLook(look);
    siteMenu(bar, page);
    var lb = bar.querySelector('.look-btn');
    // On a story page the story's own options join this panel, so there is one gear, not two.
    lb.addEventListener('click', function (e) { var p = lookPanelRef || look; e.stopPropagation(); p.hidden = !p.hidden; lb.setAttribute('aria-expanded', String(!p.hidden)); paintLook(); });
    document.addEventListener('click', function (e) { var p = lookPanelRef || look; if (!p.hidden && !p.contains(e.target)) { p.hidden = true; lb.setAttribute('aria-expanded', 'false'); } });
    // On phones the same links sit in a tab bar at the bottom, within thumb reach, each with its name.
    document.body.appendChild(el('nav', { class: 'tabbar', 'aria-label': 'Main' },
      link('index.html', 'Home', 'home') + link('contents.html', 'Lessons', 'lessons') + link('stories.html', 'Stories', 'stories') +
      link('vocab.html', 'Words', 'words') + link('practise.html', 'Practise', 'practise')));

    var tb = bar.querySelector('.theme-btn');
    tb.innerHTML = ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon');
    tb.addEventListener('click', function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });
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
      extras(p).forEach(function (x) { html += '<a href="' + x.file + '"><span class="num">' + ic(x.icon || 'rules') + '</span><span>' + x.title + '</span></a>'; });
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
    var prev = LESSONS[n - 2], next = LESSONS[n], sheet = null;
    PARTS.forEach(function (p) {                             // a part's closing sheet sits between its last lesson and the next part
      if (!p.extra) return;
      if (p.to === n) next = sheet = p.extra; else if (p.to === n - 1) prev = p.story || p.extra;
    });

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
      '<h2>You reached the end</h2>' +
      '<p>Mark the lesson, so your progress is saved on this device.</p>' +
      '<div class="lesson-actions"><button type="button" class="btn mark-btn"></button></div>' +
      (sheet ? '<h3>' + sheet.title + '</h3><p>' + sheet.desc + '</p><div class="lesson-actions"><a class="btn" href="' + sheet.file + '">' + ic('rules') + 'Open the cheat sheet</a></div>' : '') +
      '<h3>Now say it aloud</h3>' +
      '<p>Reading is half the lesson. Go back over the examples and read each one aloud twice, then cover the Arabic and try to say it from the English alone.</p>' +
      '<div class="lesson-actions"><a class="btn" href="speak.html">' + ic('mic') + 'Speaking</a><a class="btn" href="listen.html">' + ic('listen') + 'Listening</a></div>' +
      '<div class="lesson-actions minor">' +
        '<button type="button" class="btn print-btn">Print or save as PDF</button>' +
        '<button type="button" class="btn share-btn">Share</button>' +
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
      mark.classList.toggle('is-done', d); mark.classList.toggle('primary', !d);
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
          setTimeout(function () { share.textContent = 'Share'; }, 2000);
        });
      }
    });


    var cur = document.querySelector('.sidebar a[aria-current="page"]');
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  }

  /* ---------- "Explain", "Shorts" and "Videos" on every lesson part ----------
     The explanations are in js/explain/<lesson>.json, made by tools/make-explain.mjs. */
  var XL = [['en', 'English', 'ltr'], ['ur', 'اردو', 'rtl'], ['ar', 'الْعَرَبِيَّةُ', 'rtl']];
  function headText(h) { return h.textContent.replace(/\s+/g, ' ').trim(); }
  function ytUrl(r, kind) {                                  // sp is YouTube's own filter: only Shorts, or only full videos
    var u = 'https://www.youtube.com/results?search_query=', ur = state.xl === 'ur' ? ' in Urdu' : '';
    if (kind !== 'shorts') return u + encodeURIComponent(r.q + ur) + '&sp=EgIQAQ%253D%253D';
    // The Shorts-only filter can come back empty, so it is used only for searches known to find some.
    return u + (r.s && !ur ? encodeURIComponent(r.q + ' shorts') + '&sp=EgIQCQ%253D%253D' : encodeURIComponent(r.q + ur + ' #shorts'));
  }
  function ytLinks() {
    return '<a class="help-btn" data-yt="shorts" target="_blank" rel="noopener"><span class="yt-ic tall" aria-hidden="true">▶</span>Shorts<span class="sr-only"> on this topic, opens YouTube</span></a>' +
      '<a class="help-btn" data-yt="videos" target="_blank" rel="noopener"><span class="yt-ic" aria-hidden="true">▶</span>Videos<span class="sr-only"> on this topic, opens YouTube</span></a>';
  }
  function initHelp(steps, lesson) {
    var data = null, rows = [], last = null, dlg = null, shown = null;
    var ready = fetch('js/explain/' + lesson + '.json?v=2').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { data = d; links(); });
    ready.catch(function () { /* told to the reader when Explain is pressed */ });
    function links() {
      rows.forEach(function (r) {
        var hit = data && r.heads.filter(function (t) { return data[t]; })[0];
        r.q = hit ? data[hit].q : 'Arabic grammar ' + r.heads[0]; r.s = !!hit && !!data[hit].s;
        [].forEach.call(r.box.querySelectorAll('[data-yt]'), function (a) { a.href = ytUrl(r, a.dataset.yt); });
      });
      if (shown) [].forEach.call(dlg.querySelectorAll('[data-yt]'), function (a) { a.href = ytUrl(shown, a.dataset.yt); });
    }
    function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    function rich(t, lang) {
      return t.split('||').map(function (p) {
        return '<p>' + esc(p.trim()).replace(/\[([^\]]+)\]/g, function (m, a) {
          var sound = /[\u064B-\u0652]/.test(a) && !/^ـ|ـ$/.test(a);
          return sound ? '<button type="button" class="ar x-say" lang="ar" dir="rtl" title="Listen">' + a + '</button>' : '<span class="ar" lang="ar" dir="rtl">' + a + '</span>';
        }) + '</p>';
      }).join('');
    }
    // The recorded explanation (English, in audio/x): plays the clips of this window one after the other.
    var voice = null, clips = [], at = 0;
    function label() {
      var b = dlg.querySelector('.x-listen'), on = !!voice && !voice.paused;
      b.hidden = !clips.length; b.innerHTML = on ? '<span aria-hidden="true">❚❚</span> Pause' : '<span aria-hidden="true">▶</span> ' + (voice ? 'Carry on' : 'Listen to the explanation');
    }
    function hush() { if (voice) { voice.onended = voice.onpause = voice.onplay = null; voice.pause(); voice = null; } at = 0; label(); }
    function listen() {
      if (voice) { if (voice.paused) { window.ArabicLessons.quiet(); voice.play().catch(hush); } else voice.pause(); return; }
      window.ArabicLessons.quiet();
      voice = new Audio('audio/x/' + clips[at] + '.mp3');
      voice.onplay = voice.onpause = label;
      voice.onended = function () { voice = null; if (++at < clips.length) listen(); else hush(); };
      voice.play().catch(hush);
    }
    function paint() {
      var lang = state.xl || 'en', dir = lang === 'en' ? 'ltr' : 'rtl', body = dlg.querySelector('.x-body');
      [].forEach.call(dlg.querySelectorAll('.x-lang button'), function (b) { b.setAttribute('aria-pressed', b.dataset.l === lang); });
      var heads = shown.heads.filter(function (t) { return data && data[t]; });
      hush(); clips = [];
      if (lang === 'en') heads.forEach(function (t) { var v = data[t].v; if (v && clips.indexOf(v) < 0) clips.push(v); });
      label();
      body.className = 'x-body x-' + lang + (lang === 'ur' ? ' ur' : lang === 'ar' ? ' ar' : ''); body.lang = lang; body.dir = dir;
      body.innerHTML = heads.length ? heads.map(function (t) {
        return (heads.length > 1 ? '<h3 lang="en" dir="ltr">' + esc(t) + '</h3>' : '') + rich(data[t][lang], lang);
      }).join('') : '<p lang="en" dir="ltr">The explanation could not be opened. Please check your internet connection and try again.</p>';
      body.scrollTop = 0; links();
    }
    function build() {
      dlg = el('dialog', { class: 'x-dlg', 'aria-labelledby': 'x-title' },
        '<div class="x-head"><h2 id="x-title"></h2><button type="button" class="x-close" aria-label="Close">✕</button></div>' +
        '<div class="x-lang" role="group" aria-label="Language of the explanation">' + XL.map(function (x) { return '<button type="button" data-l="' + x[0] + '" lang="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<button type="button" class="btn primary x-listen" hidden></button>' +
        '<div class="x-body" tabindex="0"></div><div class="x-foot"><span>Watch it:</span>' + ytLinks() + '</div>');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (e.target === dlg || (b && b.classList.contains('x-close'))) dlg.close();
        else if (b && b.classList.contains('x-listen')) listen();
        else if (b && b.dataset.l) { state.xl = b.dataset.l; save(state); paint(); }
        else if (b && b.classList.contains('x-say')) { e.stopPropagation(); if (voice) voice.pause(); window.ArabicLessons.say(b.textContent); }
      });
      dlg.addEventListener('keydown', function (e) { e.stopPropagation(); });   // arrow keys must not turn the lesson behind it
      dlg.addEventListener('close', function () { hush(); window.ArabicLessons.quiet(); document.documentElement.classList.remove('x-open'); });
    }
    function open(r) {
      if (!dlg) build();
      shown = r; dlg.querySelector('#x-title').textContent = r.heads[0];
      paint(); dlg.showModal(); document.documentElement.classList.add('x-open');
      if (!data) fetch('js/explain/' + lesson + '.json?v=2').then(function (x) { return x.json(); }).then(function (d) { data = d; paint(); }).catch(function () {});
    }
    steps.forEach(function (st) {
      var heads = [].filter.call(st.children, function (x) { return /^H[23]$/.test(x.tagName) && !/^(In this lesson|Practice|Test your learning|Key points|Watch and learn|More practice)/i.test(headText(x)); });
      var cont = st.querySelector('.step-cont'), after = heads[0] || cont;
      if (!after || st.querySelector('.quiz, .summary, .lesson-end, .resources')) return;
      var titles = heads.map(headText); if (!titles.length) titles = last; if (!titles) return;   // "part 2" of a long section
      last = titles;
      var r = { heads: titles, box: el('div', { class: 'help-row' }, '<button type="button" class="help-btn x-open-btn">' + ic('bulb') + 'Explain</button>' + ytLinks()) };
      rows.push(r); after.after(r.box);
      r.box.querySelector('.x-open-btn').addEventListener('click', function () { open(r); });
      var check = st.querySelector('.step-check');
      if (check) {                                           // and again at the end, for someone who is stuck
        var more = el('button', { type: 'button', class: 'x-more' }, 'Not clear yet? <b>Explain it simply</b>');
        check.appendChild(more); more.addEventListener('click', function (e) { e.stopPropagation(); open(r); });
      }
    });
    links();
  }

  /* ---------- step-by-step view: one section per screen, like an app ---------- */
  function initStepper(main, key) {
    var kids = [].slice.call(main.children), groups = [], g = null;
    function open(title) { g = { title: title, nodes: [] }; groups.push(g); }
    open('Start');
    kids.forEach(function (k) {
      if (k.tagName === 'H2') open(k.textContent.trim());
      else if (k.classList.contains('summary')) open('Key points');
      else if (k.classList.contains('lesson-end') || k.classList.contains('result')) open('Finish');
      g.nodes.push(k);
    });
    // How much room something takes on a phone: its text, and extra for every table row and example.
    function weight(x) {
      return x.classList.contains('tcards') ? 0 : x.textContent.replace(/\s+/g, ' ').length + 45 * x.querySelectorAll('tbody tr, .ex').length;
    }
    // Long sections are split again at their sub-headings.
    var out = [];
    groups.forEach(function (gr) {
      var len = gr.nodes.reduce(function (n, x) { return n + weight(x); }, 0);
      var h3s = gr.nodes.filter(function (x) { return x.tagName === 'H3'; });
      if (len < (/^l\d+$/.test(key) ? 1100 : 2200) || h3s.length < (/^l\d+$/.test(key) ? 1 : 2)) { out.push(gr); return; }
      var part = { title: gr.title, nodes: [] }, parts = [part];
      gr.nodes.forEach(function (x) {
        if (x.tagName === 'H3') { part = { title: gr.title + ' · ' + x.textContent.trim(), nodes: [] }; parts.push(part); }
        part.nodes.push(x);
      });
      var firstLen = parts[0].nodes.reduce(function (n, x) { return n + x.textContent.length; }, 0);
      if (firstLen < 400 && parts.length > 1) {          // a bare heading: keep it with the first sub-section
        parts[1].nodes = parts[0].nodes.concat(parts[1].nodes);
        parts.shift();
      }
      out = out.concat(parts);
    });
    // A lesson part that is still long is cut before a sentence that introduces a new table or set of examples.
    if (/^l\d+$/.test(key)) out = out.reduce(function (all, gr) {
      var total = gr.nodes.reduce(function (n, x) { return n + weight(x); }, 0), sum = 0, k = 1, p = { title: gr.title, nodes: [] };
      all.push(p);
      gr.nodes.forEach(function (x, i) {
        var nx = gr.nodes[i + 1];
        if (total > 1900 && sum > 750 && total - sum > 500 && x.tagName === 'P' && nx && /ex-grid|table-wrap|vocab-grid/.test(nx.className)) {
          total -= sum; sum = 0; k++;
          p = { title: gr.title + ' (' + k + ')', nodes: [el('p', { class: 'step-cont' }, gr.title.replace(/</g, '&lt;') + ', part ' + k)] }; x.before(p.nodes[0]); all.push(p);
        }
        p.nodes.push(x); sum += weight(x);
      });
      return all;
    }, []);
    groups = out.filter(function (gr) { return gr.nodes.length; });
    if (groups.length < 3) return;
    // A lesson opens with its first section already on the first screen, under the title.
    var merged = /^l\d+$/.test(key) && groups.length > 3 && !!main.querySelector('.goals') && !groups[1].nodes.some(function (x) { return x.classList.contains('quiz'); });
    if (merged) groups.splice(0, 2, { title: groups[1].title, nodes: groups[0].nodes.concat(groups[1].nodes) });

    var steps = groups.map(function (gr, i) {
      var sec = el('section', { class: 'step', 'data-title': gr.title });
      main.insertBefore(sec, gr.nodes[0]);
      gr.nodes.forEach(function (x) { sec.appendChild(x); });
      return sec;
    });
    main.classList.add('stepped');
    var isLesson = /^l\d+$/.test(key);

    var bar = el('nav', { class: 'stepbar', 'aria-label': 'Steps' },
      '<button type="button" class="btn prev" aria-label="Previous step">' + ic('back') + '<span>Back</span></button>' +
      '<label class="step-pick"><span class="step-count"></span><span class="step-short" aria-hidden="true"></span><select aria-label="Jump to a step"></select></label>' +
      '<button type="button" class="btn primary next"></button>');
    // Say what the bar's button moves to, so it is not confused with "Next question" inside a quiz.
    var unit = main.dataset.stepName || 'part';
    function tone() {
      var open = steps[cur] && steps[cur].querySelector('.quiz.paged:not(.finished)');
      bar.querySelector('.next').innerHTML = open && isLesson ? 'Skip the test' : 'Next <span class="unit">' + unit + ' </span>' + ic('next');
      bar.querySelector('.next').classList.toggle('primary', !open);
    }
    main.addEventListener('click', function () { setTimeout(tone, 0); });
    document.body.appendChild(bar);
    var sel = bar.querySelector('select'), count = bar.querySelector('.step-count');
    sel.innerHTML = groups.map(function (gr, i) { return '<option value="' + i + '">' + (i + 1) + '. ' + gr.title.replace(/</g, '&lt;') + '</option>'; }).join('');
    var prog = document.querySelector('.read-progress') || document.body.appendChild(el('div', { class: 'read-progress' }));
    state.pos = state.pos || {};
    var cur = 0;

    function go(i, quiet) {
      cur = Math.max(0, Math.min(steps.length - 1, i));
      steps.forEach(function (st, k) { st.classList.toggle('active', k === cur); });
      sel.value = cur;
      count.textContent = (cur + 1) + ' / ' + steps.length;
      // Phones show a short name ("Story 2") that opens the full list when tapped.
      var num = /^(\d+)\./.exec(groups[cur].title), Unit = unit.charAt(0).toUpperCase() + unit.slice(1);
      bar.querySelector('.step-short').textContent = (num && unit !== 'part' ? Unit + ' ' + num[1] : cur === 0 && unit !== 'part' ? 'Start' : Unit + ' ' + (cur + 1) + ' of ' + steps.length) + ' ▾';
      bar.querySelector('.prev').disabled = cur === 0;
      bar.querySelector('.next').style.visibility = cur === steps.length - 1 ? 'hidden' : '';
      prog.style.width = ((cur + 1) / steps.length * 100) + '%';
      tone();
      if (!quiet) {
        window.scrollTo(0, 0);
        state.pos[key] = cur; save(state);
        try { history.replaceState(null, '', '#step-' + (cur + 1)); } catch (e) { /* file:// */ }
      }
    }
    bar.querySelector('.prev').addEventListener('click', function () { go(cur - 1); });
    bar.querySelector('.next').addEventListener('click', function () { go(cur + 1); });
    sel.addEventListener('change', function () { go(parseInt(sel.value, 10)); });
    document.addEventListener('keydown', function (e) {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || !main.classList.contains('stepped')) return;
      if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1);
    });
    var x0 = null, y0 = 0;
    main.addEventListener('touchstart', function (e) {
      x0 = e.target.closest('.table-wrap, input, .dialogue') ? null : e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    main.addEventListener('touchend', function (e) {
      if (x0 === null || !main.classList.contains('stepped')) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 80 && Math.abs(dy) < 50) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    // Something inside a hidden step asked to be seen (e.g. the placement result): go to it.
    main.addEventListener('showstep', function (e) {
      var st = e.target.closest('.step'); if (st) go(steps.indexOf(st));
    });

    /* Lessons: a quick-revision box at the top, and "Understood / Remind me later" under each part. */
    var und = {}, paintUnd = function () {};
    if (isLesson) {
      state.und = state.und || {};
      und = state.und[key] = state.und[key] || {};          // { part title: 'ok' | 'later' }
      var checkable = steps.map(function (st, i) {
        return (i > 0 || merged) && !st.querySelector((merged ? '' : '.goals, ') + '.quiz, .summary, .lesson-end, .resources, .result');
      });
      var total = checkable.filter(Boolean).length;
      var sum = main.querySelector('.summary ul'), goals = steps[0].querySelector('.goals');
      if (goals) {                                           // the goals fold away on a phone, so the teaching starts sooner
        var gd = el('details', { class: 'goals-fold' }, '<summary>What you will learn</summary>');
        gd.open = !window.matchMedia('(max-width: 720px)').matches;
        goals.parentNode.insertBefore(gd, goals); gd.appendChild(goals);
      }
      // Revision is for coming back: it shows once a part has been marked or the lesson is done.
      if (sum && goals && (Object.keys(und).length || state.done[key.slice(1)])) {
        var rev = el('details', { class: 'quick-rev' }, '<summary>Quick revision <small>the whole lesson in a few lines</small></summary>');
        rev.appendChild(sum.cloneNode(true));
        gd.parentNode.insertBefore(rev, gd.nextSibling);
      }
      var board = total ? el('section', { class: 'und-board' }) : null;
      if (board) { if (gd) gd.after(board); else steps[0].appendChild(board); }
      var endBoard = total ? el('section', { class: 'und-board' }) : null, endStep = steps[steps.length - 1];
      if (endBoard) endStep.insertBefore(endBoard, endStep.firstChild);
      steps.forEach(function (st, i) {
        if (!checkable[i]) return;
        var box = el('div', { class: 'step-check' },
          '<p class="step-check-q">Did you understand?</p>' +
          '<div class="step-check-btns"><button type="button" class="btn primary ok">✓ Yes</button>' +
          '<button type="button" class="btn later">Read again later</button></div><p class="step-check-note" aria-live="polite"></p>');
        st.appendChild(box);
        box.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          und[groups[i].title] = b.classList.contains('ok') ? 'ok' : 'later';
          save(state); paintUnd();
          if (i < steps.length - 1) go(i + 1);
        });
      });
      paintUnd = function () {
        var ok = 0, later = [];
        steps.forEach(function (st, i) {
          if (!checkable[i]) return;
          var v = und[groups[i].title], box = st.querySelector('.step-check');
          if (v === 'ok') ok++; else if (v === 'later') later.push(i);
          box.querySelector('.ok').setAttribute('aria-pressed', v === 'ok');
          box.querySelector('.later').setAttribute('aria-pressed', v === 'later');
          box.querySelector('.step-check-note').textContent = v === 'ok' ? 'Marked as understood.' : v === 'later' ? 'Saved. You will be reminded to read this part again.' : '';
          sel.options[i].textContent = (v === 'ok' ? '✓ ' : v === 'later' ? '↻ ' : '') + (i + 1) + '. ' + groups[i].title;
        });
        var html = '<h3>Your progress</h3><p class="und-count"><b>' + ok + ' of ' + total + '</b> parts understood' +
          (later.length ? ' · ' + later.length + ' to read again' : '') + '</p>' +
          '<div class="und-bar"><span style="width:' + (total ? ok / total * 100 : 0) + '%"></span></div>' +
          (later.length ? '<p class="und-later-h">↻ Read these again:</p><ul class="und-later">' + later.map(function (i) {
            return '<li><a href="#step-' + (i + 1) + '">' + groups[i].title.replace(/</g, '&lt;') + '</a></li>';
          }).join('') + '</ul>' : ok === total ? '<p class="und-later-h">✓ You understood every part. Well done!</p>' : '');
        if (endBoard) endBoard.innerHTML = html;
        if (board) board.innerHTML = ok || later.length ? html : '';
      };
      paintUnd();
      if (+key.slice(1) < 20 && window.fetch) initHelp(steps, +key.slice(1));
    }

    var m = /^#step-(\d+)$/.exec(location.hash);
    go(m ? parseInt(m[1], 10) - 1 : (state.pos[key] || 0), true);
    // Links such as href="#step-3" inside the page jump straight to that step.
    window.addEventListener('hashchange', function () {
      var h = /^#step-(\d+)$/.exec(location.hash);
      if (h && parseInt(h[1], 10) - 1 !== cur) go(parseInt(h[1], 10) - 1);
    });
    // Clip list on the listening page: show the best quiz score on each card.
    function paintClips() {
      [].forEach.call(document.querySelectorAll('.clip-card'), function (c) {
        var best = state.scores && state.scores[location.pathname + ':' + c.dataset.quiz];
        var total = document.querySelectorAll('.quiz')[c.dataset.quiz];
        total = total ? total.querySelectorAll('.q').length : 0;
        c.classList.toggle('read', best != null);
        var small = c.querySelector('small');
        if (best != null) small.textContent = '✓ Done · quiz ' + best + '/' + total;
      });
    }
    paintClips();
    main.addEventListener('click', function () { setTimeout(paintClips, 50); });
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

  /* On a phone a table is shown as a list of cards: the meaning on one side, large Arabic to tap and hear on the other,
     and longer explanations underneath. The table itself is kept for wide screens and for printing. */
  function tableCards(root) {
    root.querySelectorAll('main .table-wrap > table').forEach(function (t) {
      if (t.querySelector('[colspan]')) return;
      // A cell that covers several rows is repeated in each of them.
      var held = {}, heads = [], rows = [].map.call(t.rows, function (r) {
        var line = [], own = [].slice.call(r.cells), i = 0;
        while (own.length || held[i]) {
          var c = held[i] ? held[i].c : own.shift();
          if (held[i]) { if (!--held[i].n) delete held[i]; } else if (c.rowSpan > 1) held[i] = { c: c, n: c.rowSpan - 1 };
          line.push(c); i++;
          if (c.rowSpan > 1) (line.group = line.group || []).push(c);
        }
        return line;
      });
      if (rows.length && rows[0].every(function (c) { return c.tagName === 'TH'; })) heads = rows.shift().map(function (c) { return c.textContent.trim(); });
      if (!rows.length || rows[0].length < 2) return;
      var list = el('div', { class: 'tcards' });
      var lastGroup = null;
      rows.forEach(function (r) {
        var gc = r.group && r.group[0] === r[0] ? r[0] : null;
        if (gc && gc !== lastGroup) list.appendChild(el('div', { class: 'tc-group' }, (heads[0] ? '<small>' + heads[0] + '</small>' : '') + '<div>' + gc.innerHTML + '</div>'));
        lastGroup = gc;
        var cells = r.map(function (c, i) {
          var txt = c.textContent.trim(), h = heads[i] || '';
          return { c: c, h: h, html: c.innerHTML, txt: txt, ar: c.classList.contains('ar') || c.lang === 'ar', mix: !!c.querySelector('[lang="ar"]'),
            mean: /meaning|english|translat|means/i.test(h), tr: c.classList.contains('tr') || /translit|pronunc|say it|sound/i.test(h) };
        }).filter(function (c) { return c.c !== gc && c.txt && c.txt !== '—' && c.txt !== '–'; });
        var ars = cells.filter(function (c) { return c.ar; }), lat = cells.filter(function (c) { return !c.ar; });
        var title = lat.filter(function (c) { return c.mean && !c.mix; })[0] || lat.filter(function (c) { return !c.tr; })[0] || lat[0];
        var card = el('div', { class: 'tc' + (ars.length > 2 || ars.reduce(function (n, a) { return n + Math.max(8, a.txt.replace(/[\u064B-\u0652]/g, '').length, ars.length > 1 ? a.h.length * 0.75 : 0); }, 0) > 19 ? ' many' : '') });
        var left = el('div', { class: 'tc-main' }), subs = [], fields = [];
        if (title) left.appendChild(el('div', { class: 'tc-title' }, title.html));
        lat.forEach(function (c) {
          if (c === title) return;
          if (c.tr) subs.push(c); else fields.push(c);
        });
        subs.forEach(function (c) { left.appendChild(el('div', { class: 'tc-tr' }, c.html)); });
        card.appendChild(left);
        if (ars.length) {
          var box = el('div', { class: 'tc-ars' });
          ars.forEach(function (a) {
            var say = a.txt.replace(/\s+/g, ' '), ok = /[\u064B-\u0652]/.test(say) && say.indexOf('ـ') < 0 && say.length < 90 && !/[A-Za-z]/.test(say);
            var b = el(ok ? 'button' : 'span', ok ? { type: 'button', class: 'tc-ar', title: 'Hear it' } : { class: 'tc-ar' },
              (ars.length > 1 && a.h ? '<small>' + a.h + '</small>' : '') + '<span class="ar" lang="ar" dir="rtl">' + a.html + '</span>');
            if (ok) b.addEventListener('click', function () { window.ArabicLessons.say(say); });
            box.appendChild(b);
          });
          card.appendChild(box);
        }
        if (fields.length) {
          var f = el('dl', { class: 'tc-more' });
          fields.forEach(function (c) { f.appendChild(el('div', { class: c.txt.length > 26 ? 'wide' : '' }, (c.h ? '<dt>' + c.h + '</dt>' : '') + '<dd>' + c.html + '</dd>')); });
          card.appendChild(f);
        }
        list.appendChild(card);
      });
      t.parentNode.classList.add('has-cards');
      t.parentNode.after(list);
    });
  }

  /* ---------- "try first" tables: answers start hidden, one tap shows one, the eye shows or hides all ----------
     <table data-hide="2"> hides every cell from the third column on (and the same facts on the phone cards). */
  function initHide(root) {
    root.querySelectorAll('table[data-hide]').forEach(function (t) {
      var from = +t.dataset.hide, wrap = t.closest('.table-wrap') || t, cards = wrap.nextElementSibling, peeks = [];
      var bar = el('div', { class: 'peek-bar' }, '<p>Say the answer first, then tap to check it.</p><button type="button" class="help-btn peek-all"></button>');
      var all = bar.querySelector('button');
      function set(b, on) {
        b.classList.toggle('on', on); b.setAttribute('aria-expanded', on);
        b.setAttribute('aria-label', on ? b.dataset.h + ': ' + b.textContent.trim() + '. Hide' : 'Show ' + b.dataset.h.toLowerCase());
      }
      function count() {
        var open = peeks.every(function (b) { return b.classList.contains('on'); });
        all.innerHTML = ic(open ? 'eye-off' : 'eye') + (open ? 'Hide all' : 'Show all'); all.dataset.open = open ? 1 : '';
      }
      function cover(cell, head) {
        var b = el('button', { type: 'button', class: 'peek', 'data-h': head }, ic('eye') + '<span>' + cell.innerHTML + '</span>');
        cell.innerHTML = ''; cell.appendChild(b); peeks.push(b); set(b, false);
        b.addEventListener('click', function () { set(b, !b.classList.contains('on')); count(); });
      }
      var heads = [].map.call(t.rows[0].cells, function (c) { return c.textContent.trim(); });
      [].slice.call(t.rows, 1).forEach(function (r) { [].slice.call(r.cells, from).forEach(function (c, i) { cover(c, heads[from + i]); }); });
      if (cards && cards.classList.contains('tcards')) cards.querySelectorAll('.tc-more dd').forEach(function (d) { cover(d, d.previousElementSibling ? d.previousElementSibling.textContent : 'answer'); });
      all.addEventListener('click', function () { var on = !all.dataset.open; peeks.forEach(function (b) { set(b, on); }); count(); });
      wrap.before(bar); count();
    });
  }

  function initQuizzes(root, n) {
    root.querySelectorAll('.quiz').forEach(function (quiz, qi) {
      var qs = quiz.querySelectorAll('.q');
      var id = (n || location.pathname) + ':' + qi;
      var score = 0, answered = 0;
      var foot = el('div', { class: 'quiz-foot' },
        '<span class="quiz-score" role="status"></span><span class="quiz-btns"><button type="button" class="btn retry">Start again</button>' +
        '<button type="button" class="btn primary q-next" hidden>Next question →</button></span>');
      quiz.appendChild(foot);
      var out = foot.querySelector('.quiz-score');
      var nextBtn = foot.querySelector('.q-next');

      /* Paged: show one question at a time, with any shared context (a heading or audio clip) above it. */
      var ctx = [], group = [], cur = 0;
      [].slice.call(quiz.children).forEach(function (c) {
        if (c === foot) return;
        if (c.classList.contains('q')) { ctx.push(group); }
        else { if (ctx.length && ctx[ctx.length - 1] === group) group = []; group.push(c); }
      });
      quiz.classList.add('paged');
      function showQ(k) {
        cur = k;
        [].slice.call(quiz.children).forEach(function (c) { if (c !== foot) c.classList.remove('cur'); });
        if (k >= qs.length) {
          quiz.classList.add('finished'); nextBtn.hidden = true;
          quiz.dispatchEvent(new CustomEvent('quizdone', { bubbles: true, detail: { score: score, total: qs.length } }));
          return;
        }
        quiz.classList.remove('finished');
        qs[k].classList.add('cur');
        ctx[k].forEach(function (c) { c.classList.add('cur'); });
        nextBtn.hidden = !qs[k].classList.contains('answered');
        nextBtn.textContent = k === qs.length - 1 ? 'See my score →' : 'Next question →';
      }
      nextBtn.addEventListener('click', function () { showQ(cur + 1); });

      function paint() {
        var best = state.scores[id];
        if (answered < qs.length) {
          out.textContent = 'Question ' + Math.min(cur + 1, qs.length) + ' of ' + qs.length + (best != null ? ' · best so far ' + best + '/' + qs.length : '');
        } else {
          if (best == null || score > best) { state.scores[id] = score; save(state); }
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
            var all = q.querySelectorAll('.q-options button');   // only the answers, not the speaker or word-help buttons
            all.forEach(function (x) { x.disabled = true; });
            if (all[ans - 1]) all[ans - 1].classList.add('correct');
            if (i + 1 === ans) score++; else b.classList.add('wrong');
            nextBtn.hidden = false;
            paint();
          });
        });
      });

      foot.querySelector('.retry').addEventListener('click', function () {
        score = 0; answered = 0;
        qs.forEach(function (q) {
          q.classList.remove('answered');
          q.querySelectorAll('.q-options button').forEach(function (x) { x.disabled = false; x.className = ''; });
        });
        showQ(0);
        paint();
      });
      showQ(0);
      paint();
    });
  }

  /* Click-to-hear on the word boxes: the recording, or the device's voice for anything not recorded. */
  function initSpeech(root) {
    root.querySelectorAll('.vocab, .ex').forEach(function (box) {
      var ar = box.querySelector('.ar');
      if (!ar || box.querySelector('.ar-say, .vocab-say, .speak')) return;
      var b = el('button', { type: 'button', class: 'speak', 'aria-label': 'Listen', title: 'Listen' }, '🔊');
      b.addEventListener('click', function () { window.ArabicLessons.say(ar.textContent); });
      box.appendChild(b);
    });
  }

  /* Recorded conversations: plays the lines in order and highlights the speaker. */
  function initDialogues(root) {
    root.querySelectorAll('.dialogue').forEach(function (box) {
      var lines = [].slice.call(box.querySelectorAll('.line'));
      var audio = new Audio(), i = -1, playing = false;
      var bar = el('div', { class: 'dialogue-bar' },
        '<button type="button" class="btn primary play ico-btn" aria-label="Play the conversation" title="Play">▶</button>' +
        (box.dataset.transcript === 'never' ? '' : '<button type="button" class="btn show ico-btn" data-show="ar" aria-pressed="false" aria-label="Show the Arabic text" title="Arabic text"><span class="ar" lang="ar">ع</span></button><button type="button" class="btn show ico-btn" data-show="en" aria-pressed="false" aria-label="Show the English" title="English">En</button>') +
        '<label class="slow btn ico-btn" title="Play slower"><input type="checkbox" aria-label="Play slower"><span aria-hidden="true">🐢</span></label>');
      box.prepend(bar);
      var play = bar.querySelector('.play'), slow = bar.querySelector('.slow input');
      function stop() {
        playing = false; audio.pause(); i = -1;
        lines.forEach(function (l) { l.classList.remove('now'); });
        play.textContent = '▶'; play.setAttribute('aria-label', 'Play the conversation');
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
        playing = true; i = -1; play.textContent = '⏹'; play.setAttribute('aria-label', 'Stop'); step();
      });
      // Two separate switches: the Arabic text and the English can each be shown or hidden.
      [].forEach.call(bar.querySelectorAll('.show'), function (show) {
        var name = show.dataset.show === 'ar' ? 'Arabic' : 'English';
        show.addEventListener('click', function () {
          var open = box.classList.toggle('show-' + show.dataset.show);
          show.setAttribute('aria-label', (open ? 'Hide the ' : 'Show the ') + name);
          show.classList.toggle('on', open); show.setAttribute('aria-pressed', String(open));
        });
      });
    });
  }

  /* Narrated stories: one recording per story, the current sentence is highlighted,
     and the translation can be hidden for the whole page or per sentence. */
  var storyPlaying = function () { return false; };
  function initStories(root) {
    var boxes = [].slice.call(root.querySelectorAll('.story'));
    if (!boxes.length) return;
    var players = [];
    storyPlaying = function () { return players.some(function (a) { return !a.paused; }); };
    var TOOLS = [['speak', '🔊 Hear the sentence'], ['words', '🧩 Word by word'], ['rules', '📐 Grammar rules'], ['tr', '🌐 Translation button'], ['say', '🎙 Read it aloud']];
    function paintTools() {
      var t = state.tools || {};
      TOOLS.forEach(function (x) { document.body.classList.toggle('no-tool-' + x[0], t[x[0]] === 0); });
      [].forEach.call(root.querySelectorAll('.tools-panel input[data-tool]'), function (i) { i.checked = t[i.dataset.tool] !== 0; });
      paintLook();
    }
    function paintHide() {
      document.body.classList.toggle('no-en', !!state.hideEn);
      document.body.classList.toggle('no-ur', !!state.hideUr);
      [].forEach.call(document.querySelectorAll('.tools-panel input[data-show]'), function (i) {
        i.checked = i.dataset.show === 'en' ? !state.hideEn : i.dataset.show === 'ur' ? !state.hideUr : i.dataset.show === 'words' ? !!state.wordsOpen : state.karaoke !== 0;
      });
      boxes.forEach(function (b) {
        var tr = b.querySelector('.tr'), lab = state.hideEn ? 'Show the translations' : 'Hide the translations';
        tr.classList.toggle('on', !state.hideEn); tr.setAttribute('aria-label', lab); tr.title = lab;
        b.querySelectorAll('.s-line').forEach(function (l) { l.classList.remove('flip'); });
      });
    }
    boxes.forEach(function (box) {
      var lines = [].slice.call(box.querySelectorAll('.s-line'));
      var audio = new Audio(); audio.preload = 'none'; audio.src = box.dataset.src;
      // Pictures: a labelled picture sits in front of the sentence where its scene begins.
      var pics = lines.map(function (l) { var f = l.previousElementSibling; return f && f.classList.contains('s-pic') ? f : null; });
      var sceneOf = [], lastPic = null;
      pics.forEach(function (f, k) {
        if (f) { lastPic = f; f.addEventListener('click', function () { f.classList.toggle('flip'); }); }
        sceneOf[k] = lastPic;
      });
      function isBook() { return state.storyView !== 'list' && state.storyView !== 'cards'; }
      // On a wide screen a story is an open book: three sentences a page, two pages at a time,
      // first page on the right as in an Arabic book. On a phone the pages are not shown as pages.
      var book = null;
      if (document.body.dataset.story && lines.length) {
        (function () {
          var PER = 3, wrap = el('div', { class: 'bk-pages' }), pages = [], spread = 0;
          lines[0].before(wrap);
          lines.forEach(function (l, k) {
            if (k % PER === 0) { pages.push(el('div', { class: 'bk-page' })); wrap.appendChild(pages[pages.length - 1]); }
            if (pics[k]) pages[pages.length - 1].appendChild(pics[k]);
            pages[pages.length - 1].appendChild(l);
          });
          if (pages.length % 2) {
            pages.push(el('div', { class: 'bk-page bk-end' }, '<span class="ar" lang="ar" dir="rtl">النِّهَايَةُ</span><b>The end</b><a class="btn primary" href="#story-quiz">Answer the questions ↓</a>'));
            wrap.appendChild(pages[pages.length - 1]);
          }
          pages.forEach(function (pg, i) { pg.appendChild(el('span', { class: 'bk-num' }, String(i + 1))); });
          var nav = el('div', { class: 'bk-nav' }, '<button type="button" class="btn bk-next">← Next page</button><span class="bk-pos"></span><button type="button" class="btn bk-prev">Previous page →</button>');
          wrap.after(nav);
          var total = pages.length / 2, nextB = nav.querySelector('.bk-next'), prevB = nav.querySelector('.bk-prev'), pos = nav.querySelector('.bk-pos');
          function show(n, anim) {
            n = Math.max(0, Math.min(total - 1, n));
            var dir = n > spread ? 'turn-f' : 'turn-b', changed = n !== spread;
            spread = n;
            pages.forEach(function (pg, i) { pg.classList.toggle('on', Math.floor(i / 2) === spread); });
            pos.textContent = 'Pages ' + (spread * 2 + 1) + '–' + (spread * 2 + 2) + ' of ' + pages.length;
            nextB.disabled = spread === total - 1; prevB.disabled = spread === 0;
            if (anim && changed) { wrap.classList.remove('turn-f', 'turn-b'); void wrap.offsetWidth; wrap.classList.add(dir); }
          }
          nextB.addEventListener('click', function () { show(spread + 1, 1); });
          prevB.addEventListener('click', function () { show(spread - 1, 1); });
          document.addEventListener('keydown', function (e) {
            if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || !window.matchMedia('(min-width: 960px)').matches) return;
            if (!isBook() || reelOn) return;
            if (e.key === 'ArrowLeft') show(spread + 1, 1); else if (e.key === 'ArrowRight') show(spread - 1, 1);
          });
          var q = document.querySelector('.story-page .quiz'); if (q && !q.id) q.id = 'story-quiz';
          show(0);
          book = { showLine: function (k) { show(Math.floor(Math.floor(k / PER) / 2), 1); } };
        })();
      }
      var bar = el('div', { class: 'dialogue-bar' },
        '<button type="button" class="btn primary play ico-btn" aria-label="Play the story">▶</button>' +
        '<button type="button" class="btn tr ico-btn">🌐</button>' +
        (book ? '<span class="view-switch" role="group" aria-label="How to show the story"><button type="button" class="btn small" data-view="book">Book</button><button type="button" class="btn small" data-view="list">List</button><button type="button" class="btn small" data-view="cards">Cards</button></span>' +
          '<button type="button" class="btn small reel-open" title="Play full screen, one sentence at a time">Full screen</button>' : '') +
        '<button type="button" class="btn tools-btn" aria-expanded="false" aria-label="Settings" title="Settings">⚙</button>');
      box.prepend(bar);
      if (book) {
        var paintView = function () {
          var v = isBook() ? 'book' : state.storyView;
          box.classList.toggle('book', v === 'book'); box.classList.toggle('as-list', v !== 'book'); box.classList.toggle('as-cards', v === 'cards');
          // On a phone the book is shown as a list, so the List button stands for both.
          var shown = v === 'book' && !window.matchMedia('(min-width: 960px)').matches ? 'list' : v;
          [].forEach.call(bar.querySelectorAll('[data-view]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === shown)); });
          if (v === 'cards') showCard(card);
        };
        bar.querySelector('.view-switch').addEventListener('click', function (e) {
          var b = e.target.closest('[data-view]'); if (!b) return;
          state.storyView = b.dataset.view; save(state); paintView();
        });
      }
      // Settings: choose which helper buttons appear on each sentence.
      var panel = el('div', { class: 'tools-panel' }, '<label class="slow"><input type="checkbox"> 🐢 Play slower</label>' +
        '<b>Show in the story</b><label><input type="checkbox" data-show="en"> 🌐 English translation</label>' +
        (document.querySelector('.s-line .ur') ? '<label><input type="checkbox" data-show="ur"> 📖 Urdu translation (اردو)</label>' : '') +
        '<label><input type="checkbox" data-show="words"> 🧩 Every word with its meaning</label>' +
        '<label><input type="checkbox" data-show="kar"> ✨ Light up each word as it is read</label>' +
        '<small class="panel-note">Untick the first two to read the Arabic on its own. Tap any word to see what it means.</small>' +
        '<b>Buttons on each sentence</b>' + TOOLS.map(function (t) {
        return '<label><input type="checkbox" data-tool="' + t[0] + '"> ' + t[1] + '</label>';
      }).join('') +
        lookHTML('s' + players.length));
      wireLook(panel);
      panel.hidden = true; bar.after(panel);
      var tbtn = bar.querySelector('.tools-btn');
      tbtn.addEventListener('click', function () { panel.hidden = !panel.hidden; tbtn.setAttribute('aria-expanded', String(!panel.hidden)); });
      if (document.body.dataset.story && !lookPanelRef && document.querySelector('.topbar .look-btn')) {
        tbtn.hidden = true; panel.classList.add('look-panel'); document.body.appendChild(panel); lookPanelRef = panel;
      }
      function onPanelChange(e) {
        var sh = e.target.dataset.show;
        if (sh === 'en') { state.hideEn = !e.target.checked; save(state); paintHide(); }
        else if (sh === 'ur') { state.hideUr = !e.target.checked; save(state); paintHide(); }
        else if (sh === 'words') { state.wordsOpen = e.target.checked ? 1 : 0; save(state); paintHide(); document.dispatchEvent(new CustomEvent('story-words', { detail: !!state.wordsOpen })); if (reelOn) { var k = reelIdx; reelIdx = -1; reelShow(k); } }
        else if (sh === 'kar') { state.karaoke = e.target.checked ? 1 : 0; save(state); paintHide(); }
        if (!e.target.dataset.tool) return;
        state.tools = state.tools || {}; state.tools[e.target.dataset.tool] = e.target.checked ? 1 : 0; save(state); paintTools();
      }
      panel.addEventListener('change', onPanelChange);
      var play = bar.querySelector('.play'), slow = panel.querySelector('.slow input');
      var dockPlay = null, dockApi = null;
      // Start (or carry on) the recording from the beginning of sentence k.
      var playReq = 0;
      function playFrom(k) {
        var req = ++playReq;
        function go() {
          if (req !== playReq) return; // closed or replaced before the recording was ready
          if (stepping()) { endOne(); playLine(k, true, null, repTimes()); return; }
          audio.currentTime = Math.max(0, +lines[k].dataset.t - 0.05);
          audio.playbackRate = slow.checked ? 0.75 : 1;
          audio.play().catch(function () {});
        }
        players.forEach(function (a) { if (a !== audio) a.pause(); });
        if (window.speechSynthesis) speechSynthesis.cancel();
        if (audio.readyState < 1) { audio.addEventListener('loadedmetadata', go, { once: true }); audio.load(); } else go();
      }
      // Cards: one sentence at a time with the picture of its scene.
      var card = 0, cardNav = null;
      function showCard(k) {
        card = Math.max(0, Math.min(lines.length - 1, k));
        lines.forEach(function (l, i) { l.classList.toggle('c-on', i === card); });
        pics.forEach(function (f) { if (f) f.classList.toggle('c-on', f === sceneOf[card]); });
        if (cardNav) {
          cardNav.querySelector('.c-pos').textContent = (card + 1) + ' of ' + lines.length;
          cardNav.querySelector('.c-next').disabled = card === lines.length - 1;
          cardNav.querySelector('.c-prev').disabled = card === 0;
        }
      }
      function stepCard(d) {
        var k = card + d; if (k < 0 || k >= lines.length) return;
        showCard(k);
        var top = sceneOf[k] || lines[k];
        // Keep the Back/Next row clear of the bars fixed to the bottom of the screen.
        var lim = window.innerHeight;
        [].forEach.call(document.querySelectorAll('.tabbar, .story-nav'), function (x) { var r = x.getBoundingClientRect(); if (getComputedStyle(x).position === 'fixed' && r.height && r.top > lim / 2) lim = Math.min(lim, r.top); });
        var nb = cardNav ? cardNav.getBoundingClientRect().bottom : lines[k].getBoundingClientRect().bottom;
        if (top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start' });
        else if (nb > lim - 8) window.scrollBy(0, nb - lim + 8);
        document.dispatchEvent(new Event('hw-hide'));
        if ((!audio.paused || (loop && loop.whole)) && (stopAt === null || (loop && loop.whole))) playFrom(k);           // the whole story is playing: carry on from this card
        else if (state.cardAuto !== 0) sayLine(k);                    // otherwise read just this card aloud
      }
      function sayLine(k) { var b = lines[k].querySelector('.l-speak'); if (b && !(oneBtn === b && !audio.paused)) b.click(); }
      if (book) {
        cardNav = el('div', { class: 'card-nav' }, '<button type="button" class="btn primary c-next">← Next</button><span class="c-mid"><span class="c-pos"></span><label class="c-auto"><input type="checkbox"> Read each card aloud</label></span><button type="button" class="btn c-prev">Back →</button>');
        var cAuto = cardNav.querySelector('.c-auto input'); cAuto.checked = state.cardAuto !== 0;
        cAuto.addEventListener('change', function () { state.cardAuto = cAuto.checked ? 1 : 0; save(state); });
        (box.querySelector('.bk-nav') || box.lastElementChild).after(cardNav);
        cardNav.querySelector('.c-next').addEventListener('click', function () { stepCard(1); });
        cardNav.querySelector('.c-prev').addEventListener('click', function () { stepCard(-1); });
        document.addEventListener('keydown', function (e) {
          if (state.storyView !== 'cards' || reelOn || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
          if (e.key === 'ArrowLeft') stepCard(1); else if (e.key === 'ArrowRight') stepCard(-1);
        });
        var sx = null;
        box.addEventListener('touchstart', function (e) { sx = state.storyView === 'cards' && e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
        box.addEventListener('touchend', function (e) {
          if (sx === null) return;
          var dx = e.changedTouches[0].clientX - sx; sx = null;
          if (Math.abs(dx) > 60) stepCard(dx > 0 ? 1 : -1); // drag to the right for the next card, as when turning an Arabic page
        }, { passive: true });
      }
      // Stories: a full-screen player, one sentence a screen, that moves on by itself. Arabic runs right to left, so tap the left side for the next sentence and the right for the one before.
      var reel = null, reelOn = false, reelIdx = -1, reelPic = null, rq = {};
      function reelShow(k) {
        if (k === reelIdx) return;
        reelIdx = k;
        document.dispatchEvent(new Event('hw-hide'));
        rq.ar.innerHTML = lines[k].querySelector(':scope > .ar').innerHTML;
        [].forEach.call(rq.ar.querySelectorAll('.hw'), function (w) { w.removeAttribute('tabindex'); w.removeAttribute('role'); w.classList.remove('on'); });
        // Word by word: every word of the sentence with its meaning underneath.
        rq.words.textContent = ''; rq.words.hidden = !state.wordsOpen;
        if (state.wordsOpen) [].forEach.call(rq.ar.querySelectorAll('.w'), function (w) {
          var c = el('span', { class: 'reel-w' }); c.appendChild(el('span', { class: 'ar', lang: 'ar', dir: 'rtl' }, '')).textContent = w.textContent.replace(/[؟،.!:«»“”"]/g, '');
          c.appendChild(el('span', { class: 'en' }, '')).textContent = w.dataset.tip || '';
          rq.words.appendChild(c);
        });
        rq.en.textContent = lines[k].querySelector(':scope > .en').textContent;
        var urS = lines[k].querySelector(':scope > .ur'); rq.ur.textContent = urS ? urS.textContent : ''; rq.ur.hidden = !urS;
        rq.count.textContent = (k + 1) + ' / ' + lines.length;
        if (sceneOf[k] !== reelPic) {
          reelPic = sceneOf[k];
          rq.pic.innerHTML = reelPic ? reelPic.innerHTML : '';
          var im = reelPic && reelPic.querySelector('img');
          rq.bg.style.backgroundImage = im ? 'url("' + im.getAttribute('src') + '")' : '';
        }
      }
      function reelBars(t) {
        rq.bars.forEach(function (b, i) {
          var a = +lines[i].dataset.t, z = lines[i + 1] ? +lines[i + 1].dataset.t : (audio.duration || a + 4);
          b.style.width = (Math.max(0, Math.min(1, (t - a) / (z - a))) * 100) + '%';
        });
      }
      function reelGo(k) {
        if (k >= lines.length) { audio.pause(); reelEnd(); return; }
        k = Math.max(0, k); reelEndOff();
        reelShow(k); reelBars(+lines[k].dataset.t); playFrom(k);
      }
      // The end of the story: play again, do the picture quiz, or go on to the next story (by itself after a few seconds, if wanted).
      var endTimer = null, nextA = document.querySelector('.story-nav a.next'), nextUrl = nextA && /^story-\d+\.html$/.test(nextA.getAttribute('href')) ? nextA.getAttribute('href') : '';
      function reelEndOff() { clearInterval(endTimer); endTimer = null; if (rq.end) rq.end.hidden = true; }
      function reelEnd() {
        reelBars(Infinity); document.dispatchEvent(new Event('hw-hide'));
        rq.end.hidden = false; clearInterval(endTimer); endTimer = null;
        var cnt = rq.end.querySelector('.reel-cnt'), left = 6;
        cnt.textContent = '';
        if (nextUrl && state.autoNext !== 0) {
          cnt.textContent = 'Next story in ' + left + '…';
          endTimer = setInterval(function () {
            left--; cnt.textContent = 'Next story in ' + left + '…';
            if (left <= 0) { clearInterval(endTimer); endTimer = null; location.href = nextUrl + '#stories'; }
          }, 1000);
        }
        (rq.end.querySelector('.reel-go') || rq.end.querySelector('.reel-again')).focus();
      }
      function reelClose() {
        if (!reelOn) return;
        reelEndOff(); document.dispatchEvent(new Event('hw-hide'));
        reelOn = false; playReq++; audio.pause(); reel.hidden = true; document.documentElement.classList.remove('reel-lock');
        var o = bar.querySelector('.reel-open'); if (o) o.focus();
      }
      function reelOpen() {
        if (!reel) {
          reel = el('div', { class: 'reel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Story player' },
            '<div class="reel-bg"></div><div class="reel-in">' +
            '<div class="reel-bars">' + lines.map(function () { return '<i><b></b></i>'; }).join('') + '</div>' +
            '<div class="reel-top"><span class="reel-count"></span><button type="button" class="reel-x" aria-label="Close">✕</button></div>' +
            '<div class="reel-pic s-pic"></div>' +
            '<div class="reel-txt"><span class="ar" lang="ar" dir="rtl"></span><div class="reel-words" dir="rtl" hidden></div><span class="en"></span><span class="ur" lang="ur" dir="rtl" hidden></span></div>' +
            '<div class="reel-ctl">' + (document.body.dataset.story ? '<button type="button" class="reel-step reel-rep" aria-label="Repeat each sentence" title="Repeat each sentence">' + ic('repeat') + '</button>' : '') + '<button type="button" class="reel-step reel-next" aria-label="Next sentence">←</button><button type="button" class="reel-pp" aria-label="Pause">⏸</button><button type="button" class="reel-step reel-prev" aria-label="Previous sentence">→</button>' + (document.body.dataset.story ? '<button type="button" class="reel-step reel-set" aria-label="Story settings" title="Settings">' + ic('settings') + '</button>' : '') + '</div>' +
            '<div class="reel-end" hidden><span class="ar" lang="ar" dir="rtl">النِّهَايَةُ</span><b>The end</b><span class="reel-cnt" aria-live="polite"></span>' +
            (nextUrl ? '<a class="btn primary reel-go" href="' + nextUrl + '#stories">← Next story</a>' : '') +
            '<button type="button" class="btn reel-again">↻ Play again</button>' +
            (document.getElementById('pic-quiz') ? '<button type="button" class="btn reel-quiz">🖼 Picture quiz</button>' : '') +
            (nextUrl ? '<label class="reel-auto"><input type="checkbox"> Go on to the next story by itself</label>' : '') + '</div></div>');
          document.body.appendChild(reel);
          rq = { ar: reel.querySelector('.reel-txt .ar'), en: reel.querySelector('.reel-txt .en'), ur: reel.querySelector('.reel-txt .ur'), count: reel.querySelector('.reel-count'), pic: reel.querySelector('.reel-pic'),
            bg: reel.querySelector('.reel-bg'), pp: reel.querySelector('.reel-pp'), words: reel.querySelector('.reel-words'), end: reel.querySelector('.reel-end'), bars: [].slice.call(reel.querySelectorAll('.reel-bars b')) };
          reel.querySelector('.reel-x').addEventListener('click', reelClose);
          reel.querySelector('.reel-next').addEventListener('click', function () { reelGo(reelIdx + 1); });
          reel.querySelector('.reel-prev').addEventListener('click', function () { reelGo(reelIdx - 1); });
          // A tap on a word shows its meaning and holds the story; a tap anywhere else moves on (left side) or back (right side).
          var rRep = reel.querySelector('.reel-rep'), rSet = reel.querySelector('.reel-set');
          if (rRep) rRep.addEventListener('click', function () { if (dockApi) dockApi.rep(); });
          if (rSet) rSet.addEventListener('click', function () { if (dockApi) dockApi.open(); });
          reel.querySelector('.reel-in').addEventListener('click', function (e) {
            if (e.target.closest('button, a, label, .reel-end')) return;
            if (e.target.closest('.hw')) { audio.pause(); return; }
            if (document.querySelector('.hw-pop:not([hidden])')) { document.dispatchEvent(new Event('hw-hide')); return; }
            if (!rq.end.hidden) return;
            var r = this.getBoundingClientRect();
            reelGo(reelIdx + (e.clientX - r.left < r.width * 0.68 ? 1 : -1));
          });
          rq.end.querySelector('.reel-again').addEventListener('click', function () { reelGo(0); });
          var qz = rq.end.querySelector('.reel-quiz');
          if (qz) qz.addEventListener('click', function () { reelClose(); document.getElementById('pic-quiz').scrollIntoView(); });
          var au = rq.end.querySelector('.reel-auto input');
          if (au) { au.checked = state.autoNext !== 0; au.addEventListener('change', function () { state.autoNext = au.checked ? 1 : 0; save(state); reelEnd(); }); }
          audio.addEventListener('ended', function () { if (reelOn) reelEnd(); });
          rq.pp.addEventListener('click', function () {
            if (loop) { var pk = loop.k, pu = urOn(); endOne(); audio.pause(); if (pu) audio.currentTime = +lines[pk].dataset.t; playReq++; label(); } else if (audio.ended || !rq.end.hidden) reelGo(0); else if (audio.paused && stepping()) playFrom(reelIdx); else if (audio.paused) { audio.playbackRate = slow.checked ? 0.75 : 1; audio.play().catch(function () {}); } else audio.pause();
          });
          document.addEventListener('keydown', function (e) {
            if (!reelOn) return;
            if (e.key === 'Escape') reelClose();
            else if (e.key === 'ArrowLeft') reelGo(reelIdx + 1);
            else if (e.key === 'ArrowRight') reelGo(reelIdx - 1);
            else if (e.key === ' ') { e.preventDefault(); rq.pp.click(); }
          });
        }
        endOne();
        var start = 0;
        if (audio.currentTime > 0 && !audio.ended) lines.forEach(function (l, k) { if (audio.currentTime + 0.15 >= +l.dataset.t) start = k; });
        reelOn = true; reelIdx = -1; reel.hidden = false; document.documentElement.classList.add('reel-lock');
        if (dockApi) dockApi.paint();
        reelGo(start); label(); rq.pp.focus();
      }
      if (book) {
        bar.querySelector('.reel-open').addEventListener('click', reelOpen); paintView();
        buildPicQuiz();
        // Arriving from the end of the story before: open the player straight away. If the browser will not start sound without a tap, it waits on ▶.
        if (location.hash === '#stories') { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} setTimeout(reelOpen, 60); }
      }
      // Picture quiz: a picture with one label hidden; pick the word that belongs there.
      function buildPicQuiz() {
        var pins = [];
        pics.forEach(function (f) {
          if (f) [].forEach.call(f.querySelectorAll('.pin'), function (pn) {
            pins.push({ src: f.querySelector('img').getAttribute('src'), x: pn.style.left, y: pn.style.top, ar: pn.querySelector('.ar').textContent, en: pn.querySelector('.en').textContent });
          });
        });
        var uniq = pins.map(function (x) { return x.ar; }).filter(function (a, i, all) { return all.indexOf(a) === i; });
        if (uniq.length < 4) return;
        function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
        var sec = el('section', { class: 'pic-quiz', id: 'pic-quiz' },
          '<h3>Picture quiz</h3><p class="pq-ask">Which word belongs where the <b>?</b> is?</p>' +
          '<div class="pq-body"><figure class="s-pic pq-pic"><img alt="" width="1200" height="800"><span class="pin pq-mark"></span></figure>' +
          '<div class="pq-side"><div class="pq-opts"></div><p class="pq-say" aria-live="polite"></p><div class="pq-foot"><span class="pq-pos"></span><button type="button" class="btn primary pq-next" hidden>Next →</button></div></div></div>');
        box.after(sec);
        var img = sec.querySelector('img'), mark = sec.querySelector('.pq-mark'), opts = sec.querySelector('.pq-opts'), say = sec.querySelector('.pq-say'),
            pos = sec.querySelector('.pq-pos'), next = sec.querySelector('.pq-next'), body = sec.querySelector('.pq-body'), qs = [], qi = 0, right = 0;
        function ask() {
          var q = qs[qi];
          body.hidden = false; img.src = q.src; mark.style.left = q.x; mark.style.top = q.y; mark.textContent = '?'; mark.classList.remove('shown');
          say.textContent = ''; next.hidden = true; pos.textContent = 'Picture ' + (qi + 1) + ' of ' + qs.length;
          opts.textContent = '';
          mix([q.ar].concat(mix(uniq.filter(function (a) { return a !== q.ar; })).slice(0, 3))).forEach(function (a) {
            var b = el('button', { type: 'button', class: 'btn pq-opt' }, ''); b.appendChild(el('span', { class: 'ar', lang: 'ar', dir: 'rtl' }, '')).textContent = a;
            b.addEventListener('click', function () {
              if (!next.hidden) return;
              var ok = a === q.ar; if (ok) right++;
              [].forEach.call(opts.children, function (o) { o.disabled = true; if (o.textContent === q.ar) o.classList.add('correct'); });
              if (!ok) b.classList.add('wrong');
              mark.textContent = ''; mark.classList.add('shown');
              mark.appendChild(el('span', { class: 'ar', lang: 'ar', dir: 'rtl' }, '')).textContent = q.ar; mark.appendChild(el('span', { class: 'en' }, '')).textContent = q.en;
              say.textContent = (ok ? 'Yes: ' : 'It is ') + q.ar + ' — ' + q.en + '.';
              if ((window.ArabicWordAudio || {})[q.ar] && !storyPlaying()) window.ArabicLessons.say(q.ar);
              next.hidden = false; next.textContent = qi === qs.length - 1 ? 'See my score' : 'Next →'; next.focus();
            });
            opts.appendChild(b);
          });
        }
        function start() { qs = mix(pins).slice(0, 8); qi = 0; right = 0; ask(); }
        next.addEventListener('click', function () {
          if (++qi < qs.length) { ask(); return; }
          if (qi > qs.length) { start(); return; }
          body.querySelector('.pq-pic').hidden = true; opts.textContent = ''; say.textContent = 'You got ' + right + ' of ' + qs.length + ' right.';
          pos.textContent = ''; next.textContent = '↻ Try again'; next.hidden = false;
        });
        var startAgain = start; start = function () { body.querySelector('.pq-pic').hidden = false; startAgain(); };
        start();
      }
      // Light up the word being read. The recordings carry no word timings, so each sentence's time is shared out by the length of its words.
      var kEl = null;
      function kClear() { if (kEl) kEl.classList.remove('say'); kEl = null; }
      function karaoke() {
        if (audio.paused) { kClear(); return; }
        requestAnimationFrame(karaoke);
        if (state.karaoke === 0) { kClear(); return; }
        var t = audio.currentTime, k = -1;
        lines.forEach(function (l, i) { if (t >= +l.dataset.t) k = i; });
        if (k < 0 || (reelOn && k !== reelIdx)) { kClear(); return; }
        var ws = (reelOn ? rq.ar : lines[k].querySelector(':scope > .ar')).querySelectorAll('.w');
        if (!ws.length) { kClear(); return; }
        var a = +lines[k].dataset.t, z = lines[k + 1] ? +lines[k + 1].dataset.t : (audio.duration || a + 4), len = z - a;
        var f = (t - a) / Math.max(0.2, len - Math.min(0.55, len * 0.14)), sum = 0, acc = 0, pick = ws[ws.length - 1], wt = [];
        [].forEach.call(ws, function (w) { var n = w.textContent.replace(/[^\u0621-\u064A]/g, '').length + 1.5 + (/[،.؟:!]/.test(w.textContent) ? 2 : 0); wt.push(n); sum += n; });
        for (var i = 0; i < wt.length; i++) { acc += wt[i]; if (f * sum < acc) { pick = ws[i]; break; } }
        if (f >= 1) pick = null;
        if (pick !== kEl) { kClear(); kEl = pick; if (kEl) kEl.classList.add('say'); }
      }
      audio.addEventListener('play', function () { requestAnimationFrame(karaoke); });
      var shown = -1, stopAt = null, oneBtn = null;
      function mark() {
        if (!box.offsetParent && !audio.paused) { audio.pause(); return; } // moved on to another step
        var t = audio.currentTime + 0.15, cur = -1;
        lines.forEach(function (l, k) { if (t >= +l.dataset.t) cur = k; });
        lines.forEach(function (l, k) { l.classList.toggle('now', (k === cur && !audio.paused) || k === urK); });
        if (cur >= 0 && !audio.paused && stopAt === null) lastK = cur;
        if (reelOn) { if (cur >= 0 && !audio.paused) reelShow(cur); reelBars(audio.ended ? Infinity : audio.currentTime); return; }
        if (book && cur >= 0 && !audio.paused && isBook()) book.showLine(cur);
        if (audio.paused) { if (!loop) shown = -1; return; }
        var free = stopAt === null || (loop && loop.whole);
        if (cur >= 0 && cur !== card && free && state.storyView === 'cards') showCard(cur);
        // Follow the story: when a new sentence starts outside the comfortable part of the screen, bring it to the middle.
        if (cur >= 0 && cur !== shown && free) {
          var prev = shown; shown = cur;
          var r = lines[cur].getBoundingClientRect(), h = window.innerHeight;
          // The reader scrolled away on purpose (to the questions, say): leave the page where it is.
          var pr = prev >= 0 ? lines[prev].getBoundingClientRect() : null;
          if (pr && pr.height && (pr.bottom < 0 || pr.top > h)) return;
          if (r.height && (r.top < h * 0.15 || r.bottom > h * 0.8)) {
            var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: Math.max(0, window.pageYOffset + r.top + r.height / 2 - h / 2), behavior: calm ? 'auto' : 'smooth' });
          }
        }
      }
      function label() {
        var off = audio.paused && !loop;
        play.textContent = off ? '▶' : '⏸'; play.setAttribute('aria-label', off ? 'Play the story' : 'Pause');
        if (dockPlay) { dockPlay.textContent = play.textContent; dockPlay.setAttribute('aria-label', play.getAttribute('aria-label')); }
        if (rq.pp) { rq.pp.textContent = audio.ended && !loop ? '↻' : off ? '▶' : '⏸'; rq.pp.setAttribute('aria-label', audio.ended ? 'Play again' : audio.paused ? 'Play' : 'Pause'); }
      }
      audio.addEventListener('timeupdate', mark);
      ['play', 'pause', 'ended'].forEach(function (ev) { audio.addEventListener(ev, function () { label(); mark(); }); });
      audio.addEventListener('error', function () { play.textContent = '✕'; play.title = 'Audio unavailable'; });
      play.addEventListener('click', function () {
        if (loop) { var pk = loop.k, pu = urOn(); endOne(); audio.pause(); if (pu) audio.currentTime = +lines[pk].dataset.t; playReq++; label(); return; } // with the Urdu voice, ▶ starts this sentence again
        endOne();
        if (!audio.paused) { audio.pause(); playReq++; return; }
        if (stepping()) { playFrom(audio.ended ? 0 : lineAt(audio.currentTime)); return; }
        // Cards: start from the card on screen, not from where the recording last stopped.
        if (state.storyView === 'cards' && !audio.ended) { var c = 0; lines.forEach(function (l, k) { if (audio.currentTime + 0.15 >= +l.dataset.t) c = k; }); if (c !== card) { playFrom(card); return; } }
        players.forEach(function (a) { if (a !== audio) a.pause(); });
        if (window.speechSynthesis) speechSynthesis.cancel();
        audio.playbackRate = slow.checked ? 0.75 : 1;
        audio.play().catch(function () {});
      });
      slow.addEventListener('change', function () { audio.playbackRate = slow.checked ? 0.75 : 1; });
      bar.querySelector('.tr').addEventListener('click', function () { state.hideEn = !state.hideEn; save(state); paintHide(); });
      // A speaker on every sentence plays just that sentence from the story recording.
      function endOne() { clearTimeout(gapT); gapT = null; stopUr(); var was = loop; loop = null; stopAt = null; if (oneBtn) oneBtn.classList.remove('playing'); oneBtn = null; if (was) label(); }
      // Repeat: each sentence can play several times, with time after it to say it aloud, or stop after it.
      var loop = null, gapT = null, lastK = -1;
      function repTimes() { var r = state.rep == null ? 1 : +state.rep; return r === 0 ? Infinity : r; }
      function repeating() { return repTimes() !== 1 || (state.after || 'go') !== 'go'; }
      // Urdu voice: after each Arabic sentence its Urdu meaning is read from a second recording (data-ur-src, with one start time per sentence in data-ur-t).
      var urT = (box.dataset.urT || '').split(',').map(Number), urAudio = null, urRaf = 0, urK = -1;
      function urOn() { return !!(state.urVoice && box.dataset.urSrc && urT.length === lines.length); }
      function stepping() { return repeating() || urOn(); }
      function stopUr() { cancelAnimationFrame(urRaf); if (urAudio) urAudio.pause(); if (urK >= 0) { lines[urK].classList.remove('now', 'ur-now'); urK = -1; } }
      function playUr(k, done) {
        if (!urAudio) { urAudio = new Audio(); urAudio.preload = 'auto'; urAudio.src = box.dataset.urSrc; }
        var to = k + 1 < urT.length ? urT[k + 1] - 0.1 : Infinity;
        function tick() {
          if (urK !== k) return;
          if (urAudio.ended || urAudio.currentTime >= to) { stopUr(); done(); return; }
          if (urAudio.paused) { endOne(); label(); return; } // paused from elsewhere
          urRaf = requestAnimationFrame(tick);
        }
        function go() {
          if (!loop || loop.k !== k) return;
          urAudio.currentTime = urT[k]; urK = k; lines[k].classList.add('now', 'ur-now');
          urAudio.play().then(tick).catch(function () { stopUr(); done(); });
        }
        if (urAudio.readyState < 1) { urAudio.addEventListener('loadedmetadata', go, { once: true }); urAudio.addEventListener('error', done, { once: true }); urAudio.load(); } else go();
      }
      function lineAt(t) { var c = 0; lines.forEach(function (l, k) { if (t + 0.15 >= +l.dataset.t) c = k; }); return c; }
      function lineEnd(k) { return lines[k + 1] ? +lines[k + 1].dataset.t - 0.12 : (isFinite(audio.duration) ? audio.duration - 0.05 : Infinity); }
      function playLine(k, whole, btn, left) {
        clearTimeout(gapT); gapT = null;
        players.forEach(function (a) { if (a !== audio) a.pause(); });
        if (window.speechSynthesis) speechSynthesis.cancel();
        loop = { k: k, whole: whole, left: left }; lastK = k; oneBtn = btn; if (btn) btn.classList.add('playing');
        stopAt = lineEnd(k);
        audio.currentTime = Math.max(0, +lines[k].dataset.t - 0.05);
        audio.playbackRate = slow.checked ? 0.75 : 1;
        audio.play().then(function () { stopAt = lineEnd(k); label(); watch(); }).catch(function () { endOne(); });
        if (reelOn) reelShow(k);
        if (state.storyView === 'cards' && whole) showCard(k);
      }
      function lineDone() {
        audio.pause();
        if (!loop) { endOne(); return; }
        var k = loop.k, left = loop.left - 1, rate = audio.playbackRate || 1, after = state.after || 'go';
        var say = after === 'gap' ? (lineEnd(k) - +lines[k].dataset.t) / rate + 0.8 : 0;  // time to say it aloud
        if (left > 0) { gapT = setTimeout(function () { if (loop) playLine(k, loop.whole, oneBtn, left); }, (say || 0.6) * 1000); return; }
        if (urOn()) { gapT = setTimeout(function () { if (loop && loop.k === k) playUr(k, function () { if (loop && loop.k === k) lineAfter(k, 0); }); }, (say || 0.3) * 1000); return; }
        lineAfter(k, say);
      }
      // The sentence (and its Urdu, when that is on) is finished: go on, stop, or end.
      function lineAfter(k, say) {
        var after = state.after || 'go';
        if (!loop.whole || k + 1 >= lines.length) {
          var whole = loop.whole; endOne();
          if (whole && k + 1 >= lines.length) { audio.currentTime = isFinite(audio.duration) ? audio.duration : audio.currentTime; if (reelOn) reelEnd(); }
          label(); return;
        }
        if (after === 'stop') { endOne(); audio.currentTime = +lines[k + 1].dataset.t; label(); return; } // ▶ carries on with the next sentence
        gapT = setTimeout(function () { if (loop) playLine(k + 1, true, null, repTimes()); }, (say || 0.25) * 1000);
      }
      function watch() {
        if (stopAt === null) return;
        if (loop && audio.ended) { lineDone(); return; }
        if (audio.paused || audio.ended) { endOne(); label(); return; }  // paused from elsewhere
        if (audio.currentTime >= stopAt) { if (loop) lineDone(); else { audio.pause(); endOne(); } return; }
        requestAnimationFrame(watch);
      }
      lines.forEach(function (l, k) {
        var sp = el('button', { type: 'button', class: 'q-speak l-speak', 'aria-label': 'Listen to this sentence' }, '🔊');
        l.prepend(sp);
        sp.addEventListener('click', function () {
          if (oneBtn === sp && (!audio.paused || loop)) { audio.pause(); endOne(); return; }
          endOne();
          if (stepping()) { var go1 = function () { playLine(k, false, sp, repTimes()); }; if (audio.readyState < 1) { audio.addEventListener('loadedmetadata', go1, { once: true }); audio.load(); } else go1(); return; }
          players.forEach(function (a) { if (a !== audio) a.pause(); });
          if (window.speechSynthesis) speechSynthesis.cancel();
          function go() {
            audio.currentTime = Math.max(0, +l.dataset.t - 0.05);
            audio.playbackRate = slow.checked ? 0.75 : 1;
            audio.play().then(function () {
              stopAt = lines[k + 1] ? +lines[k + 1].dataset.t - 0.12 : Infinity;
              oneBtn = sp; lastK = k; sp.classList.add('playing'); watch();
            }).catch(function () {});
          }
          if (audio.readyState < 1) { audio.addEventListener('loadedmetadata', go, { once: true }); audio.load(); } else go();
        });
        l.addEventListener('click', function (e) {
          if (e.target.closest('.ar') || e.target.closest('button') || e.target.closest('.word-row') || e.target.closest('.split-note')) return;
          if (state.storyView === 'cards') sp.click(); else l.classList.toggle('flip'); // a card is tapped to hear it; in a list a tap hides or shows its translation
        });
      });
      // Controls within thumb reach: a bar across the bottom of the screen (resting on the tab bar on a phone), and a sheet with the story settings.
      if (document.body.dataset.story && !players.length) (function () {
        var dock = el('div', { class: 'story-dock', role: 'toolbar', 'aria-label': 'Story controls' },
          '<span class="d-prog" aria-hidden="true"><i></i></span>' +
          '<button type="button" class="d-rep" aria-label="Repeat each sentence" title="Repeat each sentence">🔁</button>' +
          '<button type="button" class="d-prev" aria-label="Sentence before" title="Sentence before">⏮</button>' +
          '<button type="button" class="d-play" aria-label="Play the story">▶</button>' +
          '<button type="button" class="d-next" aria-label="Next sentence" title="Next sentence">⏭</button>' +
          '<button type="button" class="d-set" aria-label="Story settings" aria-expanded="false" title="Settings">⚙</button>');
        // A thin line along the top of the bar shows how far the story has been read.
        var prog = dock.querySelector('.d-prog i');
        audio.addEventListener('timeupdate', function () { if (audio.duration) prog.style.width = Math.min(100, audio.currentTime / audio.duration * 100) + '%'; });
        var seg = function (name, items) {
          return '<div class="seg" role="group" data-seg="' + name + '">' + items.map(function (x) { return '<button type="button" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
        };
        var sheet = el('div', { class: 'tools-panel story-sheet', role: 'dialog', 'aria-label': 'Story settings' },
          '<div class="sh-head"><b>Story settings</b><button type="button" class="sh-x" aria-label="Close">✕</button></div>' +
          '<b>Repeat each sentence</b>' + seg('rep', [['1', 'Once'], ['2', '2×'], ['3', '3×'], ['5', '5×'], ['0', '∞']]) +
          '<b>After each sentence</b>' + seg('after', [['go', '▶ Go on'], ['gap', '🗣 Wait, I say it'], ['stop', '⏸ Stop']]) +
          '<b>Speed</b>' + seg('speed', [['1', 'Normal'], ['0.75', '🐢 Slow']]) +
          (box.dataset.urSrc ? '<b>Urdu voice (اردو آواز)</b>' + seg('urv', [['0', 'Off'], ['1', '🔊 After each sentence']]) : '') +
          '<b>Show</b><label><input type="checkbox" data-show="en"> 🌐 English translation</label>' +
          (document.querySelector('.s-line .ur') ? '<label><input type="checkbox" data-show="ur"> 📖 Urdu translation (اردو)</label>' : '') +
          '<label><input type="checkbox" data-show="words"> 🧩 Word-by-word meanings</label>' +
          '<label><input type="checkbox" data-show="kar"> ✨ Light up each word as it is read</label>' +
          (book ? '<b>View</b>' + seg('view', [['list', '☰ List'], ['cards', '🃏 Cards'], ['reel', '▶ Stories']]) : ''));
        sheet.hidden = true;
        document.body.appendChild(sheet); document.body.appendChild(dock); document.body.classList.add('has-dock');
        dockPlay = dock.querySelector('.d-play');
        sheet.addEventListener('change', onPanelChange);
        function paintSheet() {
          var v = { urv: state.urVoice ? '1' : '0', rep: String(state.rep == null ? 1 : state.rep), after: state.after || 'go', speed: slow.checked ? '0.75' : '1', view: state.storyView === 'cards' ? 'cards' : 'list' };
          [].forEach.call(sheet.querySelectorAll('.seg'), function (g) {
            [].forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === v[g.dataset.seg])); });
          });
          var on = repeating(), rp = dock.querySelector('.d-rep');
          rp.classList.toggle('on', on); rp.setAttribute('aria-pressed', String(on));
          rp.dataset.n = repTimes() === Infinity ? '∞' : repTimes() > 1 ? repTimes() + '×' : '';
          var rr = document.querySelector('.reel-rep');
          if (rr) { rr.classList.toggle('on', on); rr.setAttribute('aria-pressed', String(on)); rr.dataset.n = rp.dataset.n; }
          paintHide();
        }
        sheet.addEventListener('click', function (e) {
          if (e.target.closest('.sh-x')) { openSheet(false); return; }
          var b = e.target.closest('.seg button'); if (!b) return;
          var g = b.parentNode.dataset.seg, v = b.dataset.v;
          if (g === 'rep') state.rep = +v;
          else if (g === 'after') state.after = v;
          else if (g === 'urv') {
            state.urVoice = v === '1' ? 1 : 0;
            // Already playing: carry on from this sentence in the new way.
            if (loop) { var uk = loop.k, uw = loop.whole; endOne(); if (stepping()) playLine(uk, uw, null, repTimes()); else playFrom(uk); }
            else if (!audio.paused) { var uk2 = lastK >= 0 ? lastK : lineAt(audio.currentTime); endOne(); playFrom(uk2); }
          }
          else if (g === 'speed') { slow.checked = v !== '1'; slow.dispatchEvent(new Event('change')); }
          else if (g === 'view') {
            if (v === 'reel') { openSheet(false); var ro = bar.querySelector('.reel-open'); if (ro) ro.click(); return; }
            var vb = bar.querySelector('[data-view="' + v + '"]'); if (vb) vb.click();
          }
          save(state); paintSheet();
        });
        function openSheet(on) {
          sheet.hidden = !on; dock.querySelector('.d-set').setAttribute('aria-expanded', String(on));
          sheet.classList.toggle('on-reel', on && reelOn);
          if (on) { paintSheet(); place(); }
        }
        // Sit just above whatever bar is fixed to the bottom of the screen.
        function place() {
          var lim = window.innerHeight;
          [].forEach.call(document.querySelectorAll('.tabbar, .story-nav'), function (x) { var r = x.getBoundingClientRect(); if (getComputedStyle(x).position === 'fixed' && r.height && r.top > lim / 2) lim = Math.min(lim, r.top); });
          var gap = window.innerHeight - lim;
          dock.style.bottom = gap + 'px'; dock.classList.toggle('stacked', gap > 0); sheet.style.bottom = (gap + dock.offsetHeight + 8) + 'px';
        }
        place(); window.addEventListener('resize', place);
        var cur = function () { return loop ? loop.k : lastK; };
        function toggleRep() {
            // One tap: say each sentence three times with time to repeat it; tap again to switch it off.
            if (repeating()) { state.rep = 1; state.after = 'go'; } else { state.rep = 3; state.after = 'gap'; }
            save(state); paintSheet();
            if (loop) { var k = loop.k, wh = loop.whole; endOne(); if (stepping()) playLine(k, wh, null, repTimes()); else playFrom(k); }
            else if (!audio.paused) { var k2 = lastK >= 0 ? lastK : lineAt(audio.currentTime); endOne(); playFrom(k2); } // already playing: start repeating this sentence now
          
        }
        dockApi = { rep: toggleRep, open: function () { openSheet(sheet.hidden); }, paint: paintSheet };
        dock.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.classList.contains('d-play')) play.click();
          else if (b.classList.contains('d-next')) { endOne(); playFrom(Math.min(lines.length - 1, cur() + 1)); }
          else if (b.classList.contains('d-prev')) { endOne(); playFrom(Math.max(0, cur() - 1)); }
          else if (b.classList.contains('d-rep')) toggleRep();
          else if (b.classList.contains('d-set')) openSheet(sheet.hidden);
        });
        document.addEventListener('click', function (e) { if (!sheet.hidden && !sheet.contains(e.target) && !dock.contains(e.target) && !(e.target.closest && e.target.closest('.reel-set, .reel-rep'))) openSheet(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) openSheet(false); });
        paintSheet();
      })();
      players.push(audio);
    });
    paintHide(); paintTools();
  }

  // Offline copy: a service worker saves the pages and recordings on this device (see sw.js).
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
        navigator.serviceWorker.addEventListener('message', function (e) {
          var s = e.data && e.data.offline, line = document.querySelector('.site-foot .foot-line, .site-foot');
          if (!s || !line || line.querySelector('.offline-state')) return;
          var span = document.createElement('span'); span.className = 'offline-state';
          span.textContent = s.saved >= s.total ? ' · ✓ Saved on this device, works offline' : ' · Saving for offline use: ' + s.saved + ' of ' + s.total + ' files';
          line.appendChild(span);
        });
        if (reg.active) reg.active.postMessage('fill');
      }).catch(function () {});
    });
  }
  // "Save all recordings" on the home page: everything in offline-files.json, `more` (not saved by itself) first.
  // Stopping half way loses nothing: files already saved are skipped the next time.
  window.addEventListener('load', function () {
    var box = document.getElementById('save-all');
    if (!box || !window.caches || !('serviceWorker' in navigator)) return;
    var b = document.getElementById('save-all-btn'), line = document.getElementById('save-all-state'), busy = false;
    box.hidden = false;
    b.addEventListener('click', function () {
      if (busy) return;
      busy = true; b.disabled = true; line.textContent = 'Starting…';
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      var done = 0, i = 0, failed = 0, full = false, jobs = [];
      function one() {
        if (i >= jobs.length || full || failed > 7) return Promise.resolve();
        var j = jobs[i++];
        return caches.open(j[0]).then(function (c) {
          return c.match(j[1], { ignoreSearch: true }).then(function (hit) {
            return hit || fetch(j[1]).then(function (r) { if (!r.ok) throw new Error(r.status); return c.put(j[1], r); });
          });
        }).then(function () { done++; failed = 0; if (done % 10 === 0) line.textContent = 'Saving: ' + done + ' of ' + jobs.length + ' files. Keep this page open.'; },
          function (e) { failed++; if (e && e.name === 'QuotaExceededError') full = true; }).then(one);
      }
      fetch('offline-files.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (l) {
        jobs = (l.more || []).concat(l.media).map(function (u) { return ['arabic-media-v1', u]; }).concat(l.core.map(function (u) { return ['arabic-core-v1', u]; }));
        return Promise.all([one(), one(), one(), one(), one(), one()]);
      }).catch(function () {}).then(function () {
        var all = jobs.length && done === jobs.length;
        busy = false; b.disabled = false; b.textContent = all ? '✓ All saved' : 'Carry on saving';
        line.textContent = all ? 'All ' + done + ' files are on this device. The recordings play with no internet.' :
          full ? 'This phone has no room left. ' + done + ' of ' + jobs.length + ' files are saved.' :
          (jobs.length ? done + ' of ' + jobs.length + ' files are saved. ' : '') + 'The internet stopped. Press the button to carry on from here.';
      });
    });
  });
  var wordAudio = null;
  (function () { var sc = document.createElement('script'); sc.src = 'js/word-audio.js?v=5'; sc.async = true; document.head.appendChild(sc); })();
  function noVoiceNote() {
    if (document.querySelector('.voice-note')) return;
    var n = document.createElement('div');
    n.className = 'voice-note'; n.setAttribute('role', 'status');
    n.innerHTML = '<b>No Arabic voice on this computer</b><p>Most words here are recorded, but this one uses your device’s own voice, and this browser has none for Arabic. ' +
      'On Windows, open this site in <strong>Microsoft Edge</strong>, or add Arabic under Settings › Time &amp; language › Speech. ' +
      'On a Mac, add an Arabic voice under System Settings › Accessibility › Spoken Content. The story and conversation recordings play everywhere.</p>' +
      '<button type="button" class="btn small">OK</button>';
    n.querySelector('button').addEventListener('click', function () { n.remove(); });
    document.body.appendChild(n);
  }
  window.ArabicLessons = {
    lessons: LESSONS,
    get: function () { return state; },
    // Reads Arabic aloud with the device's own voice (free, nothing is sent by this site).
    // Android often lists no voices yet still speaks when the language is set, so always try.
    canSay: true,
    playing: function () { return storyPlaying(); },
    quiet: function () { if (wordAudio) { wordAudio.onended = null; wordAudio.pause(); } if (window.speechSynthesis) speechSynthesis.cancel(); },
    say: function (text, rate) {
      if (!text) return false;
      // Recorded words first (they play on every computer); anything else uses the device voice.
      var map = window.ArabicWordAudio || {}, clean = function (x) { return x.replace(/[…?؟.]/g, '').replace(/\s+/g, ' ').trim(); };
      var parts = map[clean(String(text))] ? [clean(String(text))] : String(text).split(/\s*\/\s*/).map(clean).filter(Boolean);
      if (parts.length && parts.every(function (x) { return map[x]; })) {
        if (window.speechSynthesis) speechSynthesis.cancel();
        if (wordAudio) { wordAudio.onended = null; wordAudio.pause(); }
        var k = 0;
        (function next() {
          if (k >= parts.length) return;
          var id = String(map[parts[k++]]); while (id.length < 3) id = '0' + id;
          wordAudio = new Audio('audio/w/' + id + '.mp3');
          wordAudio.onended = function () { setTimeout(next, 250); };
          wordAudio.play().catch(function () {});
        })();
        return true;
      }
      if (!('speechSynthesis' in window)) { noVoiceNote(); return false; }
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(text).replace(/\s*\/\s*/g, '، ').replace(/[…?؟]/g, ''));
        var all = speechSynthesis.getVoices();
        var v = all.filter(function (x) { return /^ar/i.test(x.lang); })[0];
        if (v) u.voice = v;
        // A computer that lists voices but none for Arabic stays silent: say so instead of doing nothing.
        else if (all.length) noVoiceNote();
        u.onerror = function (e) { if (e.error !== 'interrupted' && e.error !== 'canceled') noVoiceNote(); };
        u.lang = v ? v.lang : 'ar-SA'; u.rate = rate || 0.8;
        speechSynthesis.speak(u);
        return true;
      } catch (e) { return false; }
    },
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
    var nx = nextUp(), d = doneCount();
    var cont = document.getElementById('continue-btn');
    if (cont) {
      cont.href = nx.file;
      document.getElementById('continue-label').textContent =
        d === LESSONS.length ? 'All done · review' : d === 0 && !state.placement ? 'Start here' : d === 0 ? 'Your starting point' : 'Continue';
      document.getElementById('continue-title').textContent = 'Lesson ' + nx.n + ' · ' + nx.title;
    }
    var lv = document.getElementById('level-line');
    if (lv) {
      lv.classList.toggle('has-level', !!state.placement);
      lv.innerHTML = state.placement
        ? 'Your level: <strong>' + state.placement.label + '</strong> · <a href="assess.html">retake the test</a>'
        : 'Not sure where to begin? <a href="assess.html">Take the 10-minute level test</a>.';
    }

    // Progress strip and story shelf
    var stats = document.getElementById('home-stats');
    if (stats) {
      var ws = state.words || {}, known = 0, learning = 0;
      Object.keys(ws).forEach(function (k) { if (ws[k].k) known++; else if (ws[k].m) learning++; });
      var sn = (state.streak && state.streak.n) || 1;
      stats.innerHTML =
        '<div><b>' + ic('flame') + sn + '</b><small>day' + (sn === 1 ? '' : 's') + ' in a row</small></div>' +
        '<a href="contents.html"><b>' + d + '<i>/' + LESSONS.length + '</i></b><small>lessons done</small></a>' +
        '<a href="vocab.html"><b>' + known + '</b><small>words known</small></a>' +
        '<a href="vocab.html"><b>' + learning + '</b><small>my flip cards</small></a>';
      var wt = document.getElementById('tile-words');
      if (wt) wt.textContent = learning ? learning + ' to review' : 'Flip cards';
    }
    var shelf = document.getElementById('home-stories');
    if (shelf) {
      var STORIES = [
        ['The lion and the mouse', 'الْأَسَدُ وَالْفَأْرُ', 'Easy', 18], ['The thirsty crow', 'الْغُرَابُ الْعَطْشَانُ', 'Easy', 14],
        ['The shepherd boy and the wolf', 'الرَّاعِي وَالذِّئْبُ', 'Medium', 16], ['Juha, his son and the donkey', 'جُحَا وَابْنُهُ وَالْحِمَارُ', 'Medium', 16],
        ['Sami’s match', 'مُبَارَاةُ سَامِي', 'Medium', 14], ['The rabbit and the tortoise', 'الْأَرْنَبُ وَالسُّلَحْفَاةُ', 'Easy', 15],
        ['Yusuf’s Umrah', 'عُمْرَةُ يُوسُفَ', 'Medium', 22],
        ['A visit to Madinah', 'زِيَارَةُ الْمَدِينَةِ', 'Medium', 19],
        ['Lunch at the restaurant', 'الْغَدَاءُ فِي الْمَطْعَمِ', 'Easy', 17],
        ['At the airport', 'فِي الْمَطَارِ', 'Easy', 17],
        ['At the hotel', 'فِي الْفُنْدُقِ', 'Medium', 16],
        ['Where is my father?', 'أَيْنَ أَبِي؟', 'Medium', 17],
        ['Phone and money', 'الْهَاتِفُ وَالنُّقُودُ', 'Medium', 17]
      ];
      var readOf = function (k) {
        var best = null;
        Object.keys(state.scores || {}).forEach(function (id) { if (id.indexOf('story-' + k + '.html:') > -1) best = state.scores[id]; });
        return best;
      };
      var firstNew = 0;
      STORIES.some(function (x, i) { if (readOf(i + 1) == null) { firstNew = i; return true; } return false; });
      shelf.innerHTML = STORIES.map(function (x, i) {
        var best = readOf(i + 1);
        return '<a class="shelf-card' + (best != null ? ' read' : i === firstNew ? ' is-next' : '') + '" href="story-' + (i + 1) + '.html">' +
          '<span class="ar" lang="ar" dir="rtl">' + x[1] + '</span><b>' + x[0] + '</b>' +
          '<small>' + (best != null ? '✓ Read · quiz ' + best + '/5' : x[2] + ' · ' + x[3] + ' sentences') + '</small></a>';
      }).join('');
    }

    var tabs = document.getElementById('part-tabs'), rows = document.getElementById('lesson-rows'), blurb = document.getElementById('part-blurb');
    if (!tabs) return;
    var active = 0;
    PARTS.forEach(function (p, i) { if (nx.n >= p.from && nx.n <= p.to) active = i; });
    tabs.innerHTML = PARTS.map(function (p, i) {
      var name = p.name.split(' · ');
      return '<button type="button" role="tab" data-i="' + i + '"><small>' + name[0] + '</small><span>' + name[1] + '</span></button>';
    }).join('');
    function show(i) {
      active = i;
      var p = PARTS[i];
      [].forEach.call(tabs.children, function (b, k) { b.setAttribute('aria-selected', k === i); });
      blurb.textContent = p.name.split(' · ')[1] + '. ' + p.blurb;
      rows.innerHTML = LESSONS.filter(function (l) { return l.n >= p.from && l.n <= p.to; }).map(function (l) {
        var tag = state.done[l.n] ? 'Done' : l.n === nx.n ? 'Next' : l.n < startAt() ? 'Review' : '';
        return '<a class="row' + (l.n === nx.n ? ' is-next' : '') + '" href="' + l.file + '" data-n="' + l.n + '">' +
          '<span class="num">' + l.n + '</span>' +
          '<span class="row-main"><b>' + l.title + '</b><small>' + l.desc + '</small></span>' +
          (tag ? '<span class="chip' + (tag === 'Next' ? ' beginner' : '') + '">' + tag + '</span>' : '') +
          '<span class="row-ar ar" lang="ar" dir="rtl">' + l.ar + '</span></a>';
      }).join('') + extras(p).map(extraRow).join('');
      paintProgress();
    }
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (b) show(parseInt(b.dataset.i, 10));
    });
    show(active);
  }

  function initContents() {
    buildTopbar(0, false);
    var host = document.getElementById('all-lessons');
    var input = document.getElementById('search');
    var buttons = document.querySelectorAll('.filters button');
    var level = 'all';
    var nx = nextUp();
    var go = document.getElementById('continue-card');
    if (go) {
      var d0 = doneCount();
      go.href = nx.file;
      go.innerHTML = '<span class="cc-label">' + (d0 === LESSONS.length ? 'All done · review' : d0 === 0 && !state.placement ? 'Start here' : d0 === 0 ? 'Your starting point' : 'Continue') + '</span>' +
        '<b>Lesson ' + nx.n + ' · ' + nx.title + '</b><span class="cc-go" aria-hidden="true">→</span>';
    }
    function rowHTML(l) {
      var done = !!state.done[l.n];
      var tag = done ? '' : l.n === nx.n ? 'Next' : l.n < startAt() ? 'Review' : '';
      return '<a class="row' + (l.n === nx.n ? ' is-next' : '') + '" href="' + l.file + '" data-n="' + l.n + '">' +
        '<span class="num">' + l.n + '</span>' +
        '<span class="row-main"><b>' + l.title + '</b><small>' + l.desc + '</small></span>' +
        (tag ? '<span class="chip' + (tag === 'Next' ? ' beginner' : '') + '">' + tag + '</span>' : '') +
        '<span class="row-ar ar" lang="ar" dir="rtl">' + l.ar + '</span></a>';
    }
    function render() {
      var q = (input.value || '').trim().toLowerCase();
      var list = LESSONS.filter(function (l) {
        return (level === 'all' || l.level === level) &&
          (!q || (l.title + ' ' + l.desc + ' ' + l.ar + ' lesson ' + l.n).toLowerCase().indexOf(q) > -1);
      });
      var out = PARTS.map(function (p) {
        var all = LESSONS.filter(function (l) { return l.n >= p.from && l.n <= p.to; });
        var mine = list.filter(function (l) { return l.n >= p.from && l.n <= p.to; });
        var x = extras(p).filter(function (e) {
          return (level === 'all' || level === all[0].level) && (!q || (e.title + ' ' + e.desc + ' ' + e.ar).toLowerCase().indexOf(q) > -1);
        }).map(extraRow).join('');
        if (!mine.length && !x) return '';
        var dn = all.filter(function (l) { return state.done[l.n]; }).length, name = p.name.split(' · ');
        return '<section class="part"><div class="part-head"><h2><small>' + name[0] + '</small>' + name[1] + '</h2>' +
          '<span class="part-count' + (dn === all.length ? ' full' : '') + '">' + dn + ' / ' + all.length + '</span></div>' +
          '<div class="rows">' + mine.map(rowHTML).join('') + x + '</div></section>';
      }).join('');
      host.innerHTML = out || '<p class="empty">No lessons match. Try a different word.</p>';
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

  /* ---------- stories list page ---------- */
  function initStoryList() {
    var cards = [].slice.call(document.querySelectorAll('.story-card[data-story]'));
    if (!cards.length || document.body.dataset.story) return;
    function best(k) {
      var b = null;
      Object.keys(state.scores || {}).forEach(function (id) { if (id.indexOf('story-' + k + '.html:') > -1) b = state.scores[id]; });
      return b;
    }
    var read = 0, next = null;
    cards.forEach(function (c) {
      var b = best(c.dataset.story);
      if (b != null) {
        read++; c.classList.add('read');
        c.querySelector('.t').insertAdjacentHTML('beforeend', '<span class="status">✓ Read · quiz ' + b + '/5 · read again</span>');
      } else if (!next) next = c;
    });
    if (next) { next.classList.add('is-next'); next.querySelector('.t').insertAdjacentHTML('beforeend', '<span class="status">' + (read ? 'Next story →' : 'Start here →') + '</span>'); }
    var txt = document.getElementById('stories-text'), bar = document.getElementById('stories-bar'), go = document.getElementById('story-continue');
    if (txt) txt.textContent = read + ' of ' + cards.length + ' stories read';
    if (bar) bar.style.width = (read / cards.length * 100) + '%';
    if (go && next && read) {
      go.hidden = false; go.href = next.getAttribute('href');
      go.innerHTML = '<span class="cc-label">Continue</span><b>Story ' + next.dataset.story + ' · ' + next.querySelector('b').textContent + '</b><span class="cc-go" aria-hidden="true">→</span>';
    }
  }

  /* ---------- 🔊 on Arabic examples and questions (device voice) ---------- */
  function initSayButtons() {
    if (!window.ArabicLessons.canSay) return;
    function btn(text) {
      var b = el('button', { type: 'button', class: 'ar-say', 'aria-label': 'Hear it', title: 'Hear it' }, '🔊');
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); window.ArabicLessons.say(text); });
      return b;
    }
    // lesson examples
    document.querySelectorAll('.ex > .ar').forEach(function (a) {
      if (a.parentNode.querySelector('.ar-say')) return;
      a.parentNode.classList.add('has-say');
      a.parentNode.insertBefore(btn(a.textContent), a);
    });
    // questions that show Arabic (stories and listening have their own buttons)
    document.querySelectorAll('.q-text').forEach(function (q) {
      if (q.closest('.story-page') || q.querySelector('.ar-say, .q-speak, .split-hint') || q.closest('.q').dataset.clip) return;
      var a = q.querySelector('.ar');
      if (a && /[\u064B-\u0652]/.test(a.textContent)) q.appendChild(btn(a.textContent.replace(/ـ+/g, ' ')));
    });
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var body = document.body;
    var n = parseInt(body.dataset.lesson, 10);
    if (n) initLesson(n);
    else if (body.dataset.page === 'home') initHome();
    else if (body.dataset.page === 'contents') initContents();
    else if (body.dataset.page) buildTopbar(0, false);
    if (body.dataset.page === 'cheat') document.querySelector('.print-btn').addEventListener('click', function () { window.print(); });

    wrapTables(document);
    tableCards(document);
    initHide(document);
    initQuizzes(document, n);
    initDialogues(document);
    initStories(document);
    initStoryList();
    if (body.dataset.page !== 'listen' && body.dataset.page !== 'stories') initSayButtons();
    initSpeech(document);
    var stepMain = document.querySelector('main.lesson, main[data-stepper]');
    if (stepMain) initStepper(stepMain, n ? 'l' + n : body.dataset.page);
    paintProgress();

    // A link on each grammar lesson that opens a YouTube search for the same topic.
    var YT = { 1: 'Arabic grammar nouns ism', 2: 'Arabic grammar masculine and feminine nouns', 3: 'Arabic singular dual plural nouns', 4: 'Arabic grammar i\'rab case endings',
      5: 'Arabic definite and indefinite nouns al tanween', 6: 'Arabic grammar adjectives sifah', 7: 'Arabic idafah possession', 8: 'Arabic demonstratives hadha hadhihi',
      9: 'Arabic pronouns attached and detached', 10: 'Arabic verbs past and present tense for beginners', 11: 'Arabic weak verbs types', 12: 'Arabic verb moods mansub majzum',
      13: 'Arabic nominal and verbal sentences', 14: 'Arabic question words', 15: 'Arabic negation la ma lam lan', 16: 'Arabic verb forms 1 to 10', 17: 'Arabic conditional sentences and relative pronouns' };
    var head = document.querySelector('.lesson-head');
    var lookB = document.querySelector('.topbar .look-btn');
    if (YT[n] && lookB) {
      // also in the top bar, so it is there on every step of the lesson
      var yt = el('a', { class: 'yt-top', target: '_blank', rel: 'noopener', title: 'Watch videos on this topic (opens YouTube)', 'aria-label': 'Watch videos on this topic, opens YouTube',
        href: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(YT[n]) }, '<span aria-hidden="true">▶</span><b>Videos</b>');
      lookB.parentNode.insertBefore(yt, lookB);
    }
    var last = document.querySelector('.lesson-end .minor');
    if (YT[n] && head && last) {
      last.before(el('p', { class: 'yt-line' }, '<a class="yt-link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' +
        encodeURIComponent(YT[n]) + '"><span aria-hidden="true">▶</span> Watch videos on this topic <small>opens YouTube</small></a>'));
    }

    if (!document.querySelector('.site-foot')) {
      document.body.appendChild(el('footer', { class: 'site-foot' },
        '<div class="foot-cols">' +
        '<div class="foot-brand"><b>Arabic Lessons</b><p>Stories, twenty grammar lessons and practice for learners of Arabic. Free to use, with nothing to sign up for.</p></div>' +
        '<div><b>Learn</b><a href="index.html">Home</a><a href="contents.html">All lessons</a><a href="stories.html">Stories</a><a href="assess.html">Level test</a></div>' +
        '<div><b><a href="practise.html">Practise</a></b><a href="vocab.html">Words</a><a href="listen.html">Listen</a><a href="speak.html">Speak</a><a href="phrasebook.html">Phrasebook</a><a href="verbs.html">Verbs</a><a href="noun-game.html">Noun game</a><a href="join-game.html">Joining game</a></div>' +
        '<div><b>Test yourself</b><a href="20_review_test.html">Final test</a><a href="16_verb_doubling.html">Verb forms</a><a href="01_noun.html">Start at lesson 1</a></div>' +
        '</div><div class="foot-line">A learner’s Arabic notebook, shared freely. If it helps you, pass it on. · <a href="contents.html">All lessons</a> · <a href="privacy.html">Privacy</a></div>'));
    }
  });
})();
