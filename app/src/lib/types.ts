// The shape of the content the app downloads (made by tools/export-content.mjs in the repository root).

export type Word = {
  /** the word as written in the sentence, with any punctuation */
  w: string;
  /** the word without punctuation, used to look it up */
  key: string;
  en: string | null;
  ur: string | null;
  /** how to say it, in Latin letters */
  tr: string | null;
  root: string | null;
  /** what the word is doing in this sentence, e.g. "noun · subject" */
  form: string | null;
  /** dictionary form and its meaning */
  base: string | null;
  baseEn: string | null;
  /** why the word looks like this here */
  note: string | null;
  /** recorded single-word pronunciation path, e.g. "audio/w/012.mp3" */
  audio?: string | null;
};

export type Line = { t: number; ar: string; en: string; ur: string | null; words: Word[] };

export type Pin = { x: number; y: number; ar: string; en: string };

export type Scene = { image: string; alt: string; width: number; height: number; pins: Pin[]; fromLine: number };

export type Question = {
  ar: string;
  words: Word[];
  clip: string;
  from: number;
  to: number;
  options: string[];
  /** index into options */
  answer: number;
  explain: string;
};

export type Story = {
  id: number;
  title: string;
  titleAr: string;
  intro: string;
  audio: string;
  audioUr?: string | null;
  urTimes?: number[];
  lines: Line[];
  scenes: Scene[];
  vocab: { ar: string; en: string }[];
  questions: Question[];
  sayIt: string;
};

export type StoryCard = {
  id: number;
  title: string;
  titleAr: string;
  teaser: string;
  level: string;
  lines: number;
  questions: number;
  seconds: number;
  cover: string | null;
  free: boolean;
  files: string[];
};

export type ContentIndex = { version: number; generated: string; base: string; stories: StoryCard[] };
