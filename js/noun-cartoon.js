/* The cartoon at the top of noun-story.html: one drawn scene for each sentence of the story. It names the people and things,
   colours the noun in the sentence and answers the four questions about it. Everything is drawn here, so it works offline.
   Figures are kept simple, without faces, in modest dress. */
document.addEventListener('DOMContentLoaded', function () {
  var host = document.getElementById('noun-cartoon'); if (!host) return;
  var SKIN = '#e8bf98';
  function g(x, y, s, cls, body) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="' + cls + '">' + body + '</g></g>'; }
  // Each figure stands on (0,0) and is about 100 tall.
  function woman(x, y, s, dress, scarf, cls) {
    return g(x, y, s, cls || '', '<path d="M-12-66 Q0-74 12-66 L27 0 H-27Z" fill="' + dress + '"/><path d="M-13-56 L-23-30 M13-56 L23-30" stroke="' + dress + '" stroke-width="9" stroke-linecap="round"/><circle cx="-24" cy="-27" r="4.5" fill="' + SKIN + '"/><circle cx="24" cy="-27" r="4.5" fill="' + SKIN + '"/><path d="M-18-52 Q-22-100 0-101 Q22-100 18-52 Q0-42-18-52Z" fill="' + scarf + '"/><ellipse cx="0" cy="-80" rx="10.5" ry="12.5" fill="' + SKIN + '"/>');
  }
  function man(x, y, s, shirt, cls) {
    return g(x, y, s, cls || '', '<path d="M-9-20 V-2 M9-20 V-2" stroke="#4b5563" stroke-width="9" stroke-linecap="round"/><path d="M-15-66 Q0-73 15-66 L21-14 H-21Z" fill="' + shirt + '"/><path d="M-15-60 L-24-34 M15-60 L24-34" stroke="' + shirt + '" stroke-width="9" stroke-linecap="round"/><circle cx="-25" cy="-31" r="4.5" fill="' + SKIN + '"/><circle cx="25" cy="-31" r="4.5" fill="' + SKIN + '"/><circle cx="0" cy="-82" r="14" fill="' + SKIN + '"/><path d="M-14-84 Q-13-101 0-101 Q13-101 14-84 Q0-89-14-84Z" fill="#fff" stroke="#c9d3cf" stroke-width="1.5"/><path d="M-12-76 Q0-56 12-76 Q0-70-12-76Z" fill="#4a3a30"/>');
  }
  function boy(x, y, s, cls) {
    return g(x, y, s, cls || '', '<path d="M-7-22 V-2 M7-22 V-2" stroke="#374151" stroke-width="9" stroke-linecap="round"/><path d="M-13-58 Q0-64 13-58 L15-20 H-15Z" fill="#e08a2e"/><path d="M-13-53 L-21-32 M13-53 L21-32" stroke="#e08a2e" stroke-width="8" stroke-linecap="round"/><circle cx="-22" cy="-29" r="4" fill="' + SKIN + '"/><circle cx="22" cy="-29" r="4" fill="' + SKIN + '"/><circle cx="0" cy="-74" r="14" fill="' + SKIN + '"/><path d="M-15-73 Q-16-92 0-92 Q16-92 15-73 Q8-82-15-73Z" fill="#3b2c23"/>');
  }
  function bag(x, y, s, cls) { return g(x, y, s, cls || '', '<path d="M-10-36 Q0-52 10-36" fill="none" stroke="#7a2f2a" stroke-width="5"/><rect x="-22" y="-38" width="44" height="38" rx="9" fill="#b8433b"/><rect x="-14" y="-20" width="28" height="15" rx="4" fill="#d9675e"/><path d="M-22-28 H22" stroke="#7a2f2a" stroke-width="2.5"/>'); }
  function book(x, y, s, cls) { return g(x, y, s, cls || '', '<rect x="-20" y="-52" width="40" height="52" rx="4" fill="#2f6fae"/><rect x="-14" y="-52" width="3" height="52" fill="#1f4f80"/><rect x="-5" y="-42" width="18" height="6" rx="3" fill="#fff" opacity=".85"/>'); }
  function pen(x, y, s, color, cls) { return g(x, y, s, cls || '', '<path d="M-5-50 H5 V-12 L0 0 L-5-12Z" fill="' + color + '"/><path d="M-5-12 L0 0 L5-12Z" fill="#f2d6a8"/>'); }
  function school(x, y, s) {
    var w = ''; [-62, -36, 36, 62].forEach(function (i) { w += '<rect x="' + (i - 8) + '" y="-62" width="16" height="20" rx="2" fill="#bfe0ee"/>'; });
    return g(x, y, s, '', '<rect x="-82" y="-84" width="164" height="84" fill="#f0dcb4"/><path d="M-90-84 H90 L74-104 H-74Z" fill="#0f5c45"/><rect x="-16" y="-46" width="32" height="46" rx="16" fill="#8a5a2b"/>' + w);
  }
  function tree(x, y, s) { return g(x, y, s, '', '<rect x="-5" y="-40" width="10" height="40" fill="#8a5a2b"/><circle cx="0" cy="-60" r="28" fill="#5da271"/><circle cx="-18" cy="-46" r="18" fill="#6bb07f"/>'); }
  var girls = function (x, cls) { return woman(x - 24, 200, .95, '#2f8f83', '#f3c14b', cls) + woman(x + 24, 200, .95, '#7a5fb0', '#f4a7b9', cls); };
  var women = function (x, cls) { return woman(x - 42, 196, 1.12, '#35506b', '#9fc3d6', cls) + woman(x, 196, 1.12, '#5b3f5f', '#e2c6e6', cls) + woman(x + 42, 196, 1.12, '#365c45', '#cfe3c8', cls); };
  var men = function (x, y, s, cls) { return man(x - 46 * s, y, 1.1 * s, '#f7f7f2', cls) + man(x, y, 1.1 * s, '#c9d9e8', cls) + man(x + 46 * s, y, 1.1 * s, '#e6dcc3', cls); };
  var out = school(270, 168, .95) + tree(40, 172, .9), yard = school(300, 160, .6) + tree(335, 176, .8);

  // draw, names [word, left %, top %], the noun to colour, its four answers: status, number, gender, definiteness
  var SCENES = [
    { d: out + girls(110, 'walk-in'), n: [['طَالِبَتَانِ', 31, 34], ['الْمَدْرَسَةَ', 75, 21]], w: 'طَالِبَتَانِ', a: [0, 1, 1, 1] },
    { d: yard + girls(90) + bag(210, 202, 1.2, 'pop'), n: [['هُمَا', 25, 34], ['حَقِيبَةً', 58, 58]], w: 'حَقِيبَةً', a: [1, 0, 1, 1] },
    { d: bag(180, 205, 2.6) + book(120, 106, 1.15, 'rise') + pen(215, 106, 1.1, '#d9822b', 'rise') + pen(245, 106, 1.1, '#2f8f83', 'rise'), n: [['كِتَابٌ', 33, 4], ['قَلَمَانِ', 64, 4]], w: 'قَلَمَانِ', a: [0, 1, 0, 1] },
    { d: girls(70, 'talk') + women(258), n: [['طَالِبَتَانِ', 20, 34], ['مُعَلِّمَاتٍ', 72, 24]], w: 'مُعَلِّمَاتٍ', a: [1, 2, 1, 1] },
    { d: tree(330, 170, .6) + men(290, 142, .55) + women(100, 'talk'), n: [['نَحْنُ', 28, 24], ['أُولٰئِكَ', 80, 16]], w: 'الْمُعَلِّمَاتُ', a: [0, 2, 1, 0], arrow: 1 },
    { d: girls(100, 'walk-in') + men(270, 198, 1), n: [['الْمُعَلِّمِينَ', 75, 27]], w: 'الْمُعَلِّمِينَ', a: [2, 2, 0, 0] },
    { d: men(110, 198, 1) + boy(270, 202, 1, 'sad'), n: [['هٰؤُلَاءِ', 31, 27], ['وَلَدٌ', 75, 41]], w: 'وَلَدٌ', a: [0, 0, 0, 1] },
    { d: girls(80, 'talk') + bag(150, 202, 1) + boy(270, 202, 1), n: [['؟', 40, 30], ['أَنْتَ', 75, 41]], w: 'الْحَقِيبَةِ', a: [2, 0, 1, 0] },
    { d: girls(80) + bag(150, 202, 1) + boy(260, 202, 1.1, 'talk'), n: [['أَنَا', 72, 36]], w: 'الْوَلَدُ', a: [0, 0, 0, 0] },
    { d: tree(60, 176, .9) + g(180, 0, 1, 'jump', boy(0, 202, 1.25) + bag(34, 172, .95)), n: [['الْحَقِيبَةَ', 75, 45]], w: 'الْحَقِيبَةَ', a: [1, 0, 1, 0] },
    { d: men(255, 198, 1, 'talk') + girls(90), n: [['هُمْ', 71, 27], ['الطَّالِبَتَيْنِ', 25, 34]], w: 'الطَّالِبَتَيْنِ', a: [1, 1, 1, 0] },
    { d: '<path class="shine" d="M285 22 l7 16 17 2 -13 12 4 17 -15 -9 -15 9 4 -17 -13 -12 17 -2z" fill="#f3c14b"/>' + girls(110) + man(270, 198, 1.1, '#f7f7f2', 'talk'), n: [['أَنْتُمَا', 31, 34]], w: 'الْأَمَانَةُ', a: [0, 0, 1, 0] }];
  var ANS = [[['Marfū‘', 'مَرْفُوع'], ['Manṣūb', 'مَنْصُوب'], ['Majrūr', 'مَجْرُور']], [['Mufrad', 'مُفْرَد'], ['Muthannā', 'مُثَنَّى'], ['Jam‘', 'جَمْع']], [['Mudhakkar', 'مُذَكَّر'], ['Mu’annath', 'مُؤَنَّث']], [['Ma‘rifah', 'مَعْرِفَة'], ['Nakirah', 'نَكِرَة']]];
  var ASK = ['Status', 'Number', 'Gender', 'Definiteness'];
  var lines = [].slice.call(document.querySelectorAll('.ex[data-explain]')), at = 0, playing = false, timer = null;
  function arabic(t, cls) { return '<span class="ar' + (cls ? ' ' + cls : '') + '" lang="ar" dir="rtl">' + t + '</span>'; }

  host.innerHTML = '<div class="nc-stage" role="img"></div><p class="nc-line ar" lang="ar" dir="rtl"></p><p class="nc-en"></p><p class="nc-word"></p><div class="nc-chips"></div>' +
    '<div class="nc-bar"><button type="button" class="btn nc-prev" aria-label="Previous scene">‹</button><button type="button" class="btn primary nc-play">▶ Play the cartoon</button><button type="button" class="btn nc-next" aria-label="Next scene">›</button></div><div class="bar" aria-hidden="true"><i></i></div>';
  function q(s) { return host.querySelector(s); }
  function draw() {
    var s = SCENES[at], ex = lines[at], ar = ex.querySelector('.ar').textContent, en = ex.querySelector('.en').textContent;
    q('.nc-stage').innerHTML = '<svg viewBox="0 0 360 220" aria-hidden="true"><rect width="360" height="220" fill="#d7ecf5"/><rect y="150" width="360" height="70" fill="#cfe3b8"/>' + s.d +
      (s.arrow ? '<path class="shine" d="M160 92 Q200 70 232 92 M232 92 l-13 -3 M232 92 l-5 -12" fill="none" stroke="#b8433b" stroke-width="4" stroke-linecap="round"/>' : '') + '</svg>' +
      s.n.map(function (n, i) { return '<span class="nc-pin' + (n[0] === s.w ? ' key' : '') + '" style="left:' + n[1] + '%;top:' + n[2] + '%;animation-delay:' + (0.5 + i * 0.4) + 's">' + arabic(n[0]) + '</span>'; }).join('');
    q('.nc-stage').setAttribute('aria-label', 'Scene ' + (at + 1) + ' of ' + SCENES.length + ': ' + en);
    q('.nc-line').innerHTML = ar.replace(s.w, '<span class="hl">' + s.w + '</span>'); q('.nc-en').textContent = en;
    q('.nc-word').innerHTML = 'Look at ' + arabic(s.w, 'hl') + ':';
    q('.nc-chips').innerHTML = s.a.map(function (v, i) { return '<div style="animation-delay:' + (0.8 + i * 0.5) + 's"><small>' + ASK[i] + '</small><b>' + ANS[i][v][0] + '</b>' + arabic(ANS[i][v][1]) + '</div>'; }).join('');
    q('.nc-prev').disabled = at === 0; q('.nc-next').disabled = at === SCENES.length - 1;
    q('.bar i').style.width = (at + 1) / SCENES.length * 100 + '%';
  }
  function button() { q('.nc-play').textContent = playing ? '❚❚ Pause' : at === SCENES.length - 1 ? '↻ Play again' : at ? '▶ Carry on' : '▶ Play the cartoon'; }
  function speak() {
    var ex = lines[at];
    ArabicExplain.say([ex.querySelector('.ar').textContent, ex.querySelector('.why').dataset.say], function () {
      if (!playing) return;
      if (at === SCENES.length - 1) { playing = false; return button(); }
      timer = setTimeout(function () { at++; draw(); speak(); }, 900);
    });
  }
  function halt() { clearTimeout(timer); ArabicExplain.stop(); }
  function move(n) { halt(); at = Math.max(0, Math.min(SCENES.length - 1, at + n)); draw(); button(); if (playing) speak(); }
  q('.nc-prev').addEventListener('click', function () { move(-1); });
  q('.nc-next').addEventListener('click', function () { move(1); });
  q('.nc-play').addEventListener('click', function () {
    halt(); playing = !playing;
    if (playing) { if (at === SCENES.length - 1) at = 0; draw(); speak(); }
    button();
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) { halt(); playing = false; button(); } });
  window.addEventListener('cartoon-stop', function () { if (playing) { clearTimeout(timer); playing = false; button(); } });
  draw();
});
