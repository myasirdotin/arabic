/* Reads an explanation aloud: English with the device's English voice, and the Arabic words inside it from the
   recordings, or the device's Arabic voice, or a close English spelling. Works offline. Used by the games. */
(function () {
  // Letters and endings are said by name or by sound.
  var SOUND = { 'ـٌ': 'oon', 'ـًا': 'an', 'ـٍ': 'in', 'ـَةٌ': 'atoon', 'ـَةً': 'atan', 'ـَةٍ': 'atin', 'ـَتَانِ': 'a-taani', 'ـَتَيْنِ': 'a-tayni', 'ـَاتٌ': 'aatoon', 'ـَاتٍ': 'aatin',
     'ـَانِ': 'aani', 'ـَيْنِ': 'ayni', 'ـُونَ': 'oona', 'ـِينَ': 'eena', 'ـَات': 'aat', 'انِ': 'aani', 'ن': 'noon', 'ي': 'yaa', 'ا': 'alif', 'و': 'waaw', 'ت': 'taa', 'ة': 'taa marboota', 'الـ': 'al',
    'تْ': 'silent taa', 'تَا': 'taa, with alif', 'نَ': 'na', 'تَ': 'ta', 'تِ': 'tee', 'تُ': 'too', 'تُمَا': 'toomaa', 'تُمْ': 'toom', 'تُنَّ': 'toonna', 'نَا': 'naa' };
  var CLOSE = { 'مُفْرَد': 'moof-rad', 'مُثَنَّى': 'moo-than-naa', 'جَمْع': 'jamm', 'مَرْفُوع': 'mar-foo', 'مَنْصُوب': 'man-soob', 'مَجْرُور': 'maj-roor', 'مُذَكَّر': 'moo-thak-kar', 'مُؤَنَّث': 'moo-an-nath', 'مَعْرِفَة': 'mah-ree-fah', 'نَكِرَة': 'nah-kee-rah',
    'نُونْ': 'noon', 'يَاءْ': 'yaa', 'وَاوْ': 'waaw', 'أَلِفْ': 'alif', 'تَاءْ': 'taa', 'مَرْبُوطَة': 'marboota', 'كَسْرَة': 'kasra', 'هُمَا': 'hoo-maa', 'نَحْنُ': 'nah-noo', 'أُولٰئِكَ': 'oo-laa-ika', 'هٰؤُلَاءِ': 'haa-oo-laa-ee', 'أَنْتَ': 'anta', 'أَنَا': 'anaa', 'هُمْ': 'hoom', 'أَنْتُمَا': 'an-too-maa' };
  var run = 0, clip = null, keep = null;
  function synth() { return window.speechSynthesis; }
  function voice(l) { return synth() ? synth().getVoices().filter(function (v) { return v.lang.toLowerCase().indexOf(l) === 0; })[0] : null; }
  function stop() { run++; if (clip) { clip.pause(); clip = null; } if (synth()) synth().cancel(); }
  function plain(t) { return t.replace(/ḍ/g, 'd').replace(/Ḍ/g, 'D').replace(/fatḥah/g, 'fat-ha').replace(/dammah/g, 'dam-ma').replace(/kasrah/g, 'kas-ra').replace(/[“”]/g, ''); }

  function pieces(text) {
    var map = window.ArabicWordAudio || {}, out = [];
    if (Array.isArray(text)) return text.reduce(function (a, t) { return a.concat(pieces(t)); }, []);
    if (map[text]) return [{ clip: map[text] }];
    if (!/[a-z]/i.test(text)) return [{ ar: text }];         // a whole Arabic sentence is read in one go
    function english(t) { var last = out[out.length - 1]; if (last && last.en) last.en += t; else out.push({ en: t }); }
    text.split(/([\u0600-\u06FF]+)/).forEach(function (p, i) {
      if (!p) return;
      if (i % 2 === 0) return english(plain(p));
      if (SOUND[p]) return english(SOUND[p]);
      if (map[p]) return out.push({ clip: map[p] });
      if (voice('ar') || !(synth() && synth().getVoices().length)) return out.push({ ar: p });
      if (CLOSE[p]) english(CLOSE[p]);
    });
    return out.filter(function (x) { return !x.en || /[a-z]/i.test(x.en); });
  }
  // text may be a list; done runs when all of it has been read (not when it is stopped)
  function explain(text, done) {
    stop();
    var me = run, list = pieces(text), k = 0;
    (function next() {
      if (me !== run) return;
      if (k >= list.length) { if (done) done(); return; }
      var x = list[k++], moved = false;
      function go() { if (!moved) { moved = true; next(); } }
      if (x.clip) {
        var id = String(x.clip); while (id.length < 3) id = '0' + id;
        clip = new Audio('audio/w/' + id + '.mp3'); clip.onended = go; clip.onerror = go;
        var pr = clip.play(); if (pr) pr.catch(go);
        return;
      }
      if (!synth()) return go();
      var u = keep = new SpeechSynthesisUtterance(x.en || x.ar), v = voice(x.en ? 'en' : 'ar');
      if (v) u.voice = v; u.lang = v ? v.lang : x.en ? 'en-GB' : 'ar-SA'; u.rate = x.en ? 0.9 : 0.8;
      u.onend = go; u.onerror = go; synth().speak(u);
      setTimeout(go, 2500 + u.text.length * 200);              // some browsers never report the end
    })();
  }
  window.ArabicExplain = { say: explain, stop: stop, pieces: pieces };
})();
