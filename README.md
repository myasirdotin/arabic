# Arabic Lessons

A free, static Arabic grammar course: 20 lessons from nouns to full sentences with a placement test, listening practice and free in-browser speaking practice.

Live site: https://arabic-phi.vercel.app

## Pages

| Page | What it is |
|---|---|
| `index.html` | Home page and lesson catalogue |
| `contents.html` | All lessons, with search and level filter |
| `01_noun.html` … `20_review_test.html` | The lessons |
| `assess.html` | Placement test that sets the starting lesson |
| `listen.html` | Recorded conversations with questions (audio in `audio/`) |
| `js/gloss.js` | Tap an Arabic question to split it into words; tap a word for its meaning and to add it to the vocabulary game |
| `vocab.html` | Flip-card vocabulary game for story and lesson words not yet known (`js/vocab.js`, localStorage only) |
| `stories.html` | List of the stories |
| `story-1.html`–`story-5.html` | One narrated story per page, with a translation that can be hidden, word help and questions (audio `audio/s1.mp3`–`s5.mp3`) |
| `speak.html` | Free speaking drills using the browser's speech recognition (`js/speak.js`) |
| `quiz/` | Verb conjugation quiz |

## How it is built

Plain HTML, one stylesheet (`css/styles.css`) and one script (`js/site.js`). No build step.

`js/site.js` holds the lesson list and adds the top bar, sidebar, progress tracking, quizzes and audio players to every page. To add a lesson, create the HTML file following an existing lesson and add an entry to the `LESSONS` array.

Progress, quiz scores and the placement result are stored in the visitor's browser only.

## Deploying

Vercel deploys the `master` branch.
