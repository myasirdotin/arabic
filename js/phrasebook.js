/* Umrah & Hajj pocket phrasebook: search, topics, sound from the story recordings, a full-screen card to show
   someone, and saved phrases. The phrases are in content/phrasebook.json (made by tools/make-phrasebook.mjs). */
(function () {
  'use strict';
  var KEY = 'arabic-phrasebook-saved';
  // Search ignores vowel marks, hamzah spellings and capital letters.
  function norm(s) {
    return (s || '').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي')
      .replace(/[āâ]/g, 'a').replace(/[īî]/g, 'i').replace(/[ūû]/g, 'u').replace(/[ḥ]/g, 'h').replace(/[ṣ]/g, 's').replace(/[ḍ]/g, 'd').replace(/[ṭ]/g, 't').replace(/[ẓ]/g, 'z')
      .replace(/[ʿʾ’'“”".,?!؟،۔-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function el(tag, cls, text) { var x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; }
  function loadSaved() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }

  document.addEventListener('DOMContentLoaded', function () {
    var list = document.getElementById('pb-list'); if (!list) return;
    var q = document.getElementById('pb-q'), topicsBox = document.getElementById('pb-topics'), count = document.getElementById('pb-count'), empty = document.getElementById('pb-empty');
    var saved = loadSaved(), topic = 'all', topics = [], all = [];

    // ---- sound: one player; each phrase plays its sentence out of the story recording ----
    var audio = new Audio(), stopAt = null, playingBtn = null;
    function stop() { audio.pause(); stopAt = null; if (playingBtn) playingBtn.classList.remove('playing'); playingBtn = null; }
    audio.addEventListener('timeupdate', function () { if (stopAt !== null && audio.currentTime >= stopAt) stop(); });
    audio.addEventListener('ended', stop);
    audio.addEventListener('error', function () { if (playingBtn) { playingBtn.title = 'The sound needs the internet the first time.'; } stop(); });
    function play(p, btn) {
      if (playingBtn === btn) { stop(); return; }
      stop();
      playingBtn = btn; btn.classList.add('playing');
      var go = function () { try { audio.currentTime = p.from; } catch (e) { /* plays from the start */ } stopAt = p.to; var pr = audio.play(); if (pr && pr.catch) pr.catch(stop); };
      if (audio.dataset.src !== p.audio) {
        audio.dataset.src = p.audio; audio.src = p.audio;
        audio.addEventListener('loadedmetadata', go, { once: true }); audio.load();
      } else go();
    }

    // ---- the full-screen card: the Arabic as large as the screen allows, for the other person to read ----
    var show = el('div', 'pb-show'); show.hidden = true; show.setAttribute('role', 'dialog'); show.setAttribute('aria-modal', 'true'); show.setAttribute('aria-label', 'Phrase to show');
    var showAr = el('p', 'ar'); showAr.lang = 'ar'; showAr.dir = 'rtl';
    var showEn = el('p', 'en');
    var showHear = el('button', 'btn', '🔊 Hear it'); showHear.type = 'button';
    var showClose = el('button', 'btn primary', 'Close'); showClose.type = 'button';
    var showBtns = el('div', 'pb-show-btns'); showBtns.appendChild(showHear); showBtns.appendChild(showClose);
    show.appendChild(showAr); show.appendChild(showEn); show.appendChild(showBtns);
    document.body.appendChild(show);
    var shown = null, opener = null;
    function closeShow() { if (show.hidden) return; show.hidden = true; document.body.classList.remove('pb-showing'); stop(); if (opener) opener.focus(); shown = null; }
    function openShow(p, from) {
      shown = p; opener = from; showAr.textContent = p.ar; showEn.textContent = p.en;
      // long sentences get smaller letters so the whole phrase stays on one screen
      showAr.style.fontSize = 'clamp(1.9rem, ' + (p.ar.length > 60 ? 7 : p.ar.length > 30 ? 9 : 12) + 'vw, ' + (p.ar.length > 60 ? 3.4 : 5) + 'rem)';
      show.hidden = false; document.body.classList.add('pb-showing'); showClose.focus();
    }
    showClose.addEventListener('click', closeShow);
    showHear.addEventListener('click', function () { if (shown) play(shown, showHear); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeShow(); });

    // ---- the list ----
    function card(p) {
      var c = el('article', 'pb-card');
      c.appendChild(el('span', 'pb-who ' + p.who, p.who === 'say' ? 'You say' : 'You may hear'));
      var ar = el('p', 'ar', p.ar); ar.lang = 'ar'; ar.dir = 'rtl'; c.appendChild(ar);
      if (p.tr) c.appendChild(el('p', 'tr', p.tr));
      c.appendChild(el('p', 'en', p.en));
      if (p.ur) { var ur = el('p', 'ur', p.ur); ur.lang = 'ur'; ur.dir = 'rtl'; c.appendChild(ur); }
      var acts = el('div', 'pb-acts');
      var hear = el('button', 'btn', '🔊 Hear'); hear.type = 'button'; hear.setAttribute('aria-label', 'Hear the sentence in the story');
      hear.addEventListener('click', function () { play(p, hear); });
      var big = el('button', 'btn', '⛶ Show'); big.type = 'button'; big.setAttribute('aria-label', 'Show this phrase in large letters');
      big.addEventListener('click', function () { openShow(p, big); });
      var keep = el('button', 'btn pb-keep'); keep.type = 'button';
      var paint = function () { var on = !!saved[p.ar]; keep.textContent = on ? '★ Saved' : '☆ Save'; keep.setAttribute('aria-pressed', String(on)); };
      keep.addEventListener('click', function () {
        if (saved[p.ar]) delete saved[p.ar]; else saved[p.ar] = 1;
        try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* private window: kept until the page closes */ }
        paint(); paintTopics(); if (topic === 'saved') render();
      });
      paint();
      acts.appendChild(hear); acts.appendChild(big); acts.appendChild(keep);
      c.appendChild(acts);
      return c;
    }
    function render() {
      stop();
      var words = norm(q.value).split(' ').filter(Boolean), n = 0;
      list.textContent = '';
      // Nothing chosen and nothing typed: a short menu of topics, not all the phrases in one long page.
      var menu = topic === 'all' && !words.length;
      if (menu) {
        var grid = el('div', 'pb-menu');
        topics.forEach(function (t) {
          var b = el('button', 'pb-tile'); b.type = 'button';
          b.appendChild(el('span', 'pb-ico', t.icon)); b.appendChild(el('b', null, t.title)); b.appendChild(el('small', null, t.phrases.length + ' phrases'));
          b.addEventListener('click', function () { topic = t.id; paintTopics(); render(); window.scrollTo(0, 0); });
          grid.appendChild(b);
        });
        list.appendChild(grid); empty.hidden = true; count.textContent = all.length + ' phrases in ' + topics.length + ' topics';
        return;
      }
      topics.forEach(function (t) {
        if (topic !== 'all' && topic !== 'saved' && topic !== t.id) return;
        var hits = t.phrases.filter(function (p) {
          if (topic === 'saved' && !saved[p.ar]) return false;
          return words.every(function (w) { return p.hay.indexOf(w) >= 0; });
        });
        if (!hits.length) return;
        n += hits.length;
        var sec = el('section', 'pb-topic');
        var h = el('h2', null, t.icon + ' ' + t.title);
        var link = el('a', 'pb-story', 'Read the story ›'); link.href = 'story-' + t.story + '.html';
        var head = el('div', 'home-head'); head.appendChild(h); head.appendChild(link);
        sec.appendChild(head);
        hits.forEach(function (p) { sec.appendChild(card(p)); });
        list.appendChild(sec);
      });
      empty.hidden = n > 0;
      if (!n && topic === 'saved' && !words.length) { empty.hidden = true; count.textContent = 'Nothing saved yet. Tap ☆ Save on a phrase to keep it here.'; return; }
      count.textContent = n ? n + (n === 1 ? ' phrase' : ' phrases') : '';
    }
    function paintTopics() {
      [].forEach.call(topicsBox.children, function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.topic === topic));
        if (b.dataset.topic === 'saved') b.textContent = '★ Saved (' + all.filter(function (p) { return saved[p.ar]; }).length + ')';
      });
    }
    function chip(id, label) {
      var b = el('button', 'btn', label); b.type = 'button'; b.dataset.topic = id;
      b.addEventListener('click', function () { topic = id; paintTopics(); render(); });
      topicsBox.appendChild(b);
    }
    q.addEventListener('input', render);

    fetch('content/phrasebook.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (data) {
      topics = data.topics;
      topics.forEach(function (t) { t.phrases.forEach(function (p) { p.hay = norm([p.ar, p.en, p.ur, p.tr, t.title].join(' ')); all.push(p); }); });
      chip('all', 'Topics'); chip('saved', '★ Saved');
      topics.forEach(function (t) { chip(t.id, t.icon + ' ' + t.title.split(':')[0]); });
      paintTopics(); render();
    }).catch(function () {
      count.textContent = 'The phrases could not be loaded. Check your connection and open the page again.';
    });
  });
})();
