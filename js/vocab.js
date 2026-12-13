/* Vocabulary: tick boxes on the story word lists and the flip-card game.
   Everything is kept in this browser's localStorage; nothing is sent anywhere. */
(function () {
  'use strict';
  var A = window.ArabicLessons;
  if (!A) return;
  var words = A.get().words || {};           // { arabic: { en: 'meaning', k: 1 if known } }
  function save() { A.set('words', words); }
  function add(ar, en) { if (!words[ar]) words[ar] = { en: en, k: 0 }; else words[ar].en = en; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function arSpan(t) { return '<span class="ar" lang="ar" dir="rtl">' + esc(t) + '</span>'; }
  function read(doc) {
    [].forEach.call(doc.querySelectorAll('.vocab-grid .vocab'), function (v) {
      var a = v.querySelector('.ar'), e = v.querySelector('.en');
      if (a && e) add(a.textContent.trim(), e.textContent.trim());
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (document.body.dataset.page === 'stories') ticks();
    if (document.body.dataset.page === 'vocab') game();
  });

  /* ----- stories page: "I know this" tick on every word ----- */
  function ticks() {
    read(document); save();
    [].forEach.call(document.querySelectorAll('.vocab-grid .vocab'), function (v) {
      var ar = v.querySelector('.ar').textContent.trim();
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

    function keys(k) { return Object.keys(words).filter(function (w) { return !!words[w].k === k; }); }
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
      if (!review && deck.indexOf(b.dataset.w) < 0) deck.push(b.dataset.w);
      lists(); if (!cur) show();
    });

    start(false);
    // Pull in every story word, including stories not opened yet.
    if (window.fetch) fetch('stories.html').then(function (r) { return r.text(); }).then(function (t) {
      var before = Object.keys(words).length;
      read(new DOMParser().parseFromString(t, 'text/html')); save();
      if (Object.keys(words).length !== before) start(false);
    }).catch(function () {});
  }
})();
