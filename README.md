# Arabic Lessons

> **Islamic guidelines come first.** Everything on this site must agree with Islamic fundamentals: no haram content in text, pictures or audio. See [CLAUDE.md](CLAUDE.md) for the full checklist used before anything is added.

A free, static Arabic grammar course: 20 lessons from nouns to full sentences with a placement test, listening practice and free in-browser speaking practice.

Live site: https://khadeejahlearnsarabic.vercel.app

## Pages

| Page | What it is |
|---|---|
| `index.html` | Home page and lesson catalogue |
| `contents.html` | All lessons, with search and level filter |
| `01_noun.html` … `20_review_test.html` | The lessons |
| `noun-cheat-sheet.html` | The noun (lessons 1 to 5) in one place, opened from the end of lesson 5 and from the lesson lists; prints to paper or PDF. Listed as `extra` on its part in `PARTS` (`js/site.js`) |
| `noun-story.html` | A short story that practises the four noun properties together, after the cheat sheet. It opens with an animated cartoon drawn in `js/noun-cartoon.js`. Listed as `story` on its part in `PARTS` (`js/site.js`) |
| `verbs.html` | Verb page: a beginner game that matches verb and pronoun with hints, then practice and a test (`js/verbs.js`) |
| `js/explain-voice.js` | Reads the explanation of a wrong answer aloud in the games, from the teacher's recordings listed in `js/explain-audio.js` (`audio/x/`); the device voice is only a fallback |
| `js/explain/` | The Explain window of each lesson part in English, Urdu and Arabic; the English has a recording (Listen button). Recordings and how to make more: `tools/voice/README.md` |
| `join-game.html` | Joining game: endings, then sentences from the stories with their recordings (`js/join-game.js`) |
| `noun-game.html` | Tap game for the four noun properties and the pronouns (`js/noun-game.js`); missed words come back until they are right |
| `assess.html` | Placement test that sets the starting lesson |
| `listen.html` | Recorded conversations with questions (audio in `audio/`) |
| `js/gloss.js` | Tap an Arabic question to split it into words; tap a word for its meaning and to add it to the vocabulary game |
| `vocab.html` | Flip-card vocabulary game for story and lesson words not yet known (`js/vocab.js`, localStorage only) |
| `stories.html` | List of the stories |
| `story-1.html`–`story-13.html` | One narrated story per page with labelled pictures (stories 7 to 13, the conversations for pilgrims, show everyday scenes only, never the holy places), English and Urdu translations (each can be hidden), tap-a-word meanings (`js/story-words.js`: Urdu, root, pronunciation, form), Book/List/Cards/Stories views, sentence repeat, an optional Urdu voice that reads the Urdu meaning after each Arabic sentence (story settings ⚙; recordings `audio/u1.mp3`–`u13.mp3`, sentence start times in `data-ur-t`) and questions (audio `audio/s1.mp3`–`s13.mp3`), plus a “Download video” button (`video/s1.mp4`–`s13.mp4`: one frame per sentence over the story's recording, rebuilt with `node tools/make-videos.mjs` after a story changes; needs Playwright and ffmpeg) |
| `speak.html` | Free speaking drills using the browser's speech recognition (`js/speak.js`) |
| `quiz/` | Verb conjugation quiz |

## How it is built

Plain HTML, one stylesheet (`css/styles.css`) and one script (`js/site.js`). No build step.

`js/site.js` holds the lesson list and adds the top bar, sidebar, progress tracking, quizzes and audio players to every page. To add a lesson, create the HTML file following an existing lesson and add an entry to the `LESSONS` array.

Progress, quiz scores and the placement result are stored in the visitor's browser only.

## Deploying

Vercel deploys the `master` branch.
