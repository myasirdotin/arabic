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

/** One word of a root family (content/roots.json): its dictionary form, meaning and the stories it is in. */
export type RootWord = { ar: string; en: string; stories: number[] };
export type RootFamilies = Record<string, RootWord[]>;

// ---- Umrah & Hajj phrasebook (content/phrasebook.json) ----

export type Phrase = {
  who: 'hear' | 'say';
  ar: string;
  en: string;
  ur: string;
  tr: string;
  story: number;
  audio: string;
  from: number;
  to: number | null;
};

export type PhraseTopic = {
  id: string;
  title: string;
  icon: string;
  story: number;
  storyTitle: string;
  phrases: Phrase[];
};

export type PhrasebookData = { version: number; topics: PhraseTopic[] };

// ---- Grammar lessons & Practice tools (made by tools/export-course.mjs) ----

export type InlineSeg = { t: 'text' | 'ar' | 'tr' | 'hl' | 'b' | 'em'; v: string };
export type InlineContent = string | InlineSeg[];

export type QuizQuestion = {
  q: InlineContent;
  options: InlineContent[];
  answer: number;
  explain: InlineContent;
  clip?: string;
  from?: number;
  to?: number;
};

export type LessonBlock =
  | { type: 'h2' | 'h3'; text: string }
  | { type: 'p'; text: InlineContent }
  | { type: 'list'; ordered: boolean; items: InlineContent[] }
  | { type: 'table'; head: string[]; rows: InlineContent[][] }
  | { type: 'vocab'; items: { ar: string; tr: string; en: string }[] }
  | { type: 'examples'; items: { ar: string; tr: string; en: string; why: string }[] }
  | { type: 'quiz'; questions: QuizQuestion[] }
  | { type: 'reveal'; title: string; body: LessonBlock[] }
  | { type: 'box'; kind: 'goals' | 'note' | 'tip' | 'warn' | 'summary' | 'resources'; blocks: LessonBlock[] };

export type LessonPart = { name: string; blurb: string; from: number; to: number };

export type Lesson = {
  n: number;
  file: string;
  title: string;
  ar: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'practice';
  desc: string;
  lead: string;
  part: number;
  quizCount: number;
  blocks: LessonBlock[];
};

export type LessonsData = { version: number; generated: string; parts: LessonPart[]; lessons: Lesson[] };

export type DialogueLine = { audio: string; who: string; ar: string; en: string };
export type ListenClip = { id: number; title: string; desc: string; level: string; lines: DialogueLine[]; questions: QuizQuestion[] };

export type SpeakItem = {
  kind: 'repeat' | 'answer' | 'translate' | 'change';
  ar?: string;
  en: string;
  accept?: string[];
  model?: string;
  note: string;
  free?: boolean;
};

export type LevelSection = { key: string; name: string; questions: QuizQuestion[] };

export type VerbEntry = {
  arabic: string;
  root: string;
  meaning_en: string;
  meaning_ar: string;
  meaning_ur: string;
  type: string;
  past: (string | null)[];
  present: (string | null)[];
  imperative: (string | null)[];
  rule?: string;
};

export type NounEntry = {
  arabic: string;
  translation: { en: string; ur: string };
  gender: string;
  conjugations: Record<string, Record<string, string>>;
};

export type PracticeData = {
  version: number;
  generated: string;
  listen: ListenClip[];
  speak: Record<'beginner' | 'elementary' | 'intermediate', SpeakItem[]>;
  levelTest: { sections: LevelSection[]; dialogues: DialogueLine[]; advice: Record<string, string> };
  pronouns: string[];
  verbRules: Record<string, string>;
  verbs: VerbEntry[];
  nouns: NounEntry[];
};
