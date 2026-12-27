/* noun-story.html: the Explain button on each sentence shows the explanation and reads it aloud (js/explain-voice.js). */
document.addEventListener('DOMContentLoaded', function () {
  [].forEach.call(document.querySelectorAll('.ex[data-explain]'), function (ex) {
    var why = ex.querySelector('.why'), b = document.createElement('button');
    b.type = 'button'; b.className = 'btn small'; b.textContent = 'Explain'; b.setAttribute('aria-expanded', 'false'); why.hidden = true;
    why.before(b);
    b.addEventListener('click', function () {
      var on = why.hidden; why.hidden = !on;
      b.setAttribute('aria-expanded', String(on)); b.textContent = on ? 'Hide' : 'Explain';
      window.dispatchEvent(new Event('cartoon-stop')); ArabicExplain.stop();
      if (on) ArabicExplain.say([ex.querySelector('.ar').textContent, why.dataset.say]);
    });
  });
});
