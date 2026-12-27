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

## What was recorded on 27/12/2026

Same voice and model, flow `wuQCLxfT4HRra32AdQ7P`. All of it is cut and saved; nothing is waiting to be downloaded.

| What | Where | Listed in |
|---|---|---|
| The games' wrong-answer lines and the noun story (the groups above) | `audio/x/g<group>-<place>.mp3` | `js/explain-audio.js` |
| The joining game's lines | `audio/x/j-<n>.mp3` | `join-lines.json`, then `js/explain-audio.js` |
| The English text of every Explain window in lessons 1 to 19 | `audio/x/<lesson>-<n>.mp3` | `explain-clips.json`, then `v` in `js/explain/<lesson>.json` |
| 1,226 Arabic words and phrases behind play buttons, the 30 game words included | `audio/w/2540.mp3` to `3765.mp3` | `js/word-audio.js` |

- `node tools/voice/make-list.mjs` writes `js/explain-audio.js` (words on the page -> clip) from the games' own code.
- `node tools/make-explain.mjs` puts the clip on an explanation only while its English is still the text that was recorded. Change the text and the Listen button goes until it is recorded again.
- `node tools/voice/check-cover.cjs` works out every explanation the games can give and lists anything with no recording. (It lists six "with one man" words: the game never asks those.)

## Not recorded, on purpose

- The basmala on the Speak page: words of the Qur'an are not given to a computer voice without the owner's decision.
- The Urdu and Arabic text of the Explain windows: they are read on the screen only.

## Making the voice say the endings

The voice often drops or changes a final vowel (مُسْلِمَةٍ came out as "muslimatun"), which teaches the wrong thing. What worked:

1. Start with `[slowly, clearly, pronouncing every ending]`, end each item with a full stop, put `[long pause]` between items, and keep a list under about 30 items.
2. Write the ending out: `كِتَابُونْ`, `مُسْلِمَتِينْ`, `لَاعِبَانْ`, `لَاعِبَيْ نِي`, or Latin letters (`muhandisaa-tin`).
3. Written that way the vowel comes out twice as long (0.30 s, not 0.16 s), so "a player" sounds like "players". Shorten it afterwards (`check/short.py`, needs the Python package pedalboard).
4. Check the finished files by sound, not by the spelling sent: `check/al.py` cuts a recording at its pauses and matches the pieces by their sounds; `check/ph.py` prints the sounds of a clip. The recogniser hears "-ayni" as "-ani"; the pitch of the vowel tells them apart (above 2,250 Hz for -ayni).

## Offline

`offline-files.json` has three lists. `core` and `media` are saved on every visitor's device by themselves (`sw.js`). `more` (the lesson explanations and most single words, about 48 MB) is saved only when the visitor presses "Save all recordings" on the home page, so nobody's data is used without asking. Add a new recording to `media` or `more`.
