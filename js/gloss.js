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
    'أَوَّلًا': ['first, at first'], 'لَهُ': ['to him, for him; he has'], 'بِهَا': ['with it'], 'الَّتِي': ['which, that (feminine)'],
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
    'مَرَّةً': ['time, once', 'مَرَّةٌ', 'one time, once'],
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
    'مَاذَا': 'Question word, used before a verb.', 'مَا': 'As a question it means “what?” and is followed by a noun. In the middle of a sentence it means “the thing that”.', 'مَنْ': 'Question word for people (“who?”). At the start of a saying it can also mean “whoever”.',
    'مَتَى': 'Question word for time.', 'كَمْ': 'Question word for number. The noun after it is singular and ends in ـًا.',
    'لِمَاذَا': 'لِـ (for) + مَاذَا (what) = “for what?”, that is, “why?”.', 'بِمَاذَا': 'بِـ (with) + مَاذَا (what) = “with what?”.',
    'بِكَمِ': 'بِـ (for) + كَمْ (how much). The small kasrah at the end only joins it smoothly to الـ in the next word.',
    'فِي': 'Preposition. The noun after it ends in kasrah.', 'مِنَ': 'The preposition مِنْ. Its end becomes ـَ only to join smoothly to الـ in the next word.',
    'إِلَى': 'Preposition. The noun after it ends in kasrah.', 'عَنِ': 'The preposition عَنْ. Its end becomes ـِ only to join smoothly to الـ in the next word.',
    'بَعْدَ': 'A time word. The noun after it ends in kasrah.', 'عِنْدَمَا': 'عِنْدَ (at) + مَا = “at the time when”. A verb follows it.',
    'لَمْ': 'Comes before a present-tense verb, gives it a past negative meaning and shortens its ending.',
    'أَنْ': 'Links two parts of a sentence: بَعْدَ أَنْ خَرَجَ = “after he came out”.', 'ذٰلِكَ': 'Pointing word for something far or already mentioned.',
    'مَعًا': 'مَعَ (with) + ـًا, used as “together”.', 'أَوَّلًا': 'أَوَّل (first) + ـًا. The ـًا ending turns it into “firstly, at first”.',
    'لَهُ': 'لِـ (for, to) + ـهُ (him). In لَهُ أَخٌ, “for him is a brother” means “he has a brother”.', 'بِهَا': 'بِـ (with) + ـهَا (it, feminine), referring back to الْكَلِمَة.',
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
    'مَرَّةً': 'مَرَّة + ـً. This ending is used when counting times: after كَمْ (how many times?), or in مَرَّةً ثَانِيَةً (a second time).', 'أَخًا': 'أَخ (brother) + ـًا. The noun after كَمْ ends this way.', 'أُخْتًا': 'أُخْت (sister) + ـًا. The noun after كَمْ ends this way.'
  };

  // Words of the story sentences: word: [meaning here, dictionary form, its meaning, why it looks like this]
  var S = { "أَسَدٌ": [ "a lion", "أَسَدٌ", "lion", "It has no الـ, so it ends in tanwīn (ـٌ) and means “a …”. It is the subject of كَانَ." ],
    "نَائِمًا": [ "sleeping", "نَائِمٌ", "sleeping", "It ends in ـًا because it tells what the subject of كَانَ was. كَانَ makes this word end that way." ],
    "جَاءَ": [ "came", "جَاءَ", "he came", "Past-tense verb in its basic “he” form, so nothing is added." ],
    "فَأْرٌ": [ "a mouse", "فَأْرٌ", "mouse", "It has no الـ, so it ends in tanwīn (ـٌ) and means “a …”. It is the one doing the action." ],
    "صَغِيرٌ": [ "small", "صَغِيرٌ", "small", "It describes فَأْرٌ, so it comes after it and copies its ending (ـٌ)." ],
    "وَلَعِبَ": [ "and played", "لَعِبَ", "he played", "وَ (and) is joined to the front of لَعِبَ." ],
    "عَلَى": [ "on", null, null, "Preposition. The noun after it ends in kasrah." ],
    "ظَهْرِهِ": [ "his back", "ظَهْرٌ", "back", "ظَهْر (back) + ـهِ (his). It ends in kasrah because it follows عَلَى." ],
    "اِسْتَيْقَظَ": [ "woke up", "اِسْتَيْقَظَ", "he woke up", "Past-tense verb in its basic “he” form, so nothing is added." ],
    "غَاضِبًا": [ "angry", "غَاضِبٌ", "angry", "It ends in ـًا because it describes the state someone was in when the action happened." ],
    "وَأَمْسَكَ": [ "and seized", "أَمْسَكَ", "he seized, held", "وَ (and) is joined to the front of أَمْسَكَ." ],
    "الْفَأْرَ": [ "the mouse", "فَأْرٌ", "mouse", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)." ],
    "اُتْرُكْنِي": [ "let me go", "تَرَكَ", "he left, let go", "Command form of تَرَكَ: اُتْرُكْ (leave!) + ـنِي (me)." ],
    "وَسَأُسَاعِدُكَ": [ "and I will help you", "سَاعَدَ", "he helped", "Four parts: وَ (and) + سَـ (will) + أُسَاعِدُ (I help) + ـكَ (you)." ],
    "يَوْمًا": [ "one day, some day", "يَوْمٌ", "day", "يَوْم + ـًا. This ending makes it a time expression: “some day”." ],
    "ضَحِكَ": [ "laughed", "ضَحِكَ", "he laughed", "Past-tense verb in its basic “he” form, so nothing is added." ],
    "وَتَرَكَهُ": [ "and let him go", "تَرَكَ", "he left, let go", "Three parts: وَ (and) + تَرَكَ (left) + ـهُ (him)." ],
    "شَبَكَةِ": [ "the net of", "شَبَكَةٌ", "net", "Kasrah because it follows فِي. No tanwīn because it is the first word of a possessive pair: شَبَكَةِ صَيَّادٍ = a hunter’s net." ],
    "صَيَّادٍ": [ "a hunter", "صَيَّادٌ", "hunter", "Second word of a possessive pair, so it ends in ـٍ." ],
    "سَمِعَ": [ "heard", "سَمِعَ", "he heard", "Past-tense verb in its basic “he” form, so nothing is added." ],
    "صَوْتَهُ": [ "his voice", "صَوْتٌ", "voice, sound", "صَوْت (voice) + ـهُ (his). Fatḥah on the ت because it is the thing heard (the object)." ],
    "فَجَاءَ": [ "so he came", "جَاءَ", "he came", "فَـ (so, then) is joined to the front of جَاءَ." ],
    "وَقَطَعَ": [ "and cut", "قَطَعَ", "he cut", "وَ (and) is joined to the front of قَطَعَ." ],
    "الشَّبَكَةَ": [ "the net", "شَبَكَةٌ", "net", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)." ],
    "بِأَسْنَانِهِ": [ "with his teeth", "سِنٌّ", "tooth", "Three parts: بِـ (with) + أَسْنَان (teeth, the plural of سِنّ) + ـهِ (his)." ],
    "شُكْرًا": [ "thank you", "شُكْرٌ", "thanks", "A fixed expression. It is always said with ـًا." ],
    "لَكَ": [ "to you", null, null, "لِـ (to) + ـكَ (you, speaking to a male)." ],
    "يَا": [ "O … (calling someone)", null, null, "Calling word placed before the person you are speaking to." ],
    "صَدِيقِي": [ "my friend", "صَدِيقٌ", "friend", "صَدِيق (friend) + ـِي (my)." ],
    "الصَّغِيرَ": [ "the little", "صَغِيرٌ", "small", "الـ + صَغِير. It describes صَدِيقِي. It ends in fatḥah because a person called with يَا and “my” is treated like an object." ],
    "حَارًّا": [ "hot", "حَارٌّ", "hot", "It ends in ـًا because it tells what the subject of كَانَ was. كَانَ makes this word end that way." ],
    "وَكَانَ": [ "and was", "كَانَ", "he was", "وَ (and) is joined to the front of كَانَ." ],
    "عَطْشَانَ": [ "thirsty", "عَطْشَانُ", "thirsty", "It tells what the subject of كَانَ was, so it takes fatḥah. Words of this pattern never take tanwīn." ],
    "بَحَثَ": [ "searched", "بَحَثَ", "he searched", "Past-tense verb in its basic “he” form, so nothing is added. With عَنْ after it, it means “looked for”." ],
    "الْمَاءِ": [ "the water", "مَاءٌ", "water", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition." ],
    "كُلِّ": [ "every", "كُلٌّ", "every, all", "Kasrah because it follows فِي. The noun after كُلّ also ends in kasrah." ],
    "مَكَانٍ": [ "place", "مَكَانٌ", "place", "It follows كُلِّ, so it ends in ـٍ. كُلِّ مَكَانٍ = every place." ],
    "ثُمَّ": [ "then", null, null, "Joining word: “then, after that”. Its ending never changes." ],
    "جَرَّةً": [ "a jar", "جَرَّةٌ", "jar", "It ends in ـً because the action is done to it (he saw it) and it has no الـ." ],
    "فِيهَا": [ "in it", null, null, "فِي (in) + ـهَا (it, feminine), referring back to the jar." ],
    "مَاءٌ": [ "water", "مَاءٌ", "water", "No الـ, so it ends in tanwīn (ـٌ): “some water”." ],
    "قَلِيلٌ": [ "a little", "قَلِيلٌ", "little, few", "It describes مَاءٌ, so it comes after it and copies its ending (ـٌ)." ],
    "لٰكِنَّ": [ "but", null, null, "The noun right after لٰكِنَّ ends in fatḥah (here الْمَاءَ)." ],
    "بَعِيدًا": [ "far", "بَعِيدٌ", "far", "It ends in ـًا because it tells what the subject of كَانَ was. كَانَ makes this word end that way." ],
    "عَنْ": [ "from, away from", null, null, "Preposition. The noun after it ends in kasrah." ],
    "مِنْقَارِهِ": [ "his beak", "مِنْقَارٌ", "beak", "مِنْقَار (beak) + ـهِ (his). It ends in kasrah because it follows عَنْ." ],
    "فَكَّرَ": [ "thought", "فَكَّرَ", "he thought", "Past tense, “he” form. The doubled middle letter (ـكَّـ) belongs to this verb pattern." ],
    "قَلِيلًا": [ "a little, for a while", "قَلِيلٌ", "little, few", "قَلِيل + ـًا. The ـًا ending turns it into “a little (while)”." ],
    "جَمَعَ": [ "gathered", "جَمَعَ", "he gathered", "Past-tense verb in its basic “he” form, so nothing is added." ],
    "حِجَارَةً": [ "stones", "حَجَرٌ", "stone", "Plural of حَجَر (stone). It ends in ـً because it is the thing gathered (the object) and has no الـ." ],
    "صَغِيرَةً": [ "small", "صَغِيرٌ", "small", "Feminine form (with ة) because it describes the plural حِجَارَة, and it copies its ـً ending." ],
    "الْحِجَارَةَ": [ "the stones", "حَجَرٌ", "stone", "الـ + حِجَارَة, the plural of حَجَر (stone). It ends in fatḥah (ـَ) because the action is done to it (it is the object)." ],
    "حَجَرًا": [ "one stone", "حَجَرٌ", "stone", "حَجَر (stone) + ـًا. The ـًا ending here shows the manner: one stone at a time." ],
    "حَجَرٍ": [ "a stone", "حَجَرٌ", "stone", "حَجَر (stone) + ـٍ. It ends in kasrah with tanwīn because it comes after بَعْدَ and has no الـ." ],
    "اِرْتَفَعَ": [ "rose", "اِرْتَفَعَ", "it rose", "Past-tense verb in its basic “he” form, so nothing is added." ],
    "فَشَرِبَ": [ "so he drank", "شَرِبَ", "he drank", "فَـ (so, then) is joined to the front of شَرِبَ." ],
    "وَطَارَ": [ "and flew", "طَارَ", "he flew", "وَ (and) is joined to the front of طَارَ." ],
    "سَعِيدًا": [ "happy", "سَعِيدٌ", "happy", "It ends in ـًا because it describes the state someone was in when the action happened." ],
    "وَلَدٌ": [ "a boy", "وَلَدٌ", "boy", "It has no الـ, so it ends in tanwīn (ـٌ) and means “a …”. It is the subject of كَانَ." ],
    "الْغَنَمَ": [ "the sheep", "غَنَمٌ", "sheep", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)." ],
    "قُرْبَ": [ "near", null, null, "A place word. The noun after it ends in kasrah." ],
    "قَرْيَتِهِ": [ "his village", "قَرْيَةٌ", "village", "قَرْيَة (village) + ـهِ (his). The ة is written ت when an ending is added. Kasrah because it follows قُرْبَ." ],
    "ذَاتَ": [ "one (in “one day”)", null, null, "Fixed expression: ذَاتَ يَوْمٍ = “one day”." ],
    "يَوْمٍ": [ "day", "يَوْمٌ", "day", "It ends in ـٍ because it follows ذَاتَ (one day) or كُلَّ (every day)." ],
    "صَاحَ": [ "shouted", "صَاحَ", "he shouted", "Past-tense verb in its basic “he” form, so nothing is added." ],
    "الذِّئْبُ": [ "the wolf", "ذِئْبٌ", "wolf", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about." ],
    "مُسْرِعِينَ": [ "hurrying", "مُسْرِعٌ", "hurrying, quick", "مُسْرِع + ـِينَ (plural ending). It describes the state the people came in." ],
    "وَلٰكِنْ": [ "but", null, null, "وَ (and) + لٰكِنْ (but)." ],
    "يَجِدُوا": [ "(they) find", "وَجَدَ", "he found", "Present tense يَجِدُونَ (“they find”). After لَمْ the final ن is dropped. لَمْ يَجِدُوا = “they did not find”." ],
    "ذِئْبًا": [ "a wolf", "ذِئْبٌ", "wolf", "It ends in ـًا because the action is done to it and it has no الـ." ],
    "وَقَالَ": [ "and said", "قَالَ", "he said", "وَ (and) is joined to the front of قَالَ." ],
    "كُنْتُ": [ "I was", "كَانَ", "he was", "كَانَ with the ending ـتُ (I). The middle alif drops out: كُنْتُ." ],
    "أَمْزَحُ": [ "I joke", "مَزَحَ", "he joked", "Present tense of مَزَحَ. The أَ at the front means “I”. كُنْتُ أَمْزَحُ = I was joking." ],
    "الثَّانِي": [ "the second", "ثَانٍ", "second", "الـ + ثَانِي. It describes الْيَوْمِ. Its kasrah does not show because the word ends in ي." ],
    "الشَّيْءَ": [ "the thing", "شَيْءٌ", "thing", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)." ],
    "نَفْسَهُ": [ "itself, the same", "نَفْسٌ", "self", "نَفْس (self) + ـهُ (it). الشَّيْءَ نَفْسَهُ = the same thing." ],
    "وَفِي": [ "and on, and in", null, null, "وَ (and) + فِي (in, on)." ],
    "حَقًّا": [ "really, truly", "حَقٌّ", "truth", "حَقّ (truth) + ـًا = “truly”." ],
    "كَثِيرًا": [ "a lot", "كَثِيرٌ", "much, many", "كَثِير + ـًا. The ـًا ending turns it into “a lot”." ],
    "تَعَلَّمَ": [ "learned", "تَعَلَّمَ", "he learned", "Past tense, “he” form. The تَـ at the front and the doubled لّ belong to this verb pattern." ],
    "أَنَّ": [ "that", null, null, "Introduces a sentence. The noun right after أَنَّ ends in fatḥah (here الْكَذَّابَ)." ],
    "الْكَذَّابَ": [ "the liar", "كَذَّابٌ", "liar", "الـ (the) is added at the front. It ends in fatḥah because it comes right after أَنَّ." ],
    "لَا": [ "not", null, null, "Before a present-tense verb it means “does not” or “cannot”." ],
    "يُصَدِّقُهُ": [ "believe him", "صَدَّقَ", "he believed", "يُصَدِّقُ (believes) + ـهُ (him). The doer, النَّاسُ, comes after the verb." ],
    "مَعَ": [ "with", null, null, "The noun after it ends in kasrah." ],
    "ابْنِهِ": [ "his son", "اِبْنٌ", "son", "اِبْن (son) + ـهِ (his). Kasrah because it follows مَعَ." ],
    "السُّوقِ": [ "the market", "سُوقٌ", "market", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition." ],
    "وَمَعَهُمَا": [ "and with the two of them", null, null, "Three parts: وَ (and) + مَعَ (with) + ـهُمَا (the two of them)." ],
    "حِمَارٌ": [ "a donkey", "حِمَارٌ", "donkey", "It has no الـ, so it ends in tanwīn (ـٌ) and means “a …”." ],
    "وَمَشَى": [ "and walked", "مَشَى", "he walked", "وَ (and) is joined to the front of مَشَى." ],
    "ابْنُهُ": [ "his son", "اِبْنٌ", "son", "اِبْن (son) + ـهُ (his). Ḍammah because he is the one doing the action." ],
    "خَلْفَهُ": [ "behind him", null, null, "خَلْفَ (behind) + ـهُ (him)." ],
    "اُنْظُرُوا": [ "look! (to a group)", "نَظَرَ", "he looked", "Command form of نَظَرَ. The ـُوا ending speaks to several people." ],
    "الْأَبُ": [ "the father", "أَبٌ", "father", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about." ],
    "يَرْكَبُ": [ "rides", "رَكِبَ", "he rode", "Present tense of رَكِبَ. The يَـ at the front means “he”." ],
    "وَالْوَلَدُ": [ "and the boy", "وَلَدٌ", "boy", "Three parts: وَ (and) + الـ (the) + وَلَد (boy). It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about." ],
    "الصَّغِيرُ": [ "the little", "صَغِيرٌ", "small", "It describes الْوَلَدُ, so it copies its الـ and its ḍammah." ],
    "يَمْشِي": [ "walks", "مَشَى", "he walked", "Present tense of مَشَى. The يَـ at the front means “he”." ],
    "فَنَزَلَ": [ "so he got down", "نَزَلَ", "he went down", "فَـ (so, then) is joined to the front of نَزَلَ." ],
    "وَرَكِبَ": [ "and rode", "رَكِبَ", "he rode", "وَ (and) is joined to the front of رَكِبَ." ],
    "وَأَبُوهُ": [ "and his father", "أَبٌ", "father", "Three parts: وَ (and) + أَبُو (father) + ـهُ (his). أَب becomes أَبُو before an ending when it is the doer." ],
    "الْكَبِيرُ": [ "the old, the big", "كَبِيرٌ", "big, old", "It describes أَبُوهُ, so it takes الـ and ḍammah like it." ],
    "فَرَكِبَا": [ "so the two of them rode", "رَكِبَ", "he rode", "فَـ (so) + رَكِبَ + ـَا. The added alif shows that two people did it." ],
    "مِسْكِينٌ": [ "poor (to be pitied)", "مِسْكِينٌ", "poor, to be pitied", "No الـ, so it ends in tanwīn. It is put first in the sentence for emphasis." ],
    "هٰذَا": [ "this", null, null, "Pointing word for something near (masculine). Its ending never changes." ],
    "الْحِمَارُ": [ "the donkey", "حِمَارٌ", "donkey", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about." ],
    "فَنَزَلَا": [ "so the two of them got down", "نَزَلَ", "he went down", "فَـ (so) + نَزَلَ + ـَا. The added alif shows that two people did it." ],
    "وَمَشَيَا": [ "and the two of them walked", "مَشَى", "he walked", "وَ (and) + مَشَى + ـَا (two people). The final ى turns into ي before the ending: مَشَيَا." ],
    "وَقَالُوا": [ "and they said", "قَالَ", "he said", "وَ (and) + قَالَ + ـُوا. The ـُوا ending shows that a group did it." ],
    "عِنْدَهُمَا": [ "the two of them have", null, null, "عِنْدَ (at, with) + ـهُمَا (the two of them). “With them is…” is how Arabic says “they have”." ],
    "وَلَا": [ "and not", null, null, "وَ (and) + لَا (not)." ],
    "يَرْكَبَانِهِ": [ "the two of them ride it", "رَكِبَ", "he rode", "يَرْكَبَانِ (the two of them ride; ـَانِ shows two people) + ـهِ (it)." ],
    "لِابْنِهِ": [ "to his son", "اِبْنٌ", "son", "Three parts: لِـ (to) + اِبْن (son) + ـهِ (his)." ],
    "بُنَيَّ": [ "my dear son", "اِبْنٌ", "son", "A loving “small” form of اِبْن (son) with “my” built in: “my little son”." ],
    "رِضَا": [ "the approval of", "رِضًا", "approval, being pleased", "First word of a possessive pair: رِضَا النَّاسِ = people’s approval. It ends in alif, so no vowel shows." ],
    "النَّاسِ": [ "the people", "نَاسٌ", "people", "الـ (the) is added at the front. It ends in kasrah because it is the second word of a possessive pair." ],
    "غَايَةٌ": [ "a goal", "غَايَةٌ", "goal", "It has no الـ, so it ends in tanwīn (ـٌ) and means “a …”." ],
    "تُدْرَكُ": [ "is reached", "أَدْرَكَ", "he reached", "Passive form: the تُـ at the front, with fatḥah before the last letter, means “is reached”. لَا تُدْرَكُ = cannot be reached." ],
    "رَجُلٌ": [ "a man", "رَجُلٌ", "man", "It has no الـ, so it ends in tanwīn (ـٌ) and means “a …”. It is the subject of كَانَ." ],
    "طَرِيقٍ": [ "a road", "طَرِيقٌ", "road", "It ends in ـٍ because it follows فِي and has no الـ." ],
    "فَاشْتَدَّ": [ "and became severe", "اِشْتَدَّ", "it became severe", "فَـ (so) + اِشْتَدَّ. اِشْتَدَّ عَلَيْهِ الْعَطَشُ = the thirst became hard on him." ],
    "عَلَيْهِ": [ "on him", null, null, "عَلَى (on) + ـهِ (him). عَلَى is written عَلَيْـ before an ending." ],
    "الْعَطَشُ": [ "the thirst", "عَطَشٌ", "thirst", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about." ],
    "بِئْرًا": [ "a well", "بِئْرٌ", "well", "It ends in ـًا because the action is done to it and it has no الـ." ],
    "وَشَرِبَ": [ "and drank", "شَرِبَ", "he drank", "وَ (and) is joined to the front of شَرِبَ." ],
    "فَرَأَى": [ "then he saw", "رَأَى", "he saw", "فَـ (so, then) is joined to the front of رَأَى." ],
    "كَلْبًا": [ "a dog", "كَلْبٌ", "dog", "It ends in ـًا because the action is done to it and it has no الـ." ],
    "يَلْهَثُ": [ "panting", "لَهَثَ", "he panted", "Present tense of لَهَثَ. The يَـ at the front means “he”." ],
    "وَيَأْكُلُ": [ "and eating", "أَكَلَ", "he ate", "وَ (and) + يَأْكُلُ, the present tense of أَكَلَ. The يَـ means “he”." ],
    "الْعَطَشِ": [ "the thirst", "عَطَشٌ", "thirst", "الـ (the) is added at the front. It ends in kasrah because it follows مِنَ: “from thirst”." ],
    "نَفْسِهِ": [ "himself", "نَفْسٌ", "self", "نَفْس (self) + ـهِ (his). فِي نَفْسِهِ = to himself, in his mind." ],
    "عَطْشَانُ": [ "thirsty", "عَطْشَانُ", "thirsty", "Ḍammah because it is what is being said about the dog. Words of this pattern never take tanwīn." ],
    "كَمَا": [ "just as", null, null, "كَـ (like) + مَا = “just as”." ],
    "أَنَا": [ "I", null, null, "Pronoun. Its ending never changes." ],
    "ثَانِيَةً": [ "second", "ثَانٍ", "second", "Feminine form (with ة) to match مَرَّةً, and it copies its ـً ending." ],
    "وَمَلَأَ": [ "and filled", "مَلَأَ", "he filled", "وَ (and) is joined to the front of مَلَأَ." ],
    "خُفَّهُ": [ "his leather sock", "خُفٌّ", "leather sock", "خُفّ + ـهُ (his). Fatḥah on the ف because it is the thing filled (the object)." ],
    "مَاءً": [ "with water", "مَاءٌ", "water", "مَاء + ـً. The ending shows what it was filled with." ],
    "وَسَقَى": [ "and gave a drink to", "سَقَى", "he gave a drink to", "وَ (and) is joined to the front of سَقَى." ],
    "الْكَلْبَ": [ "the dog", "كَلْبٌ", "dog", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)." ],
    "فَشَكَرَ": [ "so (He) appreciated", "شَكَرَ", "he thanked", "فَـ (so, then) is joined to the front of شَكَرَ." ],
    "اللهُ": [ "Allah", null, null, "Ḍammah because He is the one doing the action." ],
    "وَغَفَرَ": [ "and forgave", "غَفَرَ", "he forgave", "وَ (and) is joined to the front of غَفَرَ." ] };
  var S2 = {"يُحِبُّ": ["loves", "أَحَبَّ", "he loved", "Present tense of أَحَبَّ. The يُـ at the front means “he”."], "سَامِي": ["Sami (a name)", null, null, "A name. It ends in ي, so its ending does not show a vowel."], "كُرَةَ": ["the ball of", "كُرَةٌ", "ball", "Fatḥah because it is the thing loved (the object). No tanwīn because it is the first word of a pair: كُرَةَ الْقَدَمِ = “the ball of the foot”, football."], "الْقَدَمِ": ["the foot", "قَدَمٌ", "foot", "الـ (the) is added at the front. It ends in kasrah because it is the second word of a possessive pair."], "كُلَّ": ["every", "كُلٌّ", "every, all", "Fatḥah because كُلَّ يَوْمٍ (“every day”) tells when something happens. The noun after كُلّ ends in kasrah."], "يَلْعَبُ": ["plays", "لَعِبَ", "he played", "Present tense of لَعِبَ. The يَـ at the front means “he”."], "أَصْدِقَائِهِ": ["his friends", "صَدِيقٌ", "friend", "أَصْدِقَاء (friends, the plural of صَدِيق) + ـهِ (his). Kasrah because it follows مَعَ."], "الْمَدْرَسَةِ": ["the school", "مَدْرَسَةٌ", "school", "الـ (the) is added at the front. It ends in kasrah because it comes after بَعْدَ."], "يَوْمَ": ["on the day of", "يَوْمٌ", "day", "Fatḥah because it tells when: يَوْمَ السَّبْتِ = on Saturday."], "السَّبْتِ": ["Saturday", "السَّبْتُ", "Saturday", "It ends in kasrah because it is the second word of the pair يَوْمَ السَّبْتِ (“the day of Saturday”)."], "كَانَتْ": ["was", "كَانَ", "he was", "كَانَ + ـَتْ. The ending shows the subject is feminine (مُبَارَاةٌ)."], "عِنْدَهُمْ": ["they had", null, null, "عِنْدَ (at, with) + ـهُمْ (them). “With them was…” is how Arabic says “they had”."], "مُبَارَاةٌ": ["a match", "مُبَارَاةٌ", "match", "It has no الـ, so it ends in tanwīn (ـٌ): “a match”."], "مُهِمَّةٌ": ["important", "مُهِمٌّ", "important", "Feminine (with ة) because it describes مُبَارَاةٌ, and it copies its ending (ـٌ)."], "أَوَّلِ": ["the beginning of", "أَوَّلُ", "first, beginning", "Kasrah because it follows فِي. No الـ because it is the first word of a pair: أَوَّلِ الْمُبَارَاةِ = the start of the match."], "الْمُبَارَاةِ": ["the match", "مُبَارَاةٌ", "match", "الـ (the) is added at the front. It ends in kasrah because it follows فِي or is the second word of a possessive pair."], "سَجَّلَ": ["scored", "سَجَّلَ", "he scored", "Past tense, “he” form. The doubled middle letter (ـجَّـ) belongs to this verb pattern."], "الْفَرِيقُ": ["the team", "فَرِيقٌ", "team", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about."], "الْآخَرُ": ["the other", "آخَرُ", "other", "It describes الْفَرِيقُ, so it copies its الـ and its ḍammah."], "هَدَفًا": ["a goal", "هَدَفٌ", "goal", "It ends in ـًا because the action is done to it and it has no الـ."], "حَزِنَ": ["became sad", "حَزِنَ", "he was sad", "Past-tense verb in its basic “he” form, so nothing is added."], "الْمُدَرِّبَ": ["the coach", "مُدَرِّبٌ", "coach", "الـ (the) is added at the front. It ends in fatḥah because it comes right after لٰكِنَّ."], "الْمُدَرِّبُ": ["the coach", "مُدَرِّبٌ", "coach", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about."], "تَحْزَنْ": ["be sad (after لَا: don’t be sad)", "حَزِنَ", "he was sad", "Present tense تَحْزَنُ (“you are sad”). After لَا of forbidding, the ending becomes sukūn: لَا تَحْزَنْ = don’t be sad."], "اِلْعَبْ": ["play!", "لَعِبَ", "he played", "Command form of لَعِبَ, said to one male."], "فَرِيقِكَ": ["your team", "فَرِيقٌ", "team", "فَرِيق (team) + ـكَ (your). Kasrah because it follows مَعَ."], "فَمَرَّرَ": ["so he passed", "مَرَّرَ", "he passed (something)", "فَـ (so, then) is joined to the front of مَرَّرَ."], "الْكُرَةَ": ["the ball", "كُرَةٌ", "ball", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)."], "صَدِيقِهِ": ["his friend", "صَدِيقٌ", "friend", "صَدِيق (friend) + ـهِ (his). Kasrah because it follows إِلَى."], "فَسَجَّلَ": ["so he scored", "سَجَّلَ", "he scored", "فَـ (so, then) is joined to the front of سَجَّلَ."], "صَدِيقُهُ": ["his friend", "صَدِيقٌ", "friend", "صَدِيق (friend) + ـهُ (his). Ḍammah because he is the one doing the action."], "الْهَدَفَ": ["the goal", "هَدَفٌ", "goal", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)."], "الثَّانِيَ": ["the second", "ثَانٍ", "second", "It describes الْهَدَفَ, so it copies its الـ and its fatḥah."], "الْأَوَّلَ": ["the first", "أَوَّلُ", "first, beginning", "It describes الْهَدَفَ, so it copies its الـ and its fatḥah."], "آخِرِ": ["the last … of", "آخِرٌ", "end, last", "Kasrah because it follows فِي. آخِرِ دَقِيقَةٍ = the last minute."], "دَقِيقَةٍ": ["minute", "دَقِيقَةٌ", "minute", "It ends in ـٍ because it is the second word of the pair آخِرِ دَقِيقَةٍ."], "فَازَ": ["won", "فَازَ", "he won", "Past-tense verb in its basic “he” form, so nothing is added."], "وَفَرِحَ": ["and was happy", "فَرِحَ", "he was happy", "وَ (and) is joined to the front of فَرِحَ."], "الْجَمِيعُ": ["everyone", "جَمِيعٌ", "all, everyone", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about."], "لِسَامِي": ["to Sami", null, null, "لِـ (to) + سَامِي (a name)."], "هَدَفَهُ": ["his goal", "هَدَفٌ", "goal", "هَدَف (goal) + ـهُ (his). Fatḥah on the ف because it is the thing scored (the object)."]};
  Object.keys(S2).forEach(function (w) { S[w] = S2[w]; });
  // Words of the recorded conversations on the listening page.
  var S3 = {"بِكَمْ": ["for how much?", null, null, "بِـ (for) + كَمْ (how much)."], "بِخَمْسَةِ": ["for five", "خَمْسَةٌ", "five", "بِـ (for) + خَمْسَة (five). Kasrah because it follows بِـ. No tanwīn because it is the first word of a pair with the thing counted."], "رِيَالَاتٍ": ["riyals", "رِيَالٌ", "riyal", "Plural made with ـَات. After the numbers 3 to 10 the thing counted is plural and ends in kasrah (here ـٍ)."], "وَهٰذَا": ["and this", "هٰذَا", "this", "وَ (and) is joined to the front of هٰذَا."], "بِعِشْرِينَ": ["for twenty", "عِشْرُونَ", "twenty", "بِـ (for) + عِشْرِينَ. The ـُونَ ending becomes ـِينَ because it follows بِـ."], "رِيَالًا": ["riyal", "رِيَالٌ", "riyal", "After the numbers 11 to 99 the thing counted is singular and ends in ـًا."], "لِي": ["I have (for me)", null, null, "لِـ (for) + ـي (me). Arabic says “for me is a brother” to mean “I have a brother”."], "وَاحِدٌ": ["one", "وَاحِدٌ", "one", "The number one comes after the noun, like an adjective, and copies its ending."], "وَأُخْتَانِ": ["and two sisters", "أُخْتٌ", "sister", "وَ (and) + أُخْت + ـَانِ, the ending that means “two”."], "يَسْكُنُونَ": ["they live", "سَكَنَ", "he lived", "Present tense. يَـ at the front and ـُونَ at the end together mean “they”."], "مَعِي": ["with me", null, null, "مَعَ (with) + ـي (me)."], "بَيْتٍ": ["a house", "بَيْتٌ", "house", "No الـ, so it has tanwīn. It ends in kasrah (ـٍ) because it comes after a preposition."], "كَبِيرٍ": ["big", "كَبِيرٌ", "big", "An adjective. It comes after its noun and copies its ending (ـٍ)."], "قَرِيبٍ": ["near", "قَرِيبٌ", "near", "A second adjective for the same noun, so it copies the same ending (ـٍ)."], "أَسْتَيْقِظُ": ["I wake up", "اِسْتَيْقَظَ", "he woke up", "Present tense. أَ at the front means “I”."], "قَبْلَ": ["before", null, null, "The noun after it ends in kasrah."], "الْفَجْرِ": ["dawn", "فَجْرٌ", "dawn", "الـ (the) is added at the front. It ends in kasrah because it follows قَبْلَ."], "أُصَلِّي": ["I pray", "صَلَّى", "he prayed", "Present tense. أُ at the front means “I”."], "وَأَقْرَأُ": ["and I read", "قَرَأَ", "he read", "وَ (and) + أَقْرَأُ. أَ at the front of a present-tense verb means “I”."], "الْقُرْآنَ": ["the Qur’an", "قُرْآنٌ", "Qur’an", "الـ (the) is added at the front. It ends in fatḥah because the action is done to it (it is the object)."], "وَمَاذَا": ["and what?", null, null, "وَ (and) + مَاذَا (what), the question word used before a verb."], "تَفْعَلِينَ": ["you do (to a woman)", "فَعَلَ", "he did", "Present tense. تَـ at the front and ـِينَ at the end together mean “you” when speaking to one woman."], "أَشْرَبُ": ["I drink", "شَرِبَ", "he drank", "Present tense. أَ at the front means “I”."], "الشَّايَ": ["the tea", "شَايٌ", "tea", "الـ (the) is added at the front. It ends in fatḥah because the action is done to it (it is the object)."], "وَأَذْهَبُ": ["and I go", "ذَهَبَ", "he went", "وَ (and) + أَذْهَبُ. أَ at the front of a present-tense verb means “I”."], "الْعَمَلِ": ["work", "عَمَلٌ", "work", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition."], "السَّلَامُ": ["peace", "سَلَامٌ", "peace", "الـ (the) is added at the front. It ends in ḍammah because it is the thing being talked about."], "عَلَيْكُمْ": ["upon you", null, null, "عَلَى (on) + ـكُمْ (you, plural). The plural is used in the greeting even for one person."], "اسْمُكِ": ["your name (to a woman)", "اِسْمٌ", "name", "اِسْم (name) + ـكِ (your, to a woman). Ḍammah because it is the thing being asked about."], "وَعَلَيْكُمُ": ["and upon you", null, null, "وَ (and) + عَلَيْكُمْ. The ḍammah at the end only joins it smoothly to الـ in the next word."], "اِسْمِي": ["my name", "اِسْمٌ", "name", "اِسْم (name) + ـي (my)."], "فَاطِمَةُ": ["Fatimah", null, null, "A woman’s name. Names like this take no tanwīn."], "وَأَنَا": ["and I", "أَنَا", "I", "وَ (and) is joined to the front of أَنَا."], "مِنْ": ["from", null, null, "Preposition. The noun after it ends in kasrah."], "بَاكِسْتَانَ": ["Pakistan", null, null, "A foreign place name. It takes no tanwīn, and after a preposition it ends in fatḥah, not kasrah."], "تَذْهَبُ": ["you go", "ذَهَبَ", "he went", "Present tense. تَـ at the front means “you” when speaking to one man."], "أَحْمَدُ": ["Ahmad", null, null, "A man’s name. After يَا a single name ends in one ḍammah."], "أَذْهَبُ": ["I go", "ذَهَبَ", "he went", "Present tense. أَ at the front means “I”."], "الْمَسْجِدِ": ["the mosque", "مَسْجِدٌ", "mosque", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition."], "أَرْجِعُ": ["I return", "رَجَعَ", "he returned", "Present tense. أَ at the front means “I”."], "الْبَيْتِ": ["the house, home", "بَيْتٌ", "house", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition."], "فَعَلْتِ": ["you did (to a woman)", "فَعَلَ", "he did", "Past tense. The ending ـْتِ means “you” when speaking to one woman."], "أَمْسِ": ["yesterday", null, null, "A time word. It always ends in kasrah."], "مَرْيَمُ": ["Maryam", null, null, "A woman’s name. After يَا a single name ends in one ḍammah."], "قَرَأْتُ": ["I read", "قَرَأَ", "he read", "Past tense. The ending ـْتُ means “I”."], "كِتَابًا": ["a book", "كِتَابٌ", "book", "No الـ, so it has tanwīn. It ends in ـًا because the action is done to it (it is the object)."], "جَدِيدًا": ["new", "جَدِيدٌ", "new", "An adjective. It comes after its noun and copies its ending (ـًا)."], "زُرْتُ": ["I visited", "زَارَ", "he visited", "Past tense of زَارَ. The ending ـْتُ means “I”; the middle alif drops out before it."], "جَدَّتِي": ["my grandmother", "جَدَّةٌ", "grandmother", "جَدَّة + ـي (my). The ة is written ت when an ending is added."], "الْمَسَاءِ": ["the evening", "مَسَاءٌ", "evening", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition."], "وَهَلْ": ["and did…? / and is…?", "هَلْ", "question word", "وَ (and) + هَلْ, the word that turns a sentence into a yes-or-no question."], "كَتَبْتِ": ["you wrote (to a woman)", "كَتَبَ", "he wrote", "Past tense. The ending ـْتِ means “you” when speaking to one woman."], "الدَّرْسَ": ["the lesson", "دَرْسٌ", "lesson", "الـ (the) is added at the front. It ends in fatḥah because the action is done to it (it is the object)."], "أَكْتُبِ": ["I write", "كَتَبَ", "he wrote", "Present tense أَكْتُبُ (“I write”). After لَمْ the ending becomes sukūn (أَكْتُبْ); the kasrah here only joins it to الـ in the next word."], "سَأَكْتُبُهُ": ["I will write it", "كَتَبَ", "he wrote", "سَـ (will) + أَكْتُبُ (I write) + ـهُ (it)."], "الْيَوْمَ": ["today", "يَوْمٌ", "day", "الـ (the) is added at the front. With fatḥah, الْيَوْمَ is used as a time word meaning “today”."]};
  Object.keys(S3).forEach(function (w) { if (!S[w] && !G[w]) S[w] = S3[w]; });
  // Extra words for the longer version of story 1.
  var S4 = {"الْيَوْمُ": ["the day", "يَوْمٌ", "day", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the thing being talked about."], "حَارًّا": ["hot", "حَارٌّ", "hot", "It ends in ـًا because it tells what the subject of كَانَ was."], "وَكَانَتِ": ["and (it) was", "كَانَ", "he was", "وَ (and) + كَانَتْ, the “she” form of كَانَ, used because the next noun is feminine. The kasrah at the end only joins it to الـ in the next word."], "كَانَتِ": ["(it) was", "كَانَ", "he was", "كَانَتْ is the “she” form of كَانَ, used because the next noun is feminine. The kasrah at the end only joins it to الـ in the next word."], "الْغَابَةُ": ["the forest", "غَابَةٌ", "forest", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the subject of كَانَتْ."], "هَادِئَةً": ["quiet", "هَادِئٌ", "quiet", "Feminine (ـَة) to match الْغَابَة. It ends in ـً because it tells what the subject of كَانَتْ was."], "خَافَ": ["was afraid", "خَافَ", "he was afraid", "Past-tense verb in its basic “he” form, so nothing is added."], "وَبَكَى": ["and cried", "بَكَى", "he cried", "وَ (and) is joined to the front of بَكَى, a past-tense verb."], "أَنْتَ": ["you (to a man)", null, null, "The pronoun “you” for one male."], "جِدًّا": ["very", null, null, "Comes after the word it strengthens: صَغِيرٌ جِدًّا = very small."], "فَكَيْفَ": ["so how?", null, null, "فَـ (so) + كَيْفَ (how)."], "تُسَاعِدُنِي": ["you help me", "سَاعَدَ", "he helped", "تُسَاعِدُ (you help) + ـنِي (me). تُـ at the front means “you”."], "شَكَرَ": ["thanked", "شَكَرَ", "he thanked", "Past-tense verb in its basic “he” form, so nothing is added."], "الْأَسَدَ": ["the lion", "أَسَدٌ", "lion", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)."], "وَرَجَعَ": ["and returned", "رَجَعَ", "he returned", "وَ (and) is joined to the front of رَجَعَ, a past-tense verb."], "بَيْتِهِ": ["his home", "بَيْتٌ", "house", "بَيْت (house) + ـهِ (his). Kasrah because it comes after a preposition."], "الشَّبَكَةُ": ["the net", "شَبَكَةٌ", "net", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the subject of كَانَتْ."], "قَوِيَّةً": ["strong", "قَوِيٌّ", "strong", "Feminine (ـَة) to match الشَّبَكَة. It ends in ـً because it tells what the subject of كَانَتْ was."], "وَلَمْ": ["and did not", null, null, "وَ (and) + لَمْ. لَمْ comes before a present-tense verb, gives it a past negative meaning and shortens its ending."], "يَسْتَطِعِ": ["could", "اِسْتَطَاعَ", "he was able", "Present tense يَسْتَطِيعُ (“he can”). After لَمْ it is shortened to يَسْتَطِعْ; the kasrah here only joins it to الـ in the next word."], "أَنْ": ["to", null, null, "Links two verbs, like “to” in “able to go”. The verb after it ends in fatḥah."], "يَخْرُجَ": ["get out", "خَرَجَ", "he went out", "Present tense يَخْرُجُ. It ends in fatḥah because it follows أَنْ."], "صَاحَ": ["shouted", "صَاحَ", "he shouted", "Past-tense verb in its basic “he” form, so nothing is added."], "بِصَوْتٍ": ["in a voice", "صَوْتٌ", "voice, sound", "بِـ (with) + صَوْت. Kasrah (ـٍ) because it follows بِـ."], "عَالٍ": ["loud, high", "عَالٍ", "high, loud", "An adjective for صَوْتٍ. Its basic form already ends in ـٍ because the last root letter (ي) drops out."], "سَمِعَتِ": ["heard", "سَمِعَ", "he heard", "سَمِعَتْ is the “she” form, used because the doer الْحَيَوَانَات is a plural of animals. The kasrah at the end only joins it to الـ in the next word."], "الْحَيَوَانَاتُ": ["the animals", "حَيَوَانٌ", "animal", "الـ (the) is added at the front. Plural made with ـَات. It ends in ḍammah because it is the one doing the action."], "وَلٰكِنَّهَا": ["but they", null, null, "وَ (and) + لٰكِنَّ (but) + ـهَا (she / they, for a plural of animals)."], "خَافَتْ": ["were afraid", "خَافَ", "he was afraid", "The ending ـَتْ is the “she” form, used here for a plural of animals."], "تَأْتِ": ["come", "أَتَى", "he came", "Present tense تَأْتِي. After لَمْ the long ي at the end drops out."], "خَرَجَ": ["got out", "خَرَجَ", "he went out", "Past-tense verb in its basic “he” form, so nothing is added."], "الشَّبَكَةِ": ["the net", "شَبَكَةٌ", "net", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition."], "يَرْجِعَ": ["returns", "رَجَعَ", "he returned", "Present tense يَرْجِعُ. It ends in fatḥah because it follows أَنْ."], "الصَّيَّادُ": ["the hunter", "صَيَّادٌ", "hunter", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action."], "الصَّدِيقُ": ["the friend", "صَدِيقٌ", "friend", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the thing being talked about."], "الصَّغِيرُ": ["the small", "صَغِيرٌ", "small", "An adjective. It comes after its noun and copies it: the same الـ and the same ending (ـُ)."], "يَنْفَعُ": ["is useful, helps", "نَفَعَ", "he was useful", "Present tense. يَـ at the front means “he”."], "أَيْضًا": ["also, too", null, null, "A fixed word; it always ends in ـًا."], "مُنْذُ": ["since, from", null, null, "The noun after it ends in kasrah."], "الْيَوْمِ": ["the day", "يَوْمٌ", "day", "الـ (the) is added at the front. It ends in kasrah because it comes after مُنْذُ."], "صَارَ": ["became", "صَارَ", "he became", "Past-tense verb. Like كَانَ, the word that says what the subject became ends in the “a” form."], "وَالْفَأْرُ": ["and the mouse", "فَأْرٌ", "mouse", "وَ (and) + الـ (the) + فَأْر. Ḍammah because it is joined to الْأَسَدُ, the subject."], "صَدِيقَيْنِ": ["two friends", "صَدِيقٌ", "friend", "صَدِيق + ـَيْنِ, the ending that means “two” after صَارَ."], "قَبْلَ": ["before", null, null, "The noun after it ends in kasrah. With أَنْ and a verb it means “before (someone) does”."], "مِنَ": ["from", null, null, "The preposition مِنْ. Its end becomes ـَ only to join smoothly to الـ in the next word."], "ذٰلِكَ": ["that", null, null, "Points to something far away or already mentioned."]};
  Object.keys(S4).forEach(function (w) { if (!S[w] && !G[w]) S[w] = S4[w]; });
  // Extra words for the longer versions of stories 2 to 5.
  var S5 = {"طَارَ": ["flew", "طَارَ", "he flew", "Past-tense verb in its basic “he” form, so nothing is added."], "فَوْقَ": ["above, over", null, null, "The noun after it ends in kasrah."], "الْأَشْجَارِ": ["the trees", "شَجَرَةٌ", "tree", "الـ (the) is added at the front. A broken plural of شَجَرَة. It ends in kasrah because it follows فَوْقَ."], "وَالْبُيُوتِ": ["and the houses", "بَيْتٌ", "house", "وَ (and) + الـ (the) + بُيُوت, the broken plural of بَيْت. Kasrah because it is joined to الْأَشْجَارِ."], "يَجِدْ": ["find", "وَجَدَ", "he found", "Present tense يَجِدُ. After لَمْ the ending becomes sukūn, and the meaning is past: “did not find”."], "وَتَعِبَ": ["and got tired", "تَعِبَ", "he got tired", "وَ (and) is joined to the front of تَعِبَ, a past-tense verb."], "فَرِحَ": ["was glad", "فَرِحَ", "he was glad", "Past-tense verb in its basic “he” form, so nothing is added."], "وَنَزَلَ": ["and came down", "نَزَلَ", "he came down", "وَ (and) is joined to the front of نَزَلَ, a past-tense verb."], "حَاوَلَ": ["tried", "حَاوَلَ", "he tried", "Past-tense verb in its basic “he” form, so nothing is added."], "مَرَّةٍ": ["time, once", "مَرَّةٌ", "one time", "It ends in kasrah (ـٍ) because it follows بَعْدَ. مَرَّةً بَعْدَ مَرَّةٍ = time after time."], "يَصِلْ": ["reach", "وَصَلَ", "he arrived, reached", "Present tense يَصِلُ. After لَمْ the ending becomes sukūn, and the meaning is past: “did not reach”."], "يَغْضَبِ": ["get angry", "غَضِبَ", "he got angry", "Present tense يَغْضَبُ. After لَمْ the ending becomes sukūn (يَغْضَبْ); the kasrah here only joins it to الـ in the next word."], "يَتْرُكِ": ["leave", "تَرَكَ", "he left", "Present tense يَتْرُكُ. After لَمْ the ending becomes sukūn (يَتْرُكْ); the kasrah here only joins it to الـ in the next word."], "الْجَرَّةَ": ["the jar", "جَرَّةٌ", "jar", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)."], "يَقْتَرِبُ": ["comes closer", "اِقْتَرَبَ", "he came closer", "Present tense. With كَانَ before it, it means “was coming closer”."], "مِنْهُ": ["to him, from him", null, null, "مِنْ (from) + ـهُ (him). يَقْتَرِبُ مِنْ = comes close to."], "يُفَكِّرُ": ["thinks", "فَكَّرَ", "he thought", "Present tense. يُـ at the front means “he”."], "يَجِدُ": ["finds", "وَجَدَ", "he found", "Present tense. يَـ at the front means “he”. The و of وَجَدَ drops out in the present."], "الْحَلَّ": ["the solution", "حَلٌّ", "solution", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)."], "يَجْلِسُ": ["sits", "جَلَسَ", "he sat", "Present tense. With كَانَ before it, it means “used to sit”."], "تَحْتَ": ["under", null, null, "The noun after it ends in kasrah."], "شَجَرَةٍ": ["a tree", "شَجَرَةٌ", "tree", "No الـ, so it has tanwīn. Kasrah (ـٍ) because it follows تَحْتَ."], "يَفْعَلُهُ": ["he does (it)", "فَعَلَ", "he did", "يَفْعَلُ (he does) + ـهُ (it). مَا يَفْعَلُهُ = “something to do”."], "تَرَكَ": ["left", "تَرَكَ", "he left", "Past-tense verb in its basic “he” form, so nothing is added."], "أَعْمَالَهُمْ": ["their work", "عَمَلٌ", "work", "أَعْمَال (plural of عَمَل) + ـهُمْ (their). Fatḥah because the action is done to it (it is the object)."], "لِيُسَاعِدُوهُ": ["to help him", "سَاعَدَ", "he helped", "لِـ (in order to) + يُسَاعِدُوا (they help) + ـهُ (him)."], "غَضِبَ": ["got angry", "غَضِبَ", "he got angry", "Past-tense verb in its basic “he” form, so nothing is added."], "وَرَجَعُوا": ["and they went back", "رَجَعَ", "he returned", "وَ (and) + رَجَعُوا. The ending ـُوا means “they”."], "وَضَحِكَ": ["and laughed", "ضَحِكَ", "he laughed", "وَ (and) is joined to the front of ضَحِكَ, a past-tense verb."], "كَبِيرٌ": ["old, big", "كَبِيرٌ", "big, old", "An adjective. It comes after its noun and copies its ending (ـٌ). For a person it means “old”."], "وَلَدِي": ["my boy", "وَلَدٌ", "boy", "وَلَد (boy) + ـي (my)."], "الْكَذِبُ": ["lying", "كَذِبٌ", "lying, a lie", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about."], "يُضَيِّعُ": ["loses, destroys", "ضَيَّعَ", "he lost, wasted", "Present tense. يُـ at the front means “he / it”."], "الثِّقَةَ": ["trust", "ثِقَةٌ", "trust", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)."], "هُوَ": ["he", null, null, "The pronoun “he”."], "يَمْزَحُ": ["is joking", "مَزَحَ", "he joked", "Present tense. يَـ at the front means “he”."], "كَعَادَتِهِ": ["as usual (as his habit)", "عَادَةٌ", "habit", "كَـ (like) + عَادَة (habit) + ـهِ (his)."], "أَكَلَ": ["ate", "أَكَلَ", "he ate", "Past-tense verb in its basic “he” form, so nothing is added."], "بَعْضَ": ["some of", "بَعْضٌ", "some", "Fatḥah because it is the object. No tanwīn because it is the first word of a pair with the next noun."], "الْغَنَمِ": ["the sheep", "غَنَمٌ", "sheep", "الـ (the) is added at the front. Kasrah because it is the second word of a possessive pair (some of the sheep)."], "وَهَرَبَتِ": ["and ran away", "هَرَبَ", "he ran away", "وَ (and) + هَرَبَتْ, the “she” form, used for the rest of the sheep. The kasrah at the end only joins it to الـ in the next word."], "الْبَاقِيَةُ": ["the rest", "بَاقٍ", "remaining", "الـ (the) is added at the front. Feminine, because it stands for the sheep. Ḍammah because it is the one doing the action."], "رَجَعَ": ["returned", "رَجَعَ", "he returned", "Past-tense verb in its basic “he” form, so nothing is added."], "حَزِينًا": ["sad", "حَزِينٌ", "sad", "It ends in ـًا because it describes the state someone was in when the action happened."], "يَبْكِي": ["crying", "بَكَى", "he cried", "Present tense. Here it describes how he came back: “crying”."], "الطَّرِيقُ": ["the road", "طَرِيقٌ", "road", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the subject of كَانَ."], "طَوِيلًا": ["long", "طَوِيلٌ", "long", "It ends in ـًا because it tells what the subject of كَانَ was."], "الشَّمْسُ": ["the sun", "شَمْسٌ", "sun", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the subject of كَانَتْ. شَمْس is feminine."], "حَارَّةً": ["hot", "حَارٌّ", "hot", "Feminine (ـَة) to match الشَّمْس. It ends in ـً because it tells what the subject of كَانَتْ was."], "مَرَّا": ["the two of them passed", "مَرَّ", "he passed", "Past tense. The ending ـَا means “the two of them”. مَرَّ بِـ = passed by."], "بِنَاسٍ": ["by (some) people", "نَاسٌ", "people", "بِـ (by) + نَاس. Kasrah (ـٍ) because it follows بِـ."], "يَجْلِسُونَ": ["sitting (they sit)", "جَلَسَ", "he sat", "Present tense. يَـ at the front and ـُونَ at the end together mean “they”."], "أَمَامَ": ["in front of", null, null, "The noun after it ends in kasrah."], "خَجِلَ": ["was embarrassed", "خَجِلَ", "he was embarrassed", "Past-tense verb in its basic “he” form, so nothing is added."], "كَلَامِهِمْ": ["their words", "كَلَامٌ", "speech, words", "كَلَام + ـهِمْ (their). Kasrah because it comes after a preposition."], "قَلِيلٍ": ["a little (while)", "قَلِيلٌ", "little", "Kasrah (ـٍ) because it follows بَعْدَ. بَعْدَ قَلِيلٍ = after a little while."], "آخَرِينَ": ["other", "آخَرُ", "other", "Plural of آخَر, made with ـِينَ. It is an adjective and copies the kasrah of the noun before it."], "وَقَفَ": ["stopped, stood", "وَقَفَ", "he stood, stopped", "Past-tense verb in its basic “he” form, so nothing is added."], "وَنَظَرَ": ["and looked", "نَظَرَ", "he looked", "وَ (and) is joined to the front of نَظَرَ, a past-tense verb."], "اِفْعَلْ": ["do!", "فَعَلَ", "he did", "A command to one man. Commands end in sukūn."], "تَرَاهُ": ["you see it", "رَأَى", "he saw", "تَرَى (you see) + ـهُ (it). The present tense of رَأَى loses its hamzah."], "صَوَابًا": ["right, correct", "صَوَابٌ", "right, correct", "It ends in ـًا because it tells how you see the thing: “as right”."], "تَسْمَعْ": ["listen", "سَمِعَ", "he heard", "Present tense تَسْمَعُ. After لَا (“do not”) the ending becomes sukūn."], "كَلَامٍ": ["speech, word", "كَلَامٌ", "speech, words", "Kasrah (ـٍ) because it is the second word of a pair after كُلَّ (every)."], "لَاعِبٌ": ["a player", "لَاعِبٌ", "player", "It has no الـ, so it ends in tanwīn (ـٌ) and means “a player”."], "سَرِيعٌ": ["fast", "سَرِيعٌ", "fast", "An adjective. It comes after its noun and copies its ending (ـٌ)."], "وَلٰكِنَّهُ": ["but he", null, null, "وَ (and) + لٰكِنَّ (but) + ـهُ (he)."], "يُمَرِّرُ": ["passes", "مَرَّرَ", "he passed (something)", "Present tense. يُـ at the front means “he”."], "أَبُوهُ": ["his father", "أَبٌ", "father", "أَب + ـهُ (his). أَب takes a long و before an ending when it is the doer."], "وَأُمُّهُ": ["and his mother", "أُمٌّ", "mother", "وَ (and) + أُمّ (mother) + ـهُ (his)."], "الْمَلْعَبِ": ["the ground, the stadium", "مَلْعَبٌ", "playing ground", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition."], "لِيُشَاهِدَا": ["to watch (the two of them)", "شَاهَدَ", "he watched", "لِـ (in order to) + يُشَاهِدَا. The ending ـَا means “the two of them”."], "الْمُبَارَاةَ": ["the match", "مُبَارَاةٌ", "match", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)."], "أَخَذَ": ["took", "أَخَذَ", "he took", "Past-tense verb in its basic “he” form, so nothing is added."], "وَجَرَى": ["and ran", "جَرَى", "he ran", "وَ (and) is joined to the front of جَرَى, a past-tense verb."], "وَحْدَهُ": ["alone, on his own", null, null, "وَحْدَ (alone) + ـهُ (him). It always ends in fatḥah."], "أَضَاعَهَا": ["lost it", "أَضَاعَ", "he lost", "أَضَاعَ (he lost) + ـهَا (it, for the feminine word الْكُرَة)."], "فَهِمَ": ["understood", "فَهِمَ", "he understood", "Past-tense verb in its basic “he” form, so nothing is added."], "كَلَامَ": ["the words of", "كَلَامٌ", "speech, words", "Fatḥah because it is the object. No tanwīn because it is the first word of a pair with the next noun."], "الْمُدَرِّبِ": ["the coach", "مُدَرِّبٌ", "coach", "الـ (the) is added at the front. Kasrah because it is the second word of a possessive pair (the coach’s words)."], "تَعَادَلَ": ["drew level", "تَعَادَلَ", "he drew level", "Past-tense verb. The verb stays singular even though the doer after it is two teams."], "الْفَرِيقَانِ": ["the two teams", "فَرِيقٌ", "team", "الـ (the) is added at the front. The ending ـَانِ means “two”."], "تَعَلَّمْتُ": ["I learned", "تَعَلَّمَ", "he learned", "Past tense. The ending ـْتُ means “I”."], "الْفَرِيقَ": ["the team", "فَرِيقٌ", "team", "الـ (the) is added at the front. It ends in fatḥah because it comes right after أَنَّ."], "أَقْوَى": ["stronger", "قَوِيٌّ", "strong", "The “more” form of قَوِيّ. With مِنْ after it, it means “stronger than”."], "لَاعِبٍ": ["a player", "لَاعِبٌ", "player", "No الـ, so it has tanwīn. Kasrah (ـٍ) because it comes after a preposition."], "وَاحِدٍ": ["one", "وَاحِدٌ", "one", "The number one comes after the noun, like an adjective, and copies its ending (ـٍ)."]};
  Object.keys(S5).forEach(function (w) { if (!S[w] && !G[w]) S[w] = S5[w]; });
  var S6 = {"أَرْنَبٌ": ["a rabbit", "أَرْنَبٌ", "rabbit", "It has no الـ, so it ends in tanwīn (ـٌ) and means “a rabbit”. Ḍammah because it is the subject of كَانَ (the one that “was”)."], "الْأَرْنَبُ": ["the rabbit", "أَرْنَبٌ", "rabbit", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action."], "يَضْحَكُ": ["laughs", "ضَحِكَ", "he laughed", "Present tense. With كَانَ before it, it means “used to laugh”. يَضْحَكُ مِنْ = laughs at."], "دَائِمًا": ["always", "دَائِمٌ", "lasting, constant", "دَائِم + ـًا. The ـًا ending turns it into “always”."], "السُّلَحْفَاةِ": ["the tortoise", "سُلَحْفَاةٌ", "tortoise", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition. سُلَحْفَاة is a feminine word."], "الْبَطِيئَةِ": ["the slow", "بَطِيءٌ", "slow", "An adjective. It copies its noun السُّلَحْفَاةِ: feminine (ـَة), with الـ, and ending in kasrah."], "هَا": ["ha! (the sound of laughing)", null, null, "Not a real word, only the sound of laughing. Its ending never changes."], "أَنْتِ": ["you (to one female)", null, null, "The pronoun “you” for one female. For one male it is أَنْتَ. The tortoise is a feminine word, so أَنْتِ is used."], "بَطِيئَةٌ": ["slow", "بَطِيءٌ", "slow", "Feminine (ـَة) to match أَنْتِ. It has no الـ and ends in tanwīn (ـٌ) because it is what is being said about “you”."], "سُلَحْفَاةُ": ["tortoise!", "سُلَحْفَاةٌ", "tortoise", "After يَا, when you call one particular person, the word has one ḍammah (ـُ) and no tanwīn."], "غَضِبَتِ": ["got angry", "غَضِبَ", "he got angry", "Past tense. The ending ـَتْ means “she”. The kasrah at the end only joins it to الـ in the next word."], "السُّلَحْفَاةُ": ["the tortoise", "سُلَحْفَاةٌ", "tortoise", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action, or the thing being talked about."], "وَقَالَتْ": ["and she said", "قَالَ", "he said", "وَ (and) + قَالَتْ. The ending ـَتْ means “she”."], "هَيَّا": ["come on!", null, null, "A word used to urge someone to do something. Its ending never changes."], "نَتَسَابَقْ": ["let us race", "تَسَابَقَ", "he raced (with someone)", "Present tense نَتَسَابَقُ. نَـ at the front means “we”. After the urging word هَيَّا the ending becomes sukūn: “let us race”."], "غَدًا": ["tomorrow", "غَدٌ", "tomorrow, the next day", "غَد + ـًا. The ـًا ending shows when something happens."], "الصَّبَاحِ": ["the morning", "صَبَاحٌ", "morning", "الـ (the) is added at the front. It ends in kasrah (ـِ) because it comes after a preposition."], "جَاءَتْ": ["came", "جَاءَ", "he came", "Past tense. The ending ـَتْ means “she”. The “she” form is used here because the doers are animals (a plural that is not people)."], "كُلُّ": ["all (of)", "كُلٌّ", "all, every", "Ḍammah because it is the one doing the action. No tanwīn because it is the first word of a pair with the next noun."], "الْحَيَوَانَاتِ": ["the animals", "حَيَوَانٌ", "animal", "الـ (the) is added at the front. Plural made with ـَات. Kasrah because it is the second word of a pair after كُلُّ (all of the animals)."], "لِتَرَى": ["to see", "رَأَى", "he saw", "لِـ (in order to) + تَرَى (she sees). The present tense of رَأَى loses its hamzah. The “she” form is used because the doers are animals."], "السِّبَاقَ": ["the race", "سِبَاقٌ", "race", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because the action is done to it (it is the object)."], "الْقِرْدُ": ["the monkey", "قِرْدٌ", "monkey", "الـ (the) is added at the front. It ends in ḍammah (ـُ) because it is the one doing the action."], "اِثْنَانِ": ["two", "اِثْنَانِ", "two", "The number two. The ending ـَانِ is the ending for “two” of anything."], "ثَلَاثَةٌ": ["three", "ثَلَاثَةٌ", "three", "The number three, said on its own when counting, so it ends in tanwīn (ـٌ)."], "اِنْطَلِقَا": ["go! set off! (you two)", "اِنْطَلَقَ", "he set off", "A command. The ending ـَا means it is said to two (the rabbit and the tortoise). To one male it is اِنْطَلِقْ."], "جَرَى": ["ran", "جَرَى", "he ran", "Past-tense verb in its basic “he” form, so nothing is added."], "بِسُرْعَةٍ": ["fast, quickly (with speed)", "سُرْعَةٌ", "speed", "بِـ (with) + سُرْعَة. Kasrah (ـٍ) because it follows بِـ."], "وَمَشَتِ": ["and walked", "مَشَى", "he walked", "وَ (and) + مَشَتْ, the “she” form of مَشَى (the ى drops out). The kasrah at the end only joins it to الـ in the next word."], "بِبُطْءٍ": ["slowly (with slowness)", "بُطْءٌ", "slowness", "بِـ (with) + بُطْء. Kasrah (ـٍ) because it follows بِـ."], "نَظَرَ": ["looked", "نَظَرَ", "he looked", "Past-tense verb in its basic “he” form, so nothing is added."], "بَعِيدَةٌ": ["far away", "بَعِيدٌ", "far", "Feminine (ـَة) to match السُّلَحْفَاة. It has no الـ and ends in tanwīn (ـٌ) because it is what is being said about the tortoise."], "سَأَنَامُ": ["I will sleep", "نَامَ", "he slept", "سَـ (will) + أَنَامُ (I sleep). أَ at the front means “I”."], "نَامَ": ["slept", "نَامَ", "he slept", "Past-tense verb in its basic “he” form, so nothing is added."], "كَبِيرَةٍ": ["big", "كَبِيرٌ", "big", "An adjective. Feminine (ـَة) to match شَجَرَة, and it copies its ending (ـٍ)."], "وَلٰكِنَّ": ["but", null, null, "وَ (and) + لٰكِنَّ (but). The noun right after لٰكِنَّ ends in fatḥah. The small alif on the ل shows a long ā."], "السُّلَحْفَاةَ": ["the tortoise", "سُلَحْفَاةٌ", "tortoise", "الـ (the) is added at the front. It ends in fatḥah (ـَ) because it comes right after لٰكِنَّ."], "تَتَوَقَّفْ": ["stop", "تَوَقَّفَ", "he stopped", "Present tense تَتَوَقَّفُ. The first تَـ means “she”. After لَمْ the ending becomes sukūn, and the meaning is past: “did not stop”."], "وَمَشَتْ": ["and walked", "مَشَى", "he walked", "وَ (and) + مَشَتْ, the “she” form of مَشَى. The ى drops out before ـَتْ."], "خُطْوَةً": ["a step", "خُطْوَةٌ", "step", "It ends in ـً because it tells how she walked. خُطْوَةً بَعْدَ خُطْوَةٍ = step after step."], "خُطْوَةٍ": ["a step", "خُطْوَةٌ", "step", "It ends in kasrah (ـٍ) because it follows بَعْدَ."], "خَائِفًا": ["afraid", "خَائِفٌ", "afraid", "It ends in ـًا because it describes the state someone was in when the action happened."], "وَصَاحَ": ["and shouted", "صَاحَ", "he shouted", "وَ (and) is joined to the front of صَاحَ, a past-tense verb."], "إِلٰهِي": ["my God", "إِلٰهٌ", "god; the One who is worshipped", "إِلٰه + ـي (my). يَا إِلٰهِي is a call to Allah. The small alif on the ل shows a long ā."], "بِكُلِّ": ["with all (of)", "كُلٌّ", "all, every", "بِـ (with) + كُلّ (all). Kasrah because it follows بِـ. No tanwīn because it is the first word of a pair with the next noun."], "قُوَّتِهِ": ["his strength", "قُوَّةٌ", "strength", "قُوَّة + ـهِ (his). Kasrah because it is the second word of a pair after كُلِّ. After a kasrah, ـهُ is said ـهِ."], "وَصَلَتْ": ["arrived", "وَصَلَ", "he arrived, reached", "Past tense. The ending ـَتْ means “she”. The و here is part of the word, not “and”."], "فَرِحَتِ": ["were glad", "فَرِحَ", "he was glad", "Past tense with ـَتْ (“she”), used because the doers are animals. The kasrah at the end only joins it to الـ in the next word."], "وَصَاحَتْ": ["and shouted", "صَاحَ", "he shouted", "وَ (and) + صَاحَتْ. The ending ـَتْ (“she”) is used because the doers are animals."], "فَازَتِ": ["won", "فَازَ", "he won", "Past tense. The ending ـَتْ means “she”. The kasrah at the end only joins it to الـ in the next word."], "آسِفٌ": ["sorry", "آسِفٌ", "sorry", "It has no الـ and ends in tanwīn (ـٌ) because it is what is being said about “I”. A girl says آسِفَةٌ."], "صَدِيقَتِي": ["my friend (female)", "صَدِيقَةٌ", "friend (female)", "صَدِيقَة (a female friend) + ـي (my). The ة opens into ت when an ending is added."], "لَنْ": ["will not", null, null, "Comes before a present-tense verb, gives it a future negative meaning and changes its ending to fatḥah."], "أَضْحَكَ": ["laugh", "ضَحِكَ", "he laughed", "Present tense أَضْحَكُ. أَ at the front means “I”. After لَنْ the ending becomes fatḥah: “I will not laugh”."], "أَحَدٍ": ["anyone", "أَحَدٌ", "one, anyone", "No الـ, so it has tanwīn. Kasrah (ـٍ) because it comes after a preposition."], "اِبْتَسَمَتِ": ["smiled", "اِبْتَسَمَ", "he smiled", "Past tense. The ending ـَتْ means “she”. The kasrah at the end only joins it to الـ in the next word."], "يَمْشِ": ["walks", "مَشَى", "he walked", "Present tense يَمْشِي. After مَنْ (“whoever”) the verb is shortened, so the long ي drops out and only the kasrah is left."], "بِصَبْرٍ": ["with patience", "صَبْرٌ", "patience", "بِـ (with) + صَبْر. Kasrah (ـٍ) because it follows بِـ."], "جَاءَتِ": ["came", "جَاءَ", "he came", "Past tense with ـَتْ (“she”), used because the doers are animals. The kasrah at the end only joins it to الـ in the next word."], "وَصَلَ": ["arrived", "وَصَلَ", "he arrived, reached", "Past-tense verb in its basic “he” form, so nothing is added."]};
  Object.keys(S6).forEach(function (w) { if (!S[w] && !G[w]) S[w] = S6[w]; });
  // Words for story 7 (Umrah conversations).
  var S7 = {"يُوسُفُ": ["Yusuf",null,null,"A man’s name. Names like this take no tanwīn. Ḍammah because he is the one being talked about or doing the action."],"مَكَّةَ": ["Makkah",null,null,"The name of the city. It follows فِي, but names of cities take fatḥah instead of kasrah."],"أَبِيهِ": ["his father", "أَبٌ", "father", "أَب + ـهِ (his). After مَعَ the word أَبُو becomes أَبِي."],"وَيُرِيدَانِ": ["and they (two) want", "أَرَادَ", "he wanted", "وَ (and) + يُرِيدَانِ. The ending ـَانِ shows that two people are doing it."],"أَدَاءَ": ["performing", "أَدَاءٌ", "performing, carrying out", "The thing they want, so it ends in fatḥah. No tanwīn because it is the first word of a pair: أَدَاءَ الْعُمْرَةِ = performing Umrah."],"الْعُمْرَةِ": ["Umrah", "عُمْرَةٌ", "Umrah, the lesser pilgrimage", "الـ (the) is added at the front. Kasrah because it is the second word of a pair."],"الْفُنْدُقِ": ["the hotel", "فُنْدُقٌ", "hotel", "الـ (the) is added at the front. Kasrah because it follows a preposition."],"الْمُوَظَّفَ": ["the clerk", "مُوَظَّفٌ", "employee, clerk", "الـ (the) is added at the front. Fatḥah because he is the one who was asked."],"أَشْتَرِي": ["I buy", "اِشْتَرَى", "he bought", "Present tense. The أَ at the front means “I”. مِنْ أَيْنَ أَشْتَرِي = where can I buy … from?"],"الْإِحْرَامَ": ["the ihram", "إِحْرَامٌ", "ihram (the two cloths a pilgrim wears)", "الـ (the) is added at the front. Fatḥah because it is the thing being bought."],"الْمُوَظَّفُ": ["the clerk", "مُوَظَّفٌ", "employee, clerk", "الـ (the) is added at the front. Ḍammah because he is the one speaking."],"الدُّكَّانُ": ["the shop", "دُكَّانٌ", "shop", "الـ (the) is added at the front. Ḍammah because it is the thing being talked about."],"قَرِيبٌ": ["near", "قَرِيبٌ", "near", "It tells us about the shop, so it ends in tanwīn ḍammah (ـٌ)."],"اِمْشِ": ["walk", "مَشَى", "he walked", "A command to one man. The last letter of يَمْشِي is dropped in the command."],"الْأَمَامِ": ["the front", "أَمَامٌ", "front", "إِلَى الْأَمَامِ = straight ahead. Kasrah because it follows إِلَى."],"اتَّجِهْ": ["turn, head (towards)", "اِتَّجَهَ", "he headed (towards)", "A command to one man. It ends in sukūn."],"الْيَمِينِ": ["the right", "يَمِينٌ", "right (side)", "إِلَى الْيَمِينِ = to the right. Kasrah because it follows a preposition."],"الدُّكَّانِ": ["the shop", "دُكَّانٌ", "shop", "الـ (the) is added at the front. Kasrah because it follows a preposition."],"الْإِحْرَامُ": ["the ihram", "إِحْرَامٌ", "ihram (the two cloths a pilgrim wears)", "الـ (the) is added at the front. Ḍammah because it is the thing being asked about."],"الْبَائِعُ": ["the seller", "بَائِعٌ", "seller, shopkeeper", "الـ (the) is added at the front. Ḍammah because he is the one speaking."],"بِخَمْسِينَ": ["for fifty", "خَمْسُونَ", "fifty", "بِـ (for, at the price of) + خَمْسِينَ. After بِـ the ending ـُونَ becomes ـِينَ."],"غَالٍ": ["expensive", "غَالٍ", "expensive", "From غَالِي: without الـ the final ي drops and it takes tanwīn kasrah (ـٍ)."],"هَلْ": ["(starts a yes/no question)",null,null,"Put at the start of a sentence to make it a yes-or-no question."],"عِنْدَكَ": ["you have (lit. with you)",null,null,"عِنْدَ (with, at) + ـكَ (you, to a man). هَلْ عِنْدَكَ = do you have?"],"أَرْخَصُ": ["cheaper", "رَخِيصٌ", "cheap", "The أَفْعَل pattern means “more …”. It takes no tanwīn."],"نَعَمْ": ["yes",null,null,"The usual word for “yes”."],"بِثَلَاثِينَ": ["for thirty", "ثَلَاثُونَ", "thirty", "بِـ (for) + ثَلَاثِينَ. After بِـ the ending ـُونَ becomes ـِينَ."],"اِشْتَرَى": ["bought", "اِشْتَرَى", "he bought", "Past-tense verb in its “he” form."],"اشْتَرَى": ["bought", "اِشْتَرَى", "he bought", "Past-tense verb in its “he” form. Its first alif is not pronounced after another word."],"إِحْرَامَيْنِ": ["two ihrams", "إِحْرَامٌ", "ihram", "The ending ـَيْنِ means two of them, as the thing bought."],"وَدَفَعَ": ["and paid", "دَفَعَ", "he paid", "وَ (and) + دَفَعَ, a past-tense verb in its “he” form."],"سِتِّينَ": ["sixty", "سِتُّونَ", "sixty", "It is the amount paid (object), so ـُونَ becomes ـِينَ."],"لِسَائِقِ": ["to the driver of", "سَائِقٌ", "driver", "لِـ (to) + سَائِق. Kasrah after لِـ; no tanwīn because it is the first word of a pair."],"سَيَّارَةِ": ["car", "سَيَّارَةٌ", "car", "سَيَّارَةُ الْأُجْرَةِ = taxi (word for word: the car of the fare)."],"الْأُجْرَةِ": ["the fare", "أُجْرَةٌ", "fare, hire", "الـ (the) is added at the front. Kasrah because it is the last word of a pair."],"نُرِيدُ": ["we want", "أَرَادَ", "he wanted", "Present tense. The نُـ at the front means “we”."],"نَذْهَبَ": ["we go", "ذَهَبَ", "he went", "Present tense with نَـ (we). It ends in fatḥah because it follows أَنْ."],"مَسْجِدِ": ["the mosque of", "مَسْجِدٌ", "mosque", "Kasrah after the preposition. No الـ and no tanwīn because it is the first word of a pair: مَسْجِدِ عَائِشَةَ."],"عَائِشَةَ": ["Aisha",null,null,"مَسْجِدُ عَائِشَةَ is the mosque at Tanʿīm, where people staying in Makkah put on ihram for Umrah. Women’s names take fatḥah instead of kasrah."],"كَمِ": ["how much?",null,null,"كَمْ = how much / how many. The kasrah at the end only joins it to الـ in the next word."],"الْأُجْرَةُ": ["the fare", "أُجْرَةٌ", "fare, hire", "الـ (the) is added at the front. Ḍammah because it is the thing being asked about."],"السَّائِقُ": ["the driver", "سَائِقٌ", "driver", "الـ (the) is added at the front. Ḍammah because he is the one speaking."],"عِشْرُونَ": ["twenty", "عِشْرُونَ", "twenty", "The numbers 20, 30, 40 … end in ـُونَ, and the thing counted after them is singular with ـًا."],"تَفَضَّلَا": ["please, go ahead (to two people)", "تَفَضَّلَ", "he was so kind", "A polite command. The ـَا at the end shows it is said to two people."],"اِرْكَبَا": ["get in (to two people)", "رَكِبَ", "he rode, got in", "A command. The ـَا at the end shows it is said to two people."],"أَحْرَمَا": ["they (two) entered ihram", "أَحْرَمَ", "he entered ihram", "Past tense. The ـَا at the end means two people did it."],"رَجَعَا": ["they (two) returned", "رَجَعَ", "he returned", "Past tense. The ـَا at the end means two people did it."],"الْحَرَامِ": ["the Sacred", "حَرَامٌ", "sacred, inviolable", "الْمَسْجِدُ الْحَرَامُ = the Sacred Mosque in Makkah. It describes الْمَسْجِدِ, so it copies its kasrah."],"عِنْدَ": ["at, near",null,null,"The noun after it ends in kasrah."],"الْحَرَمِ": ["the Haram", "حَرَمٌ", "sanctuary", "الْحَرَم is the everyday name for the Sacred Mosque. Kasrah because it follows عِنْدَ."],"رَجُلًا": ["a man", "رَجُلٌ", "man", "It has no الـ, so it means “a man”. It ends in ـًا because he is the one who was asked."],"لَوْ": ["if",null,null,"لَوْ سَمَحْتَ = “if you permit”: the polite way to say “excuse me” or “please”."],"سَمَحْتَ": ["you permitted", "سَمَحَ", "he permitted", "Past tense. The ـْتَ at the end means “you” (to a man)."],"دَوْرَاتُ": ["washrooms (word for word: rounds of)", "دَوْرَةٌ", "round; دَوْرَةُ الْمِيَاهِ = washroom, toilet", "Plural of دَوْرَة. دَوْرَاتُ الْمِيَاهِ = the washrooms, toilets."],"الْمِيَاهِ": ["the waters", "مَاءٌ", "water", "Plural of مَاء. Kasrah because it is the second word of a pair."],"هُنَاكَ": ["there, over there",null,null,"Points to a place away from the speaker. Its ending never changes."],"الْيَسَارِ": ["the left", "يَسَارٌ", "left (side)", "عَلَى الْيَسَارِ = on the left. Kasrah because it follows a preposition."],"بِجَانِبِ": ["beside", "جَانِبٌ", "side", "بِـ (at) + جَانِب (side) = beside. The noun after it ends in kasrah."],"الْبَابِ": ["the door, the gate", "بَابٌ", "door, gate", "الـ (the) is added at the front. Kasrah because it comes after بِجَانِبِ."],"تَوَضَّأَ": ["made wudu", "تَوَضَّأَ", "he made wudu", "Past-tense verb in its “he” form. It comes before its two doers, so it stays singular."],"دَخَلَا": ["they (two) entered", "دَخَلَ", "he entered", "Past tense. The ـَا at the end means two people did it."],"الْمَسْجِدَ": ["the mosque", "مَسْجِدٌ", "mosque", "الـ (the) is added at the front. Fatḥah because it is the place they entered (object)."],"الْحَرَامَ": ["the Sacred", "حَرَامٌ", "sacred, inviolable", "It describes الْمَسْجِدَ, so it copies its fatḥah."],"طَافَا": ["they (two) went round", "طَافَ", "he went round", "Past tense; ـَا = two people. الطَّوَاف is going round the Kaʿbah seven times."],"حَوْلَ": ["around",null,null,"The noun after it ends in kasrah."],"الْكَعْبَةِ": ["the Kaʿbah", "كَعْبَةٌ", "the Kaʿbah", "الـ (the) is added at the front. Kasrah because it follows حَوْلَ."],"سَبْعَةَ": ["seven", "سَبْعَةٌ", "seven", "With the numbers 3 to 10 the thing counted is plural and ends in kasrah: سَبْعَةَ أَشْوَاطٍ."],"أَشْوَاطٍ": ["circuits, rounds", "شَوْطٌ", "circuit, round", "A broken plural of شَوْط. Tanwīn kasrah because it is counted after سَبْعَةَ."],"وَشَرِبَا": ["and they (two) drank", "شَرِبَ", "he drank", "وَ (and) + شَرِبَا. The ـَا at the end means two people did it."],"مَاءِ": ["water of", "مَاءٌ", "water", "Kasrah after مِنْ. No tanwīn because it is the first word of a pair: مَاءِ زَمْزَمَ."],"زَمْزَمَ": ["Zamzam",null,null,"The name of the well in the Sacred Mosque. As a name it takes fatḥah instead of kasrah."],"الْمَسْعَى": ["the Masʿa (the place of saʿy)", "مَسْعًى", "place of saʿy", "The walkway between Ṣafā and Marwah. It ends in ـَى, so its ending does not change."],"هٰذِهِ": ["this (f.)",null,null,"Used for feminine nouns."],"الْجِهَةِ": ["the direction, the side", "جِهَةٌ", "direction, side", "مِنْ هٰذِهِ الْجِهَةِ = this way. Kasrah because it follows مِنْ."],"سَعَيَا": ["they (two) did saʿy", "سَعَى", "he walked briskly; he did saʿy", "Past tense; ـَا = two people. السَّعْي is walking between Ṣafā and Marwah seven times."],"بَيْنَ": ["between",null,null,"The noun after it ends in kasrah."],"الصَّفَا": ["Safa",null,null,"The hill where saʿy begins. It ends in ـَا, so its ending does not change."],"وَالْمَرْوَةِ": ["and Marwah",null,null,"وَ (and) + الْمَرْوَة, the hill where saʿy ends. Kasrah because it is joined to the word after بَيْنَ."],"السَّعْيِ": ["the saʿy", "سَعْيٌ", "saʿy (walking between Safa and Marwah)", "الـ (the) is added at the front. Kasrah because it follows بَعْدَ."],"لِلْحَلَّاقِ": ["to the barber", "حَلَّاقٌ", "barber", "لِـ (to) + الْحَلَّاق. The alif of الـ is not written after لِـ."],"أُرِيدُ": ["I want", "أَرَادَ", "he wanted", "Present tense. The أُ at the front means “I”."],"أَحْلِقَ": ["I shave", "حَلَقَ", "he shaved", "Present tense with أَ (I). It ends in fatḥah because it follows أَنْ."],"رَأْسِي": ["my head", "رَأْسٌ", "head", "رَأْس + ـِي (my)."],"الْحَلْقُ": ["the shave", "حَلْقٌ", "shaving the head", "الـ (the) is added at the front. Ḍammah because it is the thing being asked about."],"الْحَلَّاقُ": ["the barber", "حَلَّاقٌ", "barber", "الـ (the) is added at the front. Ḍammah because he is the one speaking."],"بِعَشَرَةِ": ["for ten", "عَشَرَةٌ", "ten", "بِـ (for) + عَشَرَة. With 3 to 10 the thing counted is plural: عَشَرَةِ رِيَالَاتٍ."],"تَفَضَّلْ": ["please, go ahead", "تَفَضَّلَ", "he was so kind", "A polite command to one man: “please”, “here you are”, “come in”."],"اِجْلِسْ": ["sit", "جَلَسَ", "he sat", "A command to one man. It ends in sukūn."],"هُنَا": ["here",null,null,"Points to the place of the speaker. Its ending never changes."],"حَلَقَ": ["shaved", "حَلَقَ", "he shaved", "Past-tense verb in its basic “he” form, so nothing is added."],"رَأْسَهُ": ["his head", "رَأْسٌ", "head", "رَأْس + ـهُ (his). Fatḥah because it is the object."],"وَحَلَقَ": ["and shaved", "حَلَقَ", "he shaved", "وَ (and) is joined to the front of حَلَقَ."],"وَتَمَّتِ": ["and was completed", "تَمَّ", "it was completed", "وَ (and) + تَمَّتْ, the “she” form, because الْعُمْرَة is feminine. The kasrah at the end only joins it to الـ in the next word."],"الْعُمْرَةُ": ["the Umrah", "عُمْرَةٌ", "Umrah, the lesser pilgrimage", "الـ (the) is added at the front. Ḍammah because it is what was completed."],"الْحَمْدُ": ["praise", "حَمْدٌ", "praise", "الْحَمْدُ لِلّٰهِ = all praise is for Allah."],"لِلّٰهِ": ["for Allah",null,null,"لِـ (for) + the name of Allah."],"جَزَاكَ": ["may (He) reward you", "جَزَى", "he rewarded", "جَزَى + ـكَ (you). A past-tense form used as a prayer: جَزَاكَ اللّٰهُ خَيْرًا = may Allah reward you with good."],"اللّٰهُ": ["Allah",null,null,"Ḍammah because He is the doer."],"خَيْرًا": ["good", "خَيْرٌ", "good", "It ends in ـًا as the second object: reward you with good."],"وَإِيَّاكَ": ["and you too",null,null,"The usual reply to جَزَاكَ اللّٰهُ خَيْرًا: “and (may He reward) you too”."],"أَبِي": ["my father", "أَبٌ", "father", "أَب + ـِي (my)."],"تَقَبَّلَ": ["may (He) accept", "تَقَبَّلَ", "he accepted", "A past-tense form used as a prayer: تَقَبَّلَ اللّٰهُ مِنَّا وَمِنْكَ = may Allah accept from us and from you."],"مِنَّا": ["from us",null,null,"مِنْ + ـنَا (us)."],"وَمِنْكَ": ["and from you",null,null,"وَ (and) + مِنْ + ـكَ (you, to a man)."],"الْوَاحِدَ": ["the single, one", "وَاحِدٌ", "one", "It describes الْإِحْرَامَ, so it copies its الـ and fatḥah: one ihram."],"ذَهَبَا": ["they (two) went", "ذَهَبَ", "he went", "Past tense. The ـَا at the end means two people did it."],"بِسَيَّارَةِ": ["by the car of", "سَيَّارَةٌ", "car", "بِـ (by) + سَيَّارَة. بِسَيَّارَةِ الْأُجْرَةِ = by taxi."],"الْمَدِينَةِ": ["Madinah; the city", "مَدِينَةٌ", "city", "الـ (the) is added at the front. Kasrah because it follows a preposition."],"جُدَّةَ": ["Jeddah",null,null,"The name of a city. Names of cities take fatḥah instead of kasrah."],"الرِّيَاضِ": ["Riyadh",null,null,"The name of a city. It has الـ, so it takes kasrah after a preposition."],"بِعِشْرِينَ": ["for twenty", "عِشْرُونَ", "twenty", "بِـ (for) + عِشْرِينَ. After بِـ the ending ـُونَ becomes ـِينَ."],"بِسِتِّينَ": ["for sixty", "سِتُّونَ", "sixty", "بِـ (for) + سِتِّينَ. After بِـ the ending ـُونَ becomes ـِينَ."],"الْمَطَارِ": ["the airport", "مَطَارٌ", "airport", "الـ (the) is added at the front. Kasrah because it follows a preposition."],"السُّوقِ": ["the market", "سُوقٌ", "market", "الـ (the) is added at the front. Kasrah because it follows a preposition."],"أَمَامَ": ["in front of",null,null,"The noun after it ends in kasrah."],"بِخَمْسَةِ": ["for five", "خَمْسَةٌ", "five", "بِـ (for) + خَمْسَة. With 3 to 10 the thing counted is plural."]};
  Object.keys(S7).forEach(function (w) { if (!S[w] && !G[w]) S[w] = S7[w]; });
  // Words for stories 8 and 9 (a visit to Madinah, lunch at the restaurant).
  var S8 = {"سَافَرَ": ["travelled", "سَافَرَ", "he travelled", "Past-tense verb in its “he” form. It comes before its two doers, so it stays singular."],"سَافَرَا": ["they (two) travelled", "سَافَرَ", "he travelled", "Past tense. The ـَا at the end means two people did it."],"بِالْقِطَارِ": ["by train", "قِطَارٌ", "train", "بِـ (by) + الْقِطَار. Kasrah after بِـ."],"صَلَّيَا": ["they (two) prayed", "صَلَّى", "he prayed", "Past tense. The ـَا at the end means two people did it."],"النَّبَوِيِّ": ["the Prophet’s", "نَبَوِيٌّ", "of the Prophet", "الْمَسْجِدُ النَّبَوِيُّ = the Prophet’s Mosque in Madinah. It describes الْمَسْجِدِ, so it copies its kasrah."],"وَفَرِحَا": ["and they (two) were happy", "فَرِحَ", "he was happy", "وَ (and) + فَرِحَا. The ـَا at the end means two people."],"لِمُوَظَّفِ": ["to the clerk of", "مُوَظَّفٌ", "employee, clerk", "لِـ (to) + مُوَظَّف. No tanwīn because it is the first word of a pair: مُوَظَّفِ الْفُنْدُقِ = the hotel clerk."],"أَجِدُ": ["I find", "وَجَدَ", "he found", "Present tense. The أَ at the front means “I”. أَيْنَ أَجِدُ = where can I find?"],"سَيَّارَةً": ["a car", "سَيَّارَةٌ", "car", "No الـ, so “a car”. It ends in ـً because it is the thing being looked for."],"لِلزِّيَارَةِ": ["for the visit", "زِيَارَةٌ", "visit", "لِـ (for) + الزِّيَارَة. In Madinah الزِّيَارَة is the usual word for visiting the well-known places."],"السَّيَّارَاتُ": ["the cars", "سَيَّارَةٌ", "car", "Plural with ـَات. Ḍammah because it is the thing being talked about."],"لِلسَّائِقِ": ["to the driver", "سَائِقٌ", "driver", "لِـ (to) + السَّائِق. The alif of الـ is not written after لِـ."],"أَذْهَبَ": ["I go", "ذَهَبَ", "he went", "Present tense with أَ (I). It ends in fatḥah because it follows أَنْ."],"قُبَاءَ": ["Quba",null,null,"مَسْجِدُ قُبَاءَ is the first mosque built in Islam, in Madinah. The name takes fatḥah instead of kasrah."],"قُبَاءُ": ["Quba",null,null,"The place of Masjid Quba in Madinah. Ḍammah because it is the thing being talked about."],"جَبَلِ": ["the mountain of", "جَبَلٌ", "mountain", "Kasrah after إِلَى. No tanwīn because it is the first word of a pair: جَبَلِ أُحُدٍ = Mount Uhud."],"أُحُدٍ": ["Uhud",null,null,"The mountain north of Madinah. Tanwīn kasrah because it is the second word of a pair."],"وَأُحُدٌ": ["and Uhud",null,null,"وَ (and) + أُحُد, the mountain north of Madinah."],"تُرِيدُ": ["you want", "أَرَادَ", "he wanted", "Present tense. The تُـ at the front means “you” (to a man)."],"يُرِيدُ": ["he wants", "أَرَادَ", "he wanted", "Present tense. The يُـ at the front means “he”."],"تَذْهَبَ": ["you go", "ذَهَبَ", "he went", "Present tense with تَـ (you). It ends in fatḥah because it follows أَنْ."],"يَذْهَبَ": ["he goes", "ذَهَبَ", "he went", "Present tense with يَـ (he). It ends in fatḥah because it follows أَنْ."],"بَدْرٍ": ["Badr",null,null,"A place south-west of Madinah, far from the city. Tanwīn kasrah because it follows إِلَى."],"الطَّرِيقِ": ["the road, the way", "طَرِيقٌ", "road, way", "فِي الطَّرِيقِ = on the way. الـ (the) is added at the front. Kasrah because it follows a preposition."],"طَوِيلٌ": ["long", "طَوِيلٌ", "long, tall", "It tells us about the road, so it ends in tanwīn ḍammah (ـٌ)."],"طَيِّبٌ": ["fine, all right", "طَيِّبٌ", "good", "On its own it means “fine”, “all right”, “okay”."],"بِمِئَةِ": ["for a hundred", "مِئَةٌ", "a hundred", "بِـ (for) + مِئَة. After مِئَة the thing counted is singular with kasrah: مِئَةِ رِيَالٍ."],"رِيَالٍ": ["riyal", "رِيَالٌ", "riyal", "Singular with tanwīn kasrah because it is counted after مِئَة."],"كَثِيرٌ": ["a lot, much", "كَثِيرٌ", "much, many", "It tells us about هٰذَا, so it ends in tanwīn ḍammah (ـٌ). هٰذَا كَثِيرٌ = that is a lot."],"تَأْخُذُ": ["you take", "أَخَذَ", "he took", "Present tense. The تَـ at the front means “you” (to a man)."],"ثَمَانِينَ": ["eighty", "ثَمَانُونَ", "eighty", "It is the object, so ـُونَ becomes ـِينَ."],"ثَمَانُونَ": ["eighty", "ثَمَانُونَ", "eighty", "The numbers 20, 30 … 90 end in ـُونَ, and the thing counted after them is singular with ـًا."],"دَقِيقَةً": ["minute", "دَقِيقَةٌ", "minute", "After كَمْ (how many?) the noun is singular and ends in ـً."],"عَشْرُ": ["ten", "عَشْرٌ", "ten", "The form of “ten” used with a feminine noun. The thing counted is plural: عَشْرُ دَقَائِقَ."],"دَقَائِقَ": ["minutes", "دَقِيقَةٌ", "minute", "A broken plural of دَقِيقَة. Plurals of this shape take fatḥah instead of kasrah and no tanwīn."],"فَقَطْ": ["only",null,null,"Comes at the end. Its ending never changes."],"رَكْعَتَيْنِ": ["two rakʿahs", "رَكْعَةٌ", "a rakʿah (one unit of prayer)", "The ending ـَيْنِ means two, as the object."],"وَزَارَا": ["and they (two) visited", "زَارَ", "he visited", "وَ (and) + زَارَا. The ـَا at the end means two people did it."],"مَقْبَرَةَ": ["the cemetery of", "مَقْبَرَةٌ", "cemetery", "Fatḥah because it is the place visited (object). No tanwīn because it is the first word of a pair."],"الشُّهَدَاءِ": ["the martyrs", "شَهِيدٌ", "martyr", "A broken plural of شَهِيد. Kasrah because it is the second word of a pair. The martyrs of Uhud are buried at the foot of the mountain."],"اِنْتَظِرْنَا": ["wait for us", "اِنْتَظَرَ", "he waited", "A command to one man (اِنْتَظِرْ) + ـنَا (us)."],"فَضْلِكَ": ["your kindness", "فَضْلٌ", "kindness, favour", "مِنْ فَضْلِكَ = “from your kindness”: the usual way to say “please” to a man."],"مُشْكِلَةَ": ["problem", "مُشْكِلَةٌ", "problem", "After لَا that means “there is no …” the noun ends in fatḥah with no tanwīn: لَا مُشْكِلَةَ = no problem."],"الزِّيَارَةِ": ["the visit", "زِيَارَةٌ", "visit", "الـ (the) is added at the front. Kasrah because it follows بَعْدَ."],"صَلَاةِ": ["the prayer of", "صَلَاةٌ", "prayer", "Kasrah because it follows قَبْلَ or بَعْدَ. No tanwīn because it is the first word of a pair: صَلَاةِ الظُّهْرِ."],"الظُّهْرِ": ["Dhuhr, midday", "ظُهْرٌ", "midday", "صَلَاةُ الظُّهْرِ = the midday prayer. Kasrah because it is the second word of a pair."],"بَارَكَ": ["may (He) bless", "بَارَكَ", "he blessed", "A past-tense form used as a prayer: بَارَكَ اللّٰهُ فِيكَ = may Allah bless you."],"فِيكَ": ["in you",null,null,"فِي (in) + ـكَ (you, to a man)."],"أَمَانِ": ["the protection of", "أَمَانٌ", "safety, protection", "فِي أَمَانِ اللّٰهِ = in Allah’s protection: said when parting."],"اللّٰهِ": ["Allah",null,null,"Kasrah because it is the second word of a pair."],"دَفَعَ": ["paid", "دَفَعَ", "he paid", "Past-tense verb in its basic “he” form, so nothing is added."],"جَائِعٌ": ["hungry", "جَائِعٌ", "hungry", "It tells us about أَنَا, so it ends in tanwīn ḍammah (ـٌ). A woman says جَائِعَةٌ."],"أَتَغَدَّى": ["I have lunch", "تَغَدَّى", "he had lunch", "Present tense with أَ (I). It ends in ـَى, so nothing changes after أَنْ."],"طَعَامًا": ["food", "طَعَامٌ", "food", "No الـ, so “(some) food”. It ends in ـًا because it is the thing being looked for."],"رَخِيصًا": ["cheap", "رَخِيصٌ", "cheap", "It describes طَعَامًا, so it copies its ـًا."],"مَطْعَمٌ": ["a restaurant", "مَطْعَمٌ", "restaurant", "No الـ, so “a restaurant”. هُنَاكَ مَطْعَمٌ = there is a restaurant."],"جَيِّدٌ": ["good", "جَيِّدٌ", "good", "It describes مَطْعَمٌ, so it copies its tanwīn ḍammah."],"وَرَخِيصٌ": ["and cheap", "رَخِيصٌ", "cheap", "وَ (and) + رَخِيص."],"خَلْفَ": ["behind",null,null,"The noun after it ends in kasrah."],"الْمَطْعَمَ": ["the restaurant", "مَطْعَمٌ", "restaurant", "الـ (the) is added at the front. Fatḥah because it is the place they entered (object)."],"الْمَطْعَمُ": ["the restaurant", "مَطْعَمٌ", "restaurant", "الـ (the) is added at the front. Ḍammah because it is the thing being asked about."],"وَجَلَسَا": ["and they (two) sat", "جَلَسَ", "he sat", "وَ (and) + جَلَسَا. The ـَا at the end means two people."],"النَّادِلُ": ["the waiter", "نَادِلٌ", "waiter", "الـ (the) is added at the front. Ḍammah because he is the one speaking."],"لِلنَّادِلِ": ["to the waiter", "نَادِلٌ", "waiter", "لِـ (to) + النَّادِل. The alif of الـ is not written after لِـ."],"أَهْلًا": ["welcome",null,null,"أَهْلًا وَسَهْلًا = welcome. A fixed greeting."],"وَسَهْلًا": ["(and) welcome",null,null,"The second half of the greeting أَهْلًا وَسَهْلًا."],"تَطْلُبَانِ": ["you (two) order", "طَلَبَ", "he asked for, ordered", "Present tense. تَـ at the front and ـَانِ at the end = “you two”."],"طَلَبَ": ["ordered, asked for", "طَلَبَ", "he asked for, ordered", "Past-tense verb in its basic “he” form, so nothing is added."],"عِنْدَكُمُ": ["you (pl.) have",null,null,"عِنْدَ (with, at) + ـكُمْ (you all). The ḍammah at the end only joins it to الـ in the next word."],"عِنْدَنَا": ["we have",null,null,"عِنْدَ (with, at) + ـنَا (us) = we have."],"وَعِنْدَنَا": ["and we have",null,null,"وَ (and) + عِنْدَ + ـنَا (us)."],"أَرُزٌّ": ["rice", "أَرُزٌّ", "rice", "No الـ. Tanwīn ḍammah because it is the thing they have."],"أَرُزًّا": ["rice", "أَرُزٌّ", "rice", "It ends in ـًا because it is the thing wanted (object)."],"وَدَجَاجٌ": ["and chicken", "دَجَاجٌ", "chicken", "وَ (and) + دَجَاج."],"وَدَجَاجًا": ["and chicken", "دَجَاجٌ", "chicken", "وَ (and) + دَجَاج. It ends in ـًا because it is joined to the object."],"سَمَكٌ": ["fish", "سَمَكٌ", "fish", "No الـ. Tanwīn ḍammah because it is the thing they have."],"وَخُبْزٌ": ["and bread", "خُبْزٌ", "bread", "وَ (and) + خُبْز."],"لِشَخْصَيْنِ": ["for two people", "شَخْصٌ", "person", "لِـ (for) + شَخْصَيْنِ. The ending ـَيْنِ means two."],"تَشْرَبَانِ": ["you (two) drink", "شَرِبَ", "he drank", "Present tense. تَـ at the front and ـَانِ at the end = “you two”."],"شَرِبَا": ["they (two) drank", "شَرِبَ", "he drank", "Past tense. The ـَا at the end means two people did it."],"وَشَايًا": ["and tea", "شَايٌ", "tea", "وَ (and) + شَاي. It ends in ـًا because it is joined to the object."],"بِدُونِ": ["without",null,null,"بِدُونِ = without. The noun after it ends in kasrah."],"سُكَّرٍ": ["sugar", "سُكَّرٌ", "sugar", "Tanwīn kasrah because it follows بِدُونِ."],"قَالَا": ["they (two) said", "قَالَ", "he said", "Past tense. The ـَا at the end means two people said it."],"بِسْمِ": ["in the name of", "اِسْمٌ", "name", "بِـ (in, with) + اِسْم. بِسْمِ اللّٰهِ is said before eating."],"أَكَلَا": ["they (two) ate", "أَكَلَ", "he ate", "Past tense. The ـَا at the end means two people did it."],"الطَّعَامُ": ["the food", "طَعَامٌ", "food", "الـ (the) is added at the front. Ḍammah because it is the thing being talked about."],"لَذِيذًا": ["delicious", "لَذِيذٌ", "delicious", "It ends in ـًا because it tells what the food was, after كَانَ."],"لَذِيذٌ": ["delicious", "لَذِيذٌ", "delicious", "It tells us about the food, so it ends in tanwīn ḍammah (ـٌ)."],"الْأَكْلِ": ["the eating, the meal", "أَكْلٌ", "eating; food", "الـ (the) is added at the front. Kasrah because it follows بَعْدَ."],"الْحِسَابَ": ["the bill", "حِسَابٌ", "bill, account", "الـ (the) is added at the front. Fatḥah because it is the thing wanted (object)."],"الْحِسَابُ": ["the bill", "حِسَابٌ", "bill, account", "الـ (the) is added at the front. Ḍammah because it is the thing being talked about."],"خَمْسَةٌ": ["five", "خَمْسَةٌ", "five", "In numbers like 45 the ones come first: خَمْسَةٌ وَأَرْبَعُونَ = five and forty."],"وَأَرْبَعُونَ": ["and forty", "أَرْبَعُونَ", "forty", "وَ (and) + أَرْبَعُونَ. The thing counted after it is singular with ـًا."],"خَمْسِينَ": ["fifty", "خَمْسُونَ", "fifty", "It is the amount paid (object), so ـُونَ becomes ـِينَ."],"وَأَخَذَ": ["and took", "أَخَذَ", "he took", "وَ (and) is joined to the front of أَخَذَ."],"الْبَاقِيَ": ["the rest, the change", "بَاقٍ", "remaining", "الـ (the) is added at the front. Fatḥah because it is the object. الْبَاقِي is the money you get back."],"بِالطَّائِرَةِ": ["by plane", "طَائِرَةٌ", "aeroplane", "بِـ (by) + الطَّائِرَة."],"بِالْحَافِلَةِ": ["by bus", "حَافِلَةٌ", "bus", "بِـ (by) + الْحَافِلَة."],"بِالسَّيَّارَةِ": ["by car", "سَيَّارَةٌ", "car", "بِـ (by) + السَّيَّارَة."],"مِئَةَ": ["a hundred", "مِئَةٌ", "a hundred", "After مِئَة the thing counted is singular with kasrah."],"الطَّعَامَ": ["the food", "طَعَامٌ", "food", "الـ (the) is added at the front. Fatḥah because it is the object."],"اِشْتَرَيَا": ["they (two) bought", "اِشْتَرَى", "he bought", "Past tense. The ـَا at the end means two people did it."],"نَامَا": ["they (two) slept", "نَامَ", "he slept", "Past tense. The ـَا at the end means two people did it."],"اللَّيْلِ": ["the night", "لَيْلٌ", "night", "الـ (the) is added at the front. Kasrah because it follows a preposition."],"الْقِطَارِ": ["the train", "قِطَارٌ", "train", "الـ (the) is added at the front. Kasrah because it follows a preposition."],"سَمَكًا": ["fish", "سَمَكٌ", "fish", "It ends in ـًا because it is the object."],"وَسَمَكًا": ["and fish", "سَمَكٌ", "fish", "وَ (and) + سَمَك, as the object."],"خُبْزًا": ["bread", "خُبْزٌ", "bread", "It ends in ـًا because it is the object."],"وَخُبْزًا": ["and bread", "خُبْزٌ", "bread", "وَ (and) + خُبْز, as the object."],"قَهْوَةً": ["coffee", "قَهْوَةٌ", "coffee", "It ends in ـً because it is the object."],"حَلِيبًا": ["milk", "حَلِيبٌ", "milk", "It ends in ـًا because it is the object."],"عَصِيرًا": ["juice", "عَصِيرٌ", "juice", "It ends in ـًا because it is the object."],"خَمْسُونَ": ["fifty", "خَمْسُونَ", "fifty", "The numbers 20, 30 … 90 end in ـُونَ."],"ثَلَاثُونَ": ["thirty", "ثَلَاثُونَ", "thirty", "The numbers 20, 30 … 90 end in ـُونَ."]};
  Object.keys(S8).forEach(function (w) { if (!S[w] && !G[w]) S[w] = S8[w]; });
  if (!S['أَخٌ'] && !G['أَخٌ']) S['أَخٌ'] = ['a brother', 'أَخٌ', 'brother', 'It has no الـ, so it ends in tanwīn (ـٌ) and means “a brother”.'];
  Object.keys(S).forEach(function (w) { var e = S[w]; G[w] = e[1] ? [e[0], e[1], e[2]] : [e[0]]; W[w] = e[3]; });

  document.addEventListener('DOMContentLoaded', function () {
    // A word can mean something a little different in each story: use this story's meaning and note where it has one.
    var SWo = window.ArabicStoryWords && window.ArabicStoryWords[document.body.dataset.story];
    if (SWo) Object.keys(SWo).forEach(function (t) {
      var o = SWo[t];
      if (o[4] && G[t]) G[t] = [o[4]].concat(G[t].slice(1));
      if (o[5]) W[t] = o[5];
    });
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
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition, sayRec = null;
    // Compare by letters only: drop vowel marks and treat the hamzah/alif and tāʾ marbūṭah spellings alike.
    function sayNorm(s) {
      return (s || '').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
        .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
        .replace(/[^\u0621-\u064A\s]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    // One pop-up window shared by every "Rules" link, with a Close button at the bottom.
    var dlg = document.createElement('dialog');
    dlg.className = 'rules-dlg';
    dlg.innerHTML = '<h3>Rules in this sentence</h3><div class="rules-body"></div><button type="button" class="btn primary rules-close">Close</button>';
    document.body.appendChild(dlg);
    function closeRules() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
    dlg.querySelector('.rules-close').addEventListener('click', closeRules);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeRules(); }); // tap outside
    function showRules(box) {
      var body = dlg.querySelector('.rules-body');
      body.textContent = ''; body.appendChild(box); body.scrollTop = 0;
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    // One small bubble shows the meaning of the word that was tapped; it stays inside the screen.
    // Tapped (pinned), it also says the word and can save it to the learner's flip cards.
    var tip = document.createElement('div'); tip.className = 'hw-pop'; tip.hidden = true;
    document.body.appendChild(tip);
    var tipFor = null, tipPinned = false, canHover = !!(window.matchMedia && window.matchMedia('(hover: hover)').matches);
    function clean(x) { return x.replace(/[؟،.!:«»“”"]/g, '').trim(); }
    function hideTip() { if (tipFor) tipFor.classList.remove('on'); tipFor = null; tipPinned = false; tip.hidden = true; }
    function showTip(w, pin) {
      if (tipFor) tipFor.classList.remove('on');
      tipFor = w; tipPinned = pin; w.classList.add('on');
      tip.textContent = ''; tip.classList.toggle('pinned', pin);
      var word = clean(w.textContent), meaning = w.dataset.tip;
      var a = document.createElement('span'); a.className = 'ar'; a.lang = 'ar'; a.dir = 'rtl'; a.textContent = word;
      var m = document.createElement('span'); m.className = 'en'; m.textContent = meaning;
      tip.appendChild(a); tip.appendChild(m);
      // Story words also have how to say them, the Urdu meaning, the root and what the word is doing in this sentence.
      var SW = window.ArabicStoryWords && window.ArabicStoryWords[document.body.dataset.story], d = SW && SW[word];
      if (d) {
        var add = function (cls, txt, ur) { if (!txt) return; var x = document.createElement('span'); x.className = cls; x.textContent = txt; if (ur) { x.lang = 'ur'; x.dir = 'rtl'; } tip.insertBefore(x, cls === 'tr' ? m : null); };
        add('tr', d[2]); add('ur', d[0], 1);
        add('meta', (d[1] ? 'Root ' + d[1] + ' · ' : '') + (d[3] || ''));
      }
      if (pin && A) {
        var acts = document.createElement('span'); acts.className = 'hw-acts';
        var hear = document.createElement('button'); hear.type = 'button'; hear.textContent = '🔊'; hear.setAttribute('aria-label', 'Hear this word');
        hear.addEventListener('click', function () { A.say(word); });
        var keep = document.createElement('button'); keep.type = 'button';
        var paintKeep = function () {
          var ws = A.get().words || {}, on = !!(ws[word] && ws[word].m && !ws[word].k);
          keep.textContent = on ? '★ In my words' : '☆ Add to my words'; keep.setAttribute('aria-pressed', String(on));
        };
        keep.addEventListener('click', function () {
          var ws = A.get().words || {}, on = !!(ws[word] && ws[word].m && !ws[word].k);
          if (on) ws[word].m = 0;
          else { if (!ws[word]) ws[word] = { en: meaning, k: 0, s: 0 }; ws[word].m = 1; ws[word].k = 0; }
          A.set('words', ws); paintKeep();
        });
        paintKeep(); acts.appendChild(hear); acts.appendChild(keep); tip.appendChild(acts);
        // Say the word straight away when it has a recording and no story is being read.
        if ((window.ArabicWordAudio || {})[word] && !(A.playing && A.playing())) A.say(word);
      }
      tip.hidden = false; tip.style.left = '0px'; tip.style.top = '0px';
      var r = w.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, vw = document.documentElement.clientWidth;
      var x = Math.max(8, Math.min(vw - tw - 8, r.left + r.width / 2 - tw / 2)), y = r.top - th - 8;
      if (y < 70) y = r.bottom + 8; // no room above (top bar): show it under the word
      tip.style.left = (x + window.pageXOffset) + 'px'; tip.style.top = (y + window.pageYOffset) + 'px';
    }
    tip.addEventListener('click', function (e) { e.stopPropagation(); });
    // Any tap outside a word closes the bubble, even on buttons that stop the click from going further.
    document.addEventListener('click', function (e) { if (tipFor && !tip.contains(e.target) && !(e.target.closest && e.target.closest('.hw'))) hideTip(); }, true);
    window.addEventListener('resize', function () { if (tipFor) hideTip(); });
    document.addEventListener('click', function (e) {
      // Words inside the full-screen story player are copies, so they are handled here.
      var w = e.target.closest && e.target.closest('.reel .hw');
      if (w) { if (tipFor === w && tipPinned) hideTip(); else showTip(w, true); return; }
      if (tipFor) hideTip();
    });
    document.addEventListener('hw-hide', hideTip);
    document.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') && tipFor) hideTip(); });
    [].forEach.call(document.querySelectorAll('.q-text > .ar, .s-line > .ar, .dialogue .line .text > .ar'), function (span) {
      var text = span.textContent.trim(), p = span.parentNode, open = false, talk = p.classList.contains('text'), story = talk || p.classList.contains('s-line');
      var tokens = text.split(/\s+/).map(function (t) { return t.replace(/[؟،.!:]/g, ''); }).filter(Boolean);
      if (!tokens.some(function (t) { return G[t]; })) return;
      // In a story or conversation, tapping a word (or pointing at it with a mouse) shows its meaning straight away.
      if (story && !span.children.length) {
        span.textContent = '';
        text.split(/(\s+)/).forEach(function (piece) {
          var key = piece.replace(/[؟،.!:]/g, '');
          if (!key.trim()) { span.appendChild(document.createTextNode(piece)); return; }
          // Every word is its own piece (so it can light up as it is read); the ones with a known meaning can be tapped.
          if (!G[key]) { var plain = document.createElement('span'); plain.className = 'w'; plain.textContent = piece; span.appendChild(plain); return; }
          var w = document.createElement('span'); w.className = 'w hw'; w.textContent = piece; w.dataset.tip = G[key][0];
          w.addEventListener('click', function (e) { e.stopPropagation(); if (tipFor === w && tipPinned) hideTip(); else showTip(w, true); });
          w.addEventListener('blur', function () { if (tipFor === w && !tip.contains(document.activeElement)) setTimeout(function () { if (tipFor === w && !tip.contains(document.activeElement)) hideTip(); }, 150); });
          w.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); w.click(); } });
          w.addEventListener('mouseenter', function () { if (canHover && !tipPinned) showTip(w, false); });
          w.addEventListener('mouseleave', function () { if (canHover && !tipPinned && tipFor === w) hideTip(); });
          span.appendChild(w);
        });
      }
      var hint = document.createElement('button');
      hint.type = 'button'; hint.className = 'split-hint';
      var row = document.createElement('div');
      row.className = 'word-row'; row.dir = 'rtl'; row.hidden = true;
      var note = document.createElement('div');
      note.className = 'split-note'; note.hidden = true;
      // When a note talks about a neighbouring word, find which word that is in this very sentence.
      function near(t) {
        var w = W[t] || '', ti = tokens.indexOf(t), kind = /before a (verb|noun)/.exec(w), nx = '', label = '';
        if (kind) {
          var neg = /^(لَمْ|لَا|لَنْ|مَا)$/.test(tokens[ti + 1] || '');
          nx = tokens[neg ? ti + 2 : ti + 1];
          label = 'Here the ' + kind[1] + ' is ' + (neg ? 'after ' + tokens[ti + 1] + ' (not)' : 'the next word');
        } else if (/after it|next word|first word of a/.test(w.replace(/With another verb after it/, ''))) {
          nx = tokens[ti + 1]; label = 'In this sentence the word after it is';
        } else if (/comes after a preposition|second word of|it follows|comes (right )?after|it describes/.test(w) && !/(follows|after|describes)( the plural)? [\u0600-\u06FF]/.test(w)) {
          nx = tokens[ti - 1]; label = 'In this sentence the word before it is';
        }
        return nx && G[nx] ? [label, nx] : null;
      }
      // "Rules": every grammar rule at work in this sentence, word by word, in one list.
      var rulesBtn = document.createElement('button');
      rulesBtn.type = 'button'; rulesBtn.className = 'split-hint rules-hint';
      var rules = document.createElement('div');
      rules.className = 'rules-box';
      var seen = {}, items = tokens.filter(function (t) { if (seen[t] || !G[t] || !W[t]) return false; seen[t] = 1; return true; });
      rulesBtn.textContent = 'Rules';
      rulesBtn.addEventListener('click', function () {
        if (!rules.firstChild) {
          rules.innerHTML = '<p class="rules-sent ar" lang="ar" dir="rtl"></p><ol></ol>';
          rules.firstChild.textContent = text;
          items.forEach(function (t) {
            var li = document.createElement('li'), nb = near(t);
            li.innerHTML = '<span class="ar" lang="ar" dir="rtl"></span> <i></i> — ' + W[t] +
              (nb ? ' ' + nb[0] + ': <span class="ar" lang="ar" dir="rtl"></span> (' + G[nb[1]][0] + ').' : '');
            var ars = li.querySelectorAll('.ar');
            ars[0].textContent = t; li.querySelector('i').textContent = '(' + G[t][0] + ')';
            if (nb) ars[ars.length - 1].textContent = nb[1];
            rules.lastChild.appendChild(li);
          });
        }
        showRules(rules);
      });
      tokens.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'word-chip';
        b.innerHTML = '<span class="ar" lang="ar"></span><small dir="ltr"></small>';
        b.firstChild.textContent = t;
        if (G[t] && G[t][1]) b.dataset.lemma = G[t][1];
        b.addEventListener('click', function () {
          var g = G[t];
          [].forEach.call(row.children, function (x) { x.classList.remove('sel'); });
          b.classList.add('shown'); b.classList.add('sel');
          b.lastChild.textContent = g ? g[0] : '(no note for this word yet)';
          if (!g) { note.hidden = true; return; }
          var html = '<b><span class="ar" lang="ar" dir="rtl"></span> · ' + g[0] + '</b>';
          if (g[1] && g[1] !== t) html += '<span class="base">Basic form: <span class="ar" lang="ar" dir="rtl"></span> (' + g[2] + ')</span>';
          if (W[t]) html += '<span class="why">' + W[t] + '</span>';
          var nb = near(t), nx = nb && nb[1];
          if (nb) html += '<span class="why">' + nb[0] + ': <span class="ar nx" lang="ar" dir="rtl"></span> (' + G[nx][0] + ').</span>';
          var canSave = g[1] && A, canSay = A && A.canSay;
          if (canSave || canSay) html += '<span class="word-acts">' + (canSay ? '<button type="button" class="btn small act-say" aria-label="Hear this word" title="Hear it">🔊</button>' : '') +
            (canSave ? '<button type="button" class="btn small act-know">★ I know it</button><button type="button" class="btn small act-learn">? Add to flip cards</button>' : '') + '</span><span class="added"></span>';
          note.innerHTML = html;
          var nxEl = note.querySelector('.nx'); if (nxEl) nxEl.textContent = nx;
          var ars = note.querySelectorAll('.ar');
          ars[0].textContent = t; var bs = note.querySelector('.base .ar'); if (bs) bs.textContent = g[1];
          note.hidden = false;
          var sayB = note.querySelector('.act-say');
          if (sayB) sayB.addEventListener('click', function () { A.say(t); });
          if (!canSave) return;
          // ★ marks the word as known; ? sends it to the flip cards. Nothing is saved until one is tapped.
          var know = note.querySelector('.act-know'), learn = note.querySelector('.act-learn'), msg = note.querySelector('.added');
          function mark() {
            var w = (A.get().words || {})[g[1]];
            know.classList.toggle('on', !!(w && w.k)); learn.classList.toggle('on', isLearning(w));
            paintChips();
            msg.innerHTML = !w ? '' : w.k ? 'Saved in “Words I know”.' : isLearning(w) ? 'Waiting in your <a href="vocab.html">flip cards</a>.' : '';
          }
          function set(k) {
            var words = A.get().words || {};
            if (!words[g[1]]) words[g[1]] = { en: g[2], k: k, s: 0 }; else words[g[1]].k = k;
            if (!k) words[g[1]].m = 1;   // m = added to the flip cards by the learner
            A.set('words', words); mark();
          }
          know.addEventListener('click', function () { set(1); });
          learn.addEventListener('click', function () { set(0); });
          mark();
        });
        row.appendChild(b);
      });
      // Colour the words by what the learner has saved: green = known, yellow = waiting in the flip cards.
      // A word is 'learning' only if the learner added it with the ? button (older saves had no such flag).
      function isLearning(w) { return !!(w && !w.k && (w.m || !A.get().wm)); }
      function paintChips() {
        var words = (A && A.get().words) || {};
        [].forEach.call(row.children, function (c) {
          var w = c.dataset.lemma && words[c.dataset.lemma];
          c.classList.toggle('known', !!(w && w.k)); c.classList.toggle('learning', isLearning(w));
          c.dataset.mark = w && w.k ? '★' : isLearning(w) ? '?' : '';
        });
      }
      function paint() {
        if (open) paintChips();
        row.hidden = !open; if (!open) note.hidden = true;
        if (story) { hint.textContent = '🧩'; hint.classList.toggle('on', open); hint.setAttribute('aria-label', open ? 'Hide the words' : 'Word by word'); hint.title = 'Word by word'; }
        else { hint.textContent = '🧩'; hint.classList.toggle('on', open); hint.setAttribute('aria-label', open ? 'Hide the words' : 'Word by word'); hint.title = 'Word by word'; }
      }
      function toggle() { open = !open; paint(); }
      hint.addEventListener('click', toggle);
      // The story setting "every word with its meaning" opens or closes all the sentences of a story at once.
      if (p.classList.contains('s-line')) {
        document.addEventListener('story-words', function (e) { open = !!e.detail; paint(); });
        if (A && A.get().wordsOpen) setTimeout(function () { open = true; paint(); }, 0);
      }
      if (talk) {
        // Hear just this line of the conversation.
        var lineEl = p.closest('.line'), one = new Audio(), spk = document.createElement('button');
        one.preload = 'none';
        spk.type = 'button'; spk.className = 'split-hint ico line-speak'; spk.textContent = '🔊'; spk.title = 'Hear this line';
        spk.setAttribute('aria-label', 'Hear this line');
        spk.addEventListener('click', function (e) {
          e.stopPropagation();
          if (!one.paused) { one.pause(); return; }
          var slow = lineEl.closest('.dialogue').querySelector('.slow input');
          one.src = lineEl.dataset.src; one.playbackRate = slow && slow.checked ? 0.75 : 1;
          one.play().catch(function () {});
        });
        ['play', 'pause', 'ended'].forEach(function (ev) { one.addEventListener(ev, function () { spk.classList.toggle('on', !one.paused && !one.ended); }); });
        p.appendChild(spk);
      }
      p.appendChild(hint);
      if (story) {
        // Inside a story line a tap normally shows or hides the translation; keep the word help separate.
        if (items.length) p.appendChild(rulesBtn);
        // A link that shows or hides this one sentence's translation, next to the other two links.
        // Under a story sentence the links are small icon buttons, to save room.
        hint.classList.add('ico'); hint.classList.add('words-hint'); rulesBtn.classList.add('ico');
        rulesBtn.textContent = '📐'; rulesBtn.title = 'Rules'; rulesBtn.setAttribute('aria-label', 'Grammar rules in this sentence');
        var trBtn = document.createElement('button');
        trBtn.type = 'button'; trBtn.className = 'split-hint tr-hint ico'; trBtn.textContent = '🌐'; trBtn.title = 'Translation'; trBtn.setAttribute('aria-label', 'Show or hide the translation');
        trBtn.addEventListener('click', function () { p.classList.toggle('flip'); });
        if (p.querySelector('.en') && !talk) p.appendChild(trBtn);   // conversations have their own En switch
        // "Say it": read the sentence aloud; the browser's own (free) speech recognition marks the words it heard.
        var sayBtn = document.createElement('button'), sayOut = document.createElement('div');
        sayBtn.type = 'button'; sayBtn.className = 'split-hint say-hint ico'; sayBtn.title = 'Read it aloud'; sayBtn.textContent = '🎙'; sayBtn.setAttribute('aria-label', 'Read this sentence aloud');
        sayOut.className = 'split-note say-out'; sayOut.hidden = true;
        sayBtn.addEventListener('click', function () {
          if (sayRec) { sayRec.stop(); return; }
          [].forEach.call(document.querySelectorAll('audio'), function (a) { a.pause(); });
          var rec = sayRec = new Rec(), got = false;
          rec.lang = 'ar-SA'; rec.interimResults = false; rec.maxAlternatives = 3;
          sayBtn.textContent = '⏹'; sayBtn.classList.add('live');
          function show(html) { sayOut.innerHTML = html; sayOut.hidden = false; }
          rec.onresult = function (e) {
            got = true;
            var alts = [].slice.call(e.results[0]).map(function (x) { return x.transcript; }), best = null;
            alts.forEach(function (alt) {
              var pool = sayNorm(alt).split(' '), hits = tokens.map(function (t) {
                var k = pool.indexOf(sayNorm(t)); if (k > -1) pool.splice(k, 1); return k > -1;
              }), n = hits.filter(Boolean).length;
              if (!best || n > best.n) best = { n: n, hits: hits, alt: alt };
            });
            var all = best.n === tokens.length;
            show('<p class="say-words ar" lang="ar" dir="rtl">' + tokens.map(function (t, k) { return '<span class="' + (best.hits[k] ? 'ok' : 'miss') + '">' + t + '</span>'; }).join(' ') + '</p>' +
              '<span class="why">' + (all ? '<b>أَحْسَنْتَ!</b> Every word was heard.' : best.n + ' of ' + tokens.length + ' words heard. Listen to the sentence with 🔊, then try the red words again.') + '</span>' +
              '<span class="added">It heard: <span class="ar" lang="ar" dir="rtl">' + best.alt.replace(/[<>&]/g, '') + '</span></span>');
          };
          rec.onerror = function (e) {
            got = true;
            show('<span class="why">' + (e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'The microphone is blocked. Allow it in your browser’s site settings.'
              : e.error === 'no-speech' ? 'No speech was heard. Tap 🎙 and speak straight away.'
              : e.error === 'network' ? 'Speech recognition needs an internet connection.'
              : 'Speech recognition did not work this time (' + e.error + ').') + '</span>');
          };
          rec.onend = function () {
            sayRec = null; sayBtn.textContent = '🎙'; sayBtn.classList.remove('live');
            if (!got) show('<span class="why">No speech was heard. Tap 🎙 and speak straight away.</span>');
          };
          try { rec.start(); } catch (err) { sayRec = null; }
        });
        if (Rec) p.appendChild(sayBtn);
        p.appendChild(row); p.appendChild(note); if (Rec) p.appendChild(sayOut);
        [hint, row, note, rulesBtn, trBtn, sayBtn, sayOut].forEach(function (x) { x.addEventListener('click', function (e) { e.stopPropagation(); }); });
      } else {
        span.classList.add('splittable');
        span.addEventListener('click', toggle);
        p.parentNode.insertBefore(row, p.nextSibling);
        row.parentNode.insertBefore(note, row.nextSibling);
        hint.classList.add('ico'); hint.classList.add('words-hint'); rulesBtn.classList.add('ico');
        rulesBtn.textContent = '📐'; rulesBtn.title = 'Rules'; rulesBtn.setAttribute('aria-label', 'Grammar rules in this question');
        if (items.length) p.appendChild(rulesBtn);
        // The English of the question, hidden until asked for. It is taken from the explanation line.
        var qBox = p.closest('.q'), ex = qBox && qBox.querySelector('.q-explain');
        var en = ex && /The question: “([^”]+)”/.exec(ex.textContent);
        if (en) {
          var qtBtn = document.createElement('button'), qt = document.createElement('p');
          qtBtn.type = 'button'; qtBtn.className = 'split-hint q-tr-hint ico'; qtBtn.textContent = '🌐'; qtBtn.title = 'Translation'; qtBtn.setAttribute('aria-label', 'Show or hide the translation of the question');
          qt.className = 'q-tr'; qt.textContent = en[1]; qt.hidden = true;
          qtBtn.addEventListener('click', function () { qt.hidden = !qt.hidden; qtBtn.classList.toggle('on', !qt.hidden); });
          p.appendChild(qtBtn); p.parentNode.insertBefore(qt, p.nextSibling);
        }
      }
      paint();
    });
  });
})();
