/* Word-by-word help for Arabic questions: tap the question to split it into words,
   then tap a word to see its meaning. A word you tap is added to the vocabulary
   game (localStorage only) so you can learn it later. */
(function () {
  'use strict';
  // word as written: [meaning here, dictionary form, meaning of dictionary form]
  var G = {
    'أَيْنَ': ['where?'], 'كَيْفَ': ['how?'], 'مَاذَا': ['what? (before a verb)'], 'مَا': ['what?'], 'مَنْ': ['who?'],
    'مَتَى': ['when?'], 'كَمْ': ['how many?'], 'لِمَاذَا': ['why?'], 'بِمَاذَا': ['with what?'], 'بِكَمِ': ['for how much?'],
    'فِي': ['in'], 'مِنَ': ['from'], 'إِلَى': ['to'], 'عَنِ': ['about'], 'بَعْدَ': ['after'], 'عِنْدَمَا': ['when (at the time that)'],
    'لَمْ': ['did not (makes the past negative)'], 'أَنْ': ['that (links to a verb)'], 'ذٰلِكَ': ['that'], 'مَعًا': ['together'],
    'أَوَّلًا': ['first, at first'], 'لَهُ': ['he has (lit. for him)'], 'بِهَا': ['with it'], 'الَّتِي': ['which, that (feminine)'],
    'كَانَ': ['was', 'كَانَ', 'he was'],
    'لَعِبَ': ['played', 'لَعِبَ', 'he played'], 'سَاعَدَ': ['helped', 'سَاعَدَ', 'he helped'],
    'يَفْعَلُ': ['does, is doing', 'فَعَلَ', 'he did'], 'فَعَلَ': ['did', 'فَعَلَ', 'he did'], 'فَعَلَا': ['the two of them did', 'فَعَلَ', 'he did'],
    'تَفْعَلُ': ['she does', 'فَعَلَ', 'he did'],
    'اسْتَيْقَظَ': ['woke up', 'اِسْتَيْقَظَ', 'he woke up'], 'تَسْتَيْقِظُ': ['she wakes up', 'اِسْتَيْقَظَ', 'he woke up'],
    'الِاسْتِيقَاظِ': ['waking up', 'اِسْتَيْقَظَ', 'he woke up'],
    'وَقَعَ': ['fell', 'وَقَعَ', 'he fell'], 'وَضَعَ': ['put', 'وَضَعَ', 'he put'], 'حَدَثَ': ['happened', 'حَدَثَ', 'it happened'],
    'وَجَدَ': ['found', 'وَجَدَ', 'he found'], 'يَأْتِ': ['come (short form after لَمْ)', 'أَتَى', 'he came'],
    'يَشْرَبِ': ['drink (short form after لَمْ)', 'شَرِبَ', 'he drank'], 'تَشْرَبُ': ['she drinks', 'شَرِبَ', 'he drank'],
    'يَرْعَى': ['grazes, looks after animals', 'رَعَى', 'he grazed (animals)'], 'قَالَ': ['said', 'قَالَ', 'he said'],
    'رَكِبَ': ['rode', 'رَكِبَ', 'he rode'], 'رَكِبَا': ['the two of them rode', 'رَكِبَ', 'he rode'],
    'ذَهَبَ': ['went', 'ذَهَبَ', 'he went'], 'حَمَلَ': ['carried', 'حَمَلَ', 'he carried'], 'رَأَى': ['saw', 'رَأَى', 'he saw'],
    'خَرَجَ': ['came out', 'خَرَجَ', 'he went out'], 'يَأْكُلُ': ['eats, is eating', 'أَكَلَ', 'he ate'], 'نَزَلَ': ['went down', 'نَزَلَ', 'he went down'],
    'سَأَلَ': ['asked', 'سَأَلَ', 'he asked'],
    'الْفَأْرُ': ['the mouse', 'فَأْرٌ', 'mouse'], 'الْأَسَدَ': ['the lion', 'أَسَدٌ', 'lion'], 'الْأَسَدُ': ['the lion', 'أَسَدٌ', 'lion'],
    'الْغَابَةِ': ['the forest', 'غَابَةٌ', 'forest'], 'أَيَّامٍ': ['days', 'يَوْمٌ', 'day'], 'الْيَوْمُ': ['the day', 'يَوْمٌ', 'day'],
    'الْيَوْمِ': ['the day', 'يَوْمٌ', 'day'], 'الْمَاءُ': ['the water', 'مَاءٌ', 'water'], 'الْمَاءَ': ['the water', 'مَاءٌ', 'water'],
    'لِلْمَاءِ': ['to the water', 'مَاءٌ', 'water'], 'الْغُرَابُ': ['the crow', 'غُرَابٌ', 'crow'], 'الْجَرَّةِ': ['the jar', 'جَرَّةٌ', 'jar'],
    'أَهْلُ': ['the people of', 'أَهْلٌ', 'people, family'], 'الْقَرْيَةِ': ['the village', 'قَرْيَةٌ', 'village'],
    'الْأَوَّلِ': ['the first', 'أَوَّلُ', 'first'], 'الثَّالِثِ': ['the third', 'ثَالِثٌ', 'third'], 'أَحَدٌ': ['anyone', 'أَحَدٌ', 'anyone, one'],
    'الْوَلَدُ': ['the boy', 'وَلَدٌ', 'boy'], 'لِلنَّاسِ': ['to the people', 'نَاسٌ', 'people'], 'النَّاسُ': ['the people', 'نَاسٌ', 'people'],
    'الْحِمَارَ': ['the donkey', 'حِمَارٌ', 'donkey'], 'دَرْسُ': ['the lesson of', 'دَرْسٌ', 'lesson'], 'الْقِصَّةِ': ['the story', 'قِصَّةٌ', 'story'],
    'جُحَا': ['Juha (a name)'], 'وَابْنُهُ': ['and his son', 'اِبْنٌ', 'son'], 'الْآخِرِ': ['the end', 'آخِرٌ', 'end, last'],
    'الرَّجُلُ': ['the man', 'رَجُلٌ', 'man'], 'لِلْكَلْبِ': ['for the dog', 'كَلْبٌ', 'dog'], 'الْكَلْبُ': ['the dog', 'كَلْبٌ', 'dog'],
    'الْبِئْرِ': ['the well', 'بِئْرٌ', 'well'], 'الْبِئْرَ': ['the well', 'بِئْرٌ', 'well'], 'التُّرَابَ': ['the soil', 'تُرَابٌ', 'soil, dust'],
    'مَرَّةً': ['time (as in “how many times”)', 'مَرَّةٌ', 'one time, once'],
    'الْقَلَمُ': ['the pen', 'قَلَمٌ', 'pen'], 'الْكِتَابُ': ['the book', 'كِتَابٌ', 'book'], 'الْكَلِمَةُ': ['the word', 'كَلِمَةٌ', 'word'],
    'الثَّمَنِ': ['the price', 'ثَمَنٌ', 'price'], 'أَخًا': ['brother', 'أَخٌ', 'brother'], 'أُخْتًا': ['sister', 'أُخْتٌ', 'sister'],
    'الْبَيْتُ': ['the house', 'بَيْتٌ', 'house'], 'الْمَرْأَةُ': ['the woman', 'اِمْرَأَةٌ', 'woman']
  };

  // Why the word looks the way it does in the question.
  var DAMMA = 'It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being asked about.';
  var FATHA = 'It ends in fatḥah (ـَ) because the action is done to it (it is the object).';
  var PREP = 'It ends in kasrah (ـِ) because it comes after a preposition.';
  var AL = 'الـ (the) is added at the front. ';
  var PAST = 'Past-tense verb in its basic “he” form, so nothing is added.';
  var W = {
    'أَيْنَ': 'Question word. Its ending never changes.', 'كَيْفَ': 'Question word. Its ending never changes.',
    'مَاذَا': 'Question word, used before a verb.', 'مَا': 'Question word, used before a noun.', 'مَنْ': 'Question word for people.',
    'مَتَى': 'Question word for time.', 'كَمْ': 'Question word for number. The noun after it is singular and ends in ـًا.',
    'لِمَاذَا': 'لِـ (for) + مَاذَا (what) = “for what?”, that is, “why?”.', 'بِمَاذَا': 'بِـ (with) + مَاذَا (what) = “with what?”.',
    'بِكَمِ': 'بِـ (for) + كَمْ (how much). The small kasrah at the end only joins it smoothly to الـ in the next word.',
    'فِي': 'Preposition. The noun after it ends in kasrah.', 'مِنَ': 'The preposition مِنْ. Its end becomes ـَ only to join smoothly to الـ in the next word.',
    'إِلَى': 'Preposition. The noun after it ends in kasrah.', 'عَنِ': 'The preposition عَنْ. Its end becomes ـِ only to join smoothly to الـ in the next word.',
    'بَعْدَ': 'A time word. The noun after it ends in kasrah.', 'عِنْدَمَا': 'عِنْدَ (at) + مَا = “at the time when”. A verb follows it.',
    'لَمْ': 'Comes before a present-tense verb, gives it a past negative meaning and shortens its ending.',
    'أَنْ': 'Links two parts of a sentence: بَعْدَ أَنْ خَرَجَ = “after he came out”.', 'ذٰلِكَ': 'Pointing word for something far or already mentioned.',
    'مَعًا': 'مَعَ (with) + ـًا, used as “together”.', 'أَوَّلًا': 'أَوَّل (first) + ـًا. The ـًا ending turns it into “firstly, at first”.',
    'لَهُ': 'لِـ (for) + ـهُ (him). “For him” is how Arabic says “he has”.', 'بِهَا': 'بِـ (with) + ـهَا (it, feminine), referring back to الْكَلِمَة.',
    'الَّتِي': 'Joins a feminine noun to a description: الْكَلِمَةُ الَّتِي… = “the word which…”.',
    'كَانَ': PAST + ' With another verb after it (كَانَ يَفْعَلُ) it means “was doing”.',
    'لَعِبَ': PAST, 'سَاعَدَ': PAST, 'فَعَلَ': PAST, 'وَقَعَ': PAST, 'وَضَعَ': PAST, 'حَدَثَ': PAST, 'وَجَدَ': PAST, 'قَالَ': PAST,
    'رَكِبَ': PAST, 'ذَهَبَ': PAST, 'حَمَلَ': PAST, 'رَأَى': PAST, 'خَرَجَ': PAST, 'نَزَلَ': PAST, 'سَأَلَ': PAST,
    'اسْتَيْقَظَ': PAST + ' The first alif is not pronounced when a word comes before it.',
    'يَفْعَلُ': 'Present tense of فَعَلَ. The يَـ at the front means “he”.', 'تَفْعَلُ': 'Present tense of فَعَلَ. The تَـ at the front means “she”.',
    'تَسْتَيْقِظُ': 'Present tense of اِسْتَيْقَظَ. The تَـ at the front means “she”.', 'تَشْرَبُ': 'Present tense of شَرِبَ. The تَـ at the front means “she”.',
    'يَأْكُلُ': 'Present tense of أَكَلَ. The يَـ at the front means “he”.', 'يَرْعَى': 'Present tense of رَعَى. The يَـ at the front means “he”.',
    'فَعَلَا': 'فَعَلَ + ـَا. The added alif shows that two people did it.', 'رَكِبَا': 'رَكِبَ + ـَا. The added alif shows that two people did it.',
    'يَأْتِ': 'Present tense يَأْتِي (“he comes”). After لَمْ the final ي is dropped. لَمْ يَأْتِ = “did not come”.',
    'يَشْرَبِ': 'Present tense يَشْرَبُ (“he drinks”). After لَمْ the ending becomes sukūn (يَشْرَبْ); the kasrah here only joins it to الـ in the next word.',
    'الِاسْتِيقَاظِ': AL + 'This is the noun made from the verb اِسْتَيْقَظَ (“waking up”). ' + 'It ends in kasrah because it comes after بَعْدَ.',
    'الْفَأْرُ': AL + DAMMA, 'الْأَسَدُ': AL + DAMMA, 'الْيَوْمُ': AL + DAMMA, 'الْمَاءُ': AL + DAMMA, 'الْغُرَابُ': AL + DAMMA, 'الْوَلَدُ': AL + DAMMA,
    'النَّاسُ': AL + DAMMA, 'الرَّجُلُ': AL + DAMMA, 'الْكَلْبُ': AL + DAMMA, 'الْقَلَمُ': AL + DAMMA, 'الْكِتَابُ': AL + DAMMA, 'الْكَلِمَةُ': AL + DAMMA,
    'الْبَيْتُ': AL + DAMMA, 'الْمَرْأَةُ': AL + DAMMA + ' With الـ the word اِمْرَأَة is written الْمَرْأَة.',
    'الْأَسَدَ': AL + FATHA, 'الْمَاءَ': AL + FATHA, 'الْحِمَارَ': AL + FATHA, 'الْبِئْرَ': AL + FATHA, 'التُّرَابَ': AL + FATHA,
    'الْغَابَةِ': AL + PREP, 'الْجَرَّةِ': AL + PREP, 'الْيَوْمِ': AL + PREP, 'الْآخِرِ': AL + PREP, 'الْبِئْرِ': AL + PREP, 'الثَّمَنِ': AL + PREP,
    'أَيَّامٍ': 'Plural of يَوْم (day). It ends in ـٍ because it comes after بَعْدَ and has no الـ.',
    'لِلْمَاءِ': 'لِـ (to, for) + الْمَاء (the water). The alif of الـ is dropped in writing, and the word ends in kasrah because of لِـ.',
    'لِلنَّاسِ': 'لِـ (to, for) + النَّاس (the people). The alif of الـ is dropped in writing, and the word ends in kasrah because of لِـ.',
    'لِلْكَلْبِ': 'لِـ (to, for) + الْكَلْب (the dog). The alif of الـ is dropped in writing, and the word ends in kasrah because of لِـ.',
    'أَهْلُ': 'First word of a possessive pair: أَهْلُ الْقَرْيَةِ = “the people of the village”. It takes no الـ and no tanwīn.',
    'دَرْسُ': 'First word of a possessive pair: دَرْسُ الْقِصَّةِ = “the lesson of the story”. It takes no الـ and no tanwīn.',
    'الْقَرْيَةِ': AL + 'It ends in kasrah because it is the second word of a possessive pair (the people of the village).',
    'الْقِصَّةِ': AL + 'It ends in kasrah because it is the second word of a possessive pair (the lesson of the story).',
    'الْأَوَّلِ': AL + 'It describes الْيَوْمِ, so it copies its الـ and its kasrah.', 'الثَّالِثِ': AL + 'It describes الْيَوْمِ, so it copies its الـ and its kasrah.',
    'أَحَدٌ': 'No الـ, so it ends in tanwīn (ـٌ). With a negative it means “nobody”.',
    'جُحَا': 'A name. It ends in alif, so its ending does not show any vowel.',
    'وَابْنُهُ': 'وَ (and) + اِبْن (son) + ـهُ (his) = “and his son”.',
    'مَرَّةً': 'It ends in ـً because it comes after كَمْ.', 'أَخًا': 'أَخ (brother) + ـًا. The noun after كَمْ ends this way.', 'أُخْتًا': 'أُخْت (sister) + ـًا. The noun after كَمْ ends this way.'
  };

  document.addEventListener('DOMContentLoaded', function () {
    var A = window.ArabicLessons;

    // Speaker button: plays the recorded question (one part of a shared recording).
    var player = new Audio(), stopAt = 0, active = null, raf = 0;
    function halt() { player.pause(); cancelAnimationFrame(raf); if (active) active.classList.remove('playing'); active = null; }
    function watch() { if (player.currentTime >= stopAt || player.ended) { halt(); return; } raf = requestAnimationFrame(watch); }
    [].forEach.call(document.querySelectorAll('.q[data-clip]'), function (q) {
      var text = q.querySelector('.q-text'); if (!text) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'q-speak'; b.textContent = '🔊'; b.title = 'Listen to the question';
      b.setAttribute('aria-label', 'Listen to the question');
      b.addEventListener('click', function () {
        var same = active === b; halt(); if (same) return;
        var from = +q.dataset.from; stopAt = +q.dataset.to;
        function go() {
          player.currentTime = from; player.playbackRate = 0.9;
          active = b; b.classList.add('playing');
          player.play().then(function () { raf = requestAnimationFrame(watch); }).catch(halt);
        }
        if (player.getAttribute('src') !== q.dataset.clip) {
          player.src = q.dataset.clip;
          player.addEventListener('loadedmetadata', go, { once: true });
          player.load();
        } else go();
      });
      text.insertBefore(b, text.firstChild);
    });
    [].forEach.call(document.querySelectorAll('.q-text > .ar'), function (span) {
      var text = span.textContent.trim(), p = span.parentNode, open = false;
      var tokens = text.split(/\s+/).map(function (t) { return t.replace(/[؟،.!:]/g, ''); }).filter(Boolean);
      if (!tokens.some(function (t) { return G[t]; })) return;
      var hint = document.createElement('button');
      hint.type = 'button'; hint.className = 'split-hint';
      var row = document.createElement('div');
      row.className = 'word-row'; row.dir = 'rtl'; row.hidden = true;
      var note = document.createElement('div');
      note.className = 'split-note'; note.hidden = true;
      tokens.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'word-chip';
        b.innerHTML = '<span class="ar" lang="ar"></span><small dir="ltr"></small>';
        b.firstChild.textContent = t;
        b.addEventListener('click', function () {
          var g = G[t];
          [].forEach.call(row.children, function (x) { x.classList.remove('sel'); });
          b.classList.add('shown'); b.classList.add('sel');
          b.lastChild.textContent = g ? g[0] : '(no note for this word yet)';
          if (!g) { note.hidden = true; return; }
          var html = '<b><span class="ar" lang="ar" dir="rtl"></span> · ' + g[0] + '</b>';
          if (g[1] && g[1] !== t) html += '<span class="base">Basic form: <span class="ar" lang="ar" dir="rtl"></span> (' + g[2] + ')</span>';
          if (W[t]) html += '<span class="why">' + W[t] + '</span>';
          if (g[1] && A) {
            var words = A.get().words || {};
            if (!words[g[1]]) { words[g[1]] = { en: g[2], k: 0, s: 0 }; A.set('words', words); html += '<span class="added">Added to your <a href="vocab.html">vocabulary game</a>.</span>'; }
            else if (words[g[1]].k) { words[g[1]].k = 0; A.set('words', words); html += '<span class="added">Moved back to “still learning” in your <a href="vocab.html">vocabulary game</a>.</span>'; }
            else html += '<span class="added">Already waiting in your <a href="vocab.html">vocabulary game</a>.</span>';
          }
          note.innerHTML = html;
          var ars = note.querySelectorAll('.ar');
          ars[0].textContent = t; if (ars[1]) ars[1].textContent = g[1];
          note.hidden = false;
        });
        row.appendChild(b);
      });
      function paint() {
        row.hidden = !open; if (!open) note.hidden = true;
        hint.textContent = open ? 'Hide the words' : 'Not sure? Tap to split it into words';
      }
      function toggle() { open = !open; paint(); }
      span.classList.add('splittable');
      span.addEventListener('click', toggle);
      hint.addEventListener('click', toggle);
      p.appendChild(hint);
      p.parentNode.insertBefore(row, p.nextSibling);
      row.parentNode.insertBefore(note, row.nextSibling);
      paint();
    });
  });
})();
