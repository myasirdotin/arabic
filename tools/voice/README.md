# Recorded voice for the games and the noun story

Recorded once in ElevenLabs (voice `Hzk6QBi3fCYSXbJEkzKR`, model `eleven_v4`), flow `taYmhwIel2al4s3sIB8V`. Do not record again: download, cut at the long pauses, save under `audio/`.

| What | Generation |
|---|---|
| 30 game words, in the order below | `Rx4vP4uLaCvkdA7lxrsU` |
| group 1 (wrong answers, nouns) | `maj2Chkvx4O6khMF3vH6` |
| group 2 (wrong answers, nouns) | `IEjTWhYYvlhh4ZNWsGtd` |
| group 3 (wrong answers, pronouns) | `0aXjKrKADl3un5GkZtVx` |
| group 4 (wrong answers, verbs) | `Kw0JlfLkulgE0BKVlL42` |
| group 5 (wrong answers, verbs) | `EmZQg9TFtft9zwW4TKq5` |
| group 6 (noun story and explanations) | `sq3yt6EAgNoVWQjGrsbB` |

`lines.json` lists every line with its group and its place in the group (`node tools/voice/make-list.mjs` writes it from the code). Check that the number of pieces matches before using them.

Order of the 30 words: مُفْرَد، مُثَنَّى، جَمْع، مَرْفُوع، مَنْصُوب، مَجْرُور، مُذَكَّر، مُؤَنَّث، مَعْرِفَة، نَكِرَة، مُسْلِمَيْنِ، طَالِبَتَانِ، الطَّالِبَتَيْنِ، مُعَلِّمَتَانِ، مُسْلِمُونَ، مُسْلِمِينَ، الْمُعَلِّمُونَ، الْمُعَلِّمِينَ، مُهَنْدِسُونَ، مُسْلِمَاتٌ، مُعَلِّمَاتٍ، الطَّالِبَاتِ، هُمَا، هُمْ، هُنَّ، أَنْتُمْ، أَنْتُنَّ، تِلْكَ، هٰؤُلَاءِ، أُولٰئِكَ

Then: add the words to `js/word-audio.js`, play the explanation lines from `js/explain-voice.js` (device voice as fallback), and list the files in `offline-files.json`.
