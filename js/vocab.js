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
      if (A.canSay) {
        var sp = document.createElement('button');
        sp.type = 'button'; sp.className = 'vocab-say'; sp.textContent = '🔊'; sp.setAttribute('aria-label', 'Hear this word');
        sp.addEventListener('click', function (e) { e.stopPropagation(); A.say(ar); });
        v.appendChild(sp);
      }
      v.appendChild(lab);
    });
  }

  /* ----- vocabulary page: flip cards in rounds of ten ----- */
  function game() {
    var $ = function (id) { return document.getElementById(id); };
    var card = $('card'), front = $('card-ar'), back = $('card-en'), back2 = $('card-ar2'), hint = $('card-hint'),
        btns = $('card-btns'), doneBox = $('all-done'), roundBox = $('round'), roundDone = $('round-done'),
        list = $('word-list'), search = $('word-search'), sayBtn = $('say');
    var ROUND = 10, deck = [], cur = null, review = false, total = 0, done = 0, missed = {}, tab = 'learn';
    var pick = $('src-filter'), filter = A.get().wordsFilter || 'all';
    function mine(w) { return !!(words[w].m && !words[w].k); }
    function inFilter(w) { return filter === 'all' || (filter === 'mine' ? !!words[w].m : String(words[w].s || 0) === filter); }
    function options() {
      var seen = {}, all = Object.keys(words), my = all.filter(function (w) { return words[w].m; }).length;
      all.forEach(function (w) { seen[words[w].s || 0] = (seen[words[w].s || 0] || 0) + 1; });
      var html = '<option value="all">All words (' + all.length + ')</option>' + (my ? '<option value="mine">My flip cards ? (' + my + ')</option>' : '');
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

    /* free browser voice, if the device has an Arabic one */
    sayBtn.hidden = !A.canSay;
    sayBtn.addEventListener('click', function (e) { e.stopPropagation(); if (cur) A.say(cur); });

    function stats() {
      var all = Object.keys(words), k = all.filter(function (w) { return words[w].k; }).length, my = all.filter(mine).length;
      var pct = all.length ? Math.round(k / all.length * 100) : 0;
      $('word-stats').innerHTML = '<div><b>' + my + '</b><small>my flip cards</small></div>' +
        '<div><b>' + (all.length - k) + '</b><small>to learn</small></div>' +
        '<div><b>' + k + '</b><small>known</small></div>' +
        '<div><b>' + pct + '%</b><small>of ' + all.length + ' words</small></div>';
    }
    var shown = 30;   // the list opens short and grows with “Show more”
    list.addEventListener('click', function (e) { if (e.target.closest('.show-more')) { shown += 60; lists(); } });
    function lists() {
      stats();
      var q = (search.value || '').trim().toLowerCase(), strip = function (t) { return t.replace(/[ً-ْٰـ]/g, ''); };
      var ws = keys(tab === 'known').filter(function (w) { return !q || words[w].en.toLowerCase().indexOf(q) > -1 || w.indexOf(q) > -1 || strip(w).indexOf(strip(q)) > -1; });
      ws.sort(function (x, y) { return (mine(y) ? 1 : 0) - (mine(x) ? 1 : 0); });
      var more = ws.length - shown;
      if (more > 0) ws = ws.slice(0, shown);
      list.innerHTML = ws.length ? ws.map(function (w) {
        var k = words[w].k;
        return '<li class="' + (k ? 'known' : mine(w) ? 'learning' : '') + '">' + arSpan(w) + '<span class="en">' + esc(words[w].en) + '</span>' +
          (A.canSay ? '<button type="button" class="ico-btn mark-btn say-btn" data-say="' + esc(w) + '" aria-label="Hear this word" title="Hear it">🔊</button>' : '') +
          '<button type="button" class="ico-btn mark-btn" data-w="' + esc(w) + '" aria-label="' + (k ? 'Learn again' : 'I know it') + '" title="' + (k ? 'Learn again' : 'I know it') + '">' + (k ? '↻' : '★') + '</button></li>';
      }).join('') : '<li class="empty">' + (q ? 'No word matches.' : tab === 'known' ? 'No known words here yet. Tap ★ on a word you know.' : 'Nothing left to learn here.') + '</li>';
      if (more > 0) list.insertAdjacentHTML('beforeend', '<li class="more"><button type="button" class="btn show-more">Show more (' + more + ')</button></li>');
    }
    search.addEventListener('input', lists);
    [].forEach.call(document.querySelectorAll('.word-filters button'), function (b) {
      b.addEventListener('click', function () {
        tab = b.dataset.tab;
        [].forEach.call(document.querySelectorAll('.word-filters button'), function (x) { x.setAttribute('aria-pressed', x === b); });
        lists();
      });
    });

    function show() {
      cur = deck[0];
      var left = keys(review).length, none = !cur;
      card.hidden = none; btns.hidden = true; hint.hidden = none;
      roundBox.hidden = none;
      roundDone.hidden = !(none && total && left && !review);
      doneBox.hidden = !(none && roundDone.hidden);
      if (none) {
        if (!roundDone.hidden) {
          var m = Object.keys(missed).length;
          $('round-title').textContent = m ? 'Round finished' : 'Round finished — all correct!';
          $('round-sum').innerHTML = 'You knew <b>' + (total - m) + ' of ' + total + '</b> first time. ' + (m ? 'You needed a second try on ' + m + '. ' : '') + '<b>' + left + '</b> card' + (left === 1 ? '' : 's') + ' still to learn in this set.';
          $('next-round').textContent = 'Next ' + Math.min(ROUND, left) + ' card' + (left === 1 ? '' : 's') + ' →';
        }
        $('again').hidden = !keys(true).length;
        return;
      }
      $('round-text').textContent = 'Card ' + Math.min(done + 1, total) + ' of ' + total + (review ? ' · review' : '');
      $('round-bar').style.width = (done / total * 100) + '%';
      card.classList.remove('flipped');
      front.textContent = cur; back2.textContent = cur; back.textContent = words[cur].en;
      hint.textContent = 'What does it mean? Tap to flip';
    }
    function start(rev) {
      review = rev;
      var pool = shuffle(keys(rev));
      pool.sort(function (x, y) { return (mine(y) ? 1 : 0) - (mine(x) ? 1 : 0); });   // the learner's own ? words first
      deck = pool.slice(0, ROUND); total = deck.length; done = 0; missed = {};
      lists(); show();
    }
    function flip() {
      if (!cur) return;
      var f = card.classList.toggle('flipped');
      btns.hidden = !f;
      hint.textContent = f ? 'Did you know it?' : 'What does it mean? Tap to flip';
    }
    card.addEventListener('click', flip);
    card.addEventListener('keydown', function (e) { if (e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); flip(); } });
    $('yes').addEventListener('click', function () {
      words[cur].k = 1; save(); deck.shift(); done++; lists(); show();
    });
    $('no').addEventListener('click', function () {
      words[cur].k = 0; words[cur].m = 1; missed[cur] = 1; save();
      deck.push(deck.shift());
      lists(); show();
    });
    $('again').addEventListener('click', function () { start(true); });
    $('next-round').addEventListener('click', function () { start(false); window.scrollTo(0, 0); });
    list.addEventListener('click', function (e) {
      var sb = e.target.closest('button[data-say]'); if (sb) { A.say(sb.dataset.say); return; }
      var b = e.target.closest('button[data-w]'); if (!b) return;
      var w = b.dataset.w, i = deck.indexOf(w);
      words[w].k = words[w].k ? 0 : 1; save();
      if (i > 0) { deck.splice(i, 1); total--; }
      else if (i === 0) { deck.shift(); total--; }
      lists(); if (i === 0 || !cur) show(); else if (i > 0) show();
    });

    options(); start(false);
    // Pull in every word from the stories and the lessons, including pages not opened yet.
    if (window.fetch && window.DOMParser) {
      var pages = [1, 2, 3, 4, 5, 6].map(function (k) { return { file: 'story-' + k + '.html', n: 0 }; }).concat(A.lessons), before = Object.keys(words).length;
      var listed = {};
      Promise.all(pages.map(function (pg) {
        return fetch(pg.file).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
          if (!t) return;
          var doc = new DOMParser().parseFromString(t, 'text/html');
          [].forEach.call(doc.querySelectorAll('.vocab .ar'), function (a) { listed[a.textContent.trim()] = 1; });
          read(doc, pg.n);
        }).catch(function () {});
      })).then(function () {
        // One-time tidy-up: a saved word that is in no word list can only have come from the ? button.
        if (!A.get().wm && Object.keys(listed).length) {
          Object.keys(words).forEach(function (w) { if (!listed[w] && !words[w].k) words[w].m = 1; });
          A.set('wm', 1);
        }
        save(); options();
        if (Object.keys(words).length !== before) start(false); else lists();
      });
    }
  }
})();
