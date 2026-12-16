# Khadeejah Learns Arabic — Android app

A separate Expo (React Native) app. It reads the same stories as the website, from `content/` in this repository.
Read the Islamic guidelines in `../CLAUDE.md` before adding anything.

## Where the stories come from

- `tools/export-content.mjs` (run `node tools/export-content.mjs` in the repository root after a story changes)
  turns the story pages into `content/index.json` and `content/stories/N.json`.
- The app downloads them from `https://raw.githubusercontent.com/myasirdotin/arabic/master/` (or the address in
  `EXPO_PUBLIC_CONTENT_BASE`) and keeps a copy on the phone. Stories 1 and 2 are also built into the app
  (`app/content/`), so it works the first time with no internet.
- Pictures and audio are downloaded once and kept ("Save offline" downloads a whole story).

## Run it

```
cd app
npm install
npx expo start          # then press a for Android, or w for the browser
```

No Expo account is needed. To build the Android app on your own PC, as with Learn with Khadeejah:

```
npx expo prebuild -p android
npx expo run:android --variant release
```

Signing keys stay on your PC (never in this repository).

## What is in it

- Home, Stories, My words (review with spaced repetition) and Settings tabs.
- Story screen: Read (whole story, auto-scrolls) or Focus (one sentence at a time), tap any word for its
  pronunciation, English, Urdu, root and role, save words, repeat a sentence 2×/3×/∞, wait so the learner can say
  it, slower speed, meaning under every word, record yourself and compare with the narrator.
- Questions after each story, with the question read aloud.
- Light and dark, four Arabic sizes.

Still to do: payment (₹200 monthly/yearly through Google Play, reusing the Learn with Khadeejah billing module),
premium stories outside this public repository, app icon and store listing.
