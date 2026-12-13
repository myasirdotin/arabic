/* Vocabulary: tick boxes on the story word lists and the flip-card game.
   Everything is kept in this browser's localStorage; nothing is sent anywhere. */
(function () {
  'use strict';
  var A = window.ArabicLessons;
  if (!A) return;
  var words = A.get().words || {};           // { arabic: { en: 'meaning', k: 1 if known } }
  function save() { A.set('words', words); }
  function add(ar, en, src) {
    if (!words[ar]) words[ar] = { en: en, k: 0, s: src };
    else { words[ar].en = en; if (words[ar].s === undefined) words[ar].s = src; }
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function arSpan(t) { return '<span class="ar" lang="ar" dir="rtl">' + esc(t) + '</span>'; }
  function read(doc, src) {   // src: 0 for the stories, otherwise the lesson number
    [].forEach.call(doc.querySelectorAll('.vocab'), function (v) {
      var a = v.querySelector('.ar'), e = v.querySelector('.en');
      if (a && e) add(a.textContent.trim(), e.textContent.trim(), src);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var lesson = parseInt(document.body.dataset.lesson, 10);
    if (document.body.dataset.page === 'stories') ticks(0);
    else if (lesson) ticks(lesson);
    if (document.body.dataset.page === 'vocab') game();
  });

  /* ----- stories page: "I know this" tick on every word ----- */
  function ticks(src) {
    read(document, src); save();
    [].forEach.call(document.querySelectorAll('.vocab'), function (v) {
      var a = v.querySelector('.ar'), ar = a && a.textContent.trim();
      if (!ar || !words[ar]) return;
      var lab = document.createElement('label');
      lab.className = 'know';
      lab.innerHTML = '<input type="checkbox"> I know this';
      var box = lab.firstChild;
      box.checked = !!words[ar].k;
      v.classList.toggle('known', box.checked);
      box.addEventListener('change', function () {
        words[ar].k = box.checked ? 1 : 0; save();
        v.classList.toggle('known', box.checked);
      });
      lab.addEventListener('click', function (e) { e.stopPropagation(); });
      v.appendChild(lab);
    });
  }

  /* ----- vocabulary page: flip cards ----- */
  function game() {
    var card = document.getElementById('card'), front = document.getElementById('card-ar'),
        back = document.getElementById('card-en'), hint = document.getElementById('card-hint'),
        btns = document.getElementById('card-btns'), doneBox = document.getElementById('all-done'),
        count = document.getElementById('counts'), learnList = document.getElementById('learn-list'),
        knownList = document.getElementById('known-list');
    var deck = [], cur = null, review = false;
    var pick = document.getElementById('src-filter'), filter = A.get().wordsFilter || 'all';
    function inFilter(w) { return filter === 'all' || String(words[w].s || 0) === filter; }
    function options() {
      var seen = {};
      Object.keys(words).forEach(function (w) { seen[words[w].s || 0] = (seen[words[w].s || 0] || 0) + 1; });
      var html = '<option value="all">All words (' + Object.keys(words).length + ')</option>';
      Object.keys(seen).map(Number).sort(function (a, b) { return a - b; }).forEach(function (s) {
        var l = A.lessons.filter(function (x) { return x.n === s; })[0];
        html += '<option value="' + s + '">' + (s ? 'Lesson ' + s + (l ? ' · ' + l.title : '') : 'Stories') + ' (' + seen[s] + ')</option>';
      });
      pick.innerHTML = html;
      if (!pick.querySelector('option[value="' + filter + '"]')) filter = 'all';
      pick.value = filter;
    }
    pick.addEventListener('change', function () { filter = pick.value; A.set('wordsFilter', filter); start(false); });

    function keys(k) { return Object.keys(words).filter(function (w) { return !!words[w].k === k && inFilter(w); }); }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function lists() {
      var l = keys(false), k = keys(true);
      count.innerHTML = '<b>' + l.length + '</b> to learn · <b>' + k.length + '</b> known';
      learnList.innerHTML = l.length ? l.map(function (w) { return '<li>' + arSpan(w) + '<span class="en">' + esc(words[w].en) + '</span></li>'; }).join('') : '<li class="empty">Nothing left to learn here.</li>';
      knownList.innerHTML = k.length ? k.map(function (w) { return '<li>' + arSpan(w) + '<span class="en">' + esc(words[w].en) + '</span><button type="button" class="btn small" data-w="' + esc(w) + '">Learn again</button></li>'; }).join('') : '<li class="empty">Words you know will be listed here.</li>';
    }
    function show() {
      cur = deck[0];
      var none = !cur;
      card.hidden = none; btns.hidden = true; doneBox.hidden = !none;
      if (none) { document.getElementById('again').hidden = !keys(true).length; return; }
      card.classList.remove('flipped');
      front.textContent = cur; back.textContent = words[cur].en;
      hint.textContent = 'What does it mean? Tap to flip';
    }
    function start(rev) { review = rev; deck = shuffle(keys(rev)); lists(); show(); }
    function flip() {
      if (!cur) return;
      var f = card.classList.toggle('flipped');
      btns.hidden = !f;
      hint.textContent = f ? 'Did you know it?' : 'What does it mean? Tap to flip';
    }
    card.addEventListener('click', flip);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    document.getElementById('yes').addEventListener('click', function () {
      words[cur].k = 1; save(); deck.shift(); lists(); show();
    });
    document.getElementById('no').addEventListener('click', function () {
      words[cur].k = 0; save(); deck.push(deck.shift());
      if (deck.length > 2) { var w = deck.pop(); deck.splice(2 + Math.floor(Math.random() * (deck.length - 1)), 0, w); }
      lists(); show();
    });
    document.getElementById('again').addEventListener('click', function () { start(true); });
    knownList.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-w]'); if (!b) return;
      words[b.dataset.w].k = 0; save();
      var i = deck.indexOf(b.dataset.w);
      if (review) { if (i >= 0) deck.splice(i, 1); } else if (i < 0) deck.push(b.dataset.w);
      lists(); if (!cur || review) show();
    });

    options(); start(false);
    // Pull in every word from the stories and the lessons, including pages not opened yet.
    if (window.fetch && window.DOMParser) {
      var pages = [1, 2, 3, 4, 5].map(function (k) { return { file: 'story-' + k + '.html', n: 0 }; }).concat(A.lessons), before = Object.keys(words).length;
      Promise.all(pages.map(function (pg) {
        return fetch(pg.file).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
          if (t) read(new DOMParser().parseFromString(t, 'text/html'), pg.n);
        }).catch(function () {});
      })).then(function () {
        save(); options();
        if (Object.keys(words).length !== before) start(false);
      });
    }
  }
})();
