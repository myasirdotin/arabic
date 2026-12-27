/* noun-story.html: the Explain button on each sentence shows the explanation and reads it aloud.
   Sentence and explanation use the device's own voices, so this works offline where the device has them. */
document.addEventListener('DOMContentLoaded', function () {
  var open = null;
  [].forEach.call(document.querySelectorAll('.ex[data-explain]'), function (ex) {
    var why = ex.querySelector('.why'), b = document.createElement('button');
    b.type = 'button'; b.className = 'btn small'; b.textContent = 'Explain'; b.setAttribute('aria-expanded', 'false'); why.hidden = true;
    why.before(b);
    b.addEventListener('click', function () {
      var on = why.hidden, synth = window.speechSynthesis; why.hidden = !on;
      b.setAttribute('aria-expanded', String(on)); b.textContent = on ? 'Hide' : 'Explain';
      if (!synth) return;
      if (!on) { if (open === ex) synth.cancel(); return; }
      open = ex; synth.cancel();
      var voices = synth.getVoices();
      [[ex.querySelector('.ar').textContent, 'ar', 'ar-SA', 0.8], [why.dataset.say, 'en', 'en-GB', 0.9]].forEach(function (p) {
        var v = voices.filter(function (x) { return x.lang.toLowerCase().indexOf(p[1]) === 0; })[0];
        if (voices.length && !v) return;                     // no voice for this language: the text is on the page
        var u = new SpeechSynthesisUtterance(p[0]); if (v) u.voice = v; u.lang = v ? v.lang : p[2]; u.rate = p[3]; synth.speak(u);
      });
    });
  });
});
