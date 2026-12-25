// Everything the learner chooses or earns, kept on the phone: settings, saved words and story progress.
// One small store; screens read it with useStore() and change it with the functions below.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

export type After = 'go' | 'gap' | 'stop';

export const ARABIC_SIZES = [
  { value: 0.85, label: 'Small' },
  { value: 1, label: 'Normal' },
  { value: 1.2, label: 'Large' },
  { value: 1.45, label: 'Huge' },
];

export type Settings = {
  showEn: boolean;
  showUr: boolean;
  /** play the Urdu voice reading each sentence's meaning after the Arabic */
  urVoice: boolean;
  /** show each word's meaning under it */
  showWords: boolean;
  /** light up each word as it is read */
  karaoke: boolean;
  /** how many times each sentence plays; 0 = until stopped */
  rep: number;
  /** after each sentence: carry on, wait so the learner can say it, or stop */
  after: After;
  slow: boolean;
  /** 'system' follows the phone */
  theme: 'system' | 'light' | 'dark';
  arabicSize: number;
};

/** A saved word and where it is in the review: box 0 (new) to 5 (well known). */
export type SavedWord = {
  ar: string;
  en: string;
  ur: string | null;
  tr: string | null;
  root: string | null;
  audio?: string | null;
  /** the sentence it came from */
  example: { ar: string; en: string; story: number } | null;
  box: number;
  /** when it is next due, in ms since 1970 */
  due: number;
  added: number;
  seen: number;
  wrong: number;
};

export type StoryProgress = { best: number; of: number; readAt: number };

export type LessonProgress = { done: boolean; quizBest?: number; quizOf?: number; doneAt?: number };

export type LevelResult = {
  level: string;
  label: string;
  start: number;
  score: number;
  total: number;
  weak: string[];
  date: string;
};

export type AppState = {
  settings: Settings;
  words: Record<string, SavedWord>;
  progress: Record<number, StoryProgress>;
  lessonsDone: Record<number, LessonProgress>;
  levelResult: LevelResult | null;
  savedPhrases: string[];
  /** days the learner practised, as local yyyy-mm-dd */
  days: string[];
};

export const DEFAULT_SETTINGS: Settings = {
  showEn: true, showUr: true, urVoice: false, showWords: false, karaoke: true,
  rep: 1, after: 'go', slow: false, theme: 'system', arabicSize: 1,
};

const KEY = 'arabic-app-v1';
let state: AppState = { settings: DEFAULT_SETTINGS, words: {}, progress: {}, lessonsDone: {}, levelResult: null, savedPhrases: [], days: [] };
let loaded = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
  void AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

export async function loadStore(): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<AppState>;
      state = {
        settings: { ...DEFAULT_SETTINGS, ...(s.settings || {}) },
        words: s.words || {},
        progress: s.progress || {},
        lessonsDone: s.lessonsDone || {},
        levelResult: s.levelResult || null,
        savedPhrases: s.savedPhrases || [],
        days: s.days || [],
      };
    }
  } catch { /* start fresh */ }
  loaded = true;
  listeners.forEach((l) => l());
}

export const isLoaded = () => loaded;

export function useStore<T>(pick: (s: AppState) => T): T {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => pick(state),
    () => pick(state),
  );
}

export const getState = () => state;

export function setSettings(patch: Partial<Settings>) {
  state = { ...state, settings: { ...state.settings, ...patch } };
  emit();
}

function localDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const today = () => localDayKey(new Date());

export function markPractised() {
  const d = today();
  if (state.days.includes(d)) return;
  state = { ...state, days: [...state.days.slice(-400), d] };
  emit();
}

/** Days in a row up to today (or yesterday, so the streak is not lost before today's practice). */
export function streak(days: string[]): number {
  const set = new Set(days);
  const day = new Date();
  if (!set.has(localDayKey(day))) day.setDate(day.getDate() - 1);
  let n = 0;
  while (set.has(localDayKey(day))) { n++; day.setDate(day.getDate() - 1); }
  return n;
}

// ---- saved words and their review ----

/** Days until a word comes back, by box: a wrong answer sends it back to box 0. */
const GAP_DAYS = [0, 1, 3, 7, 16, 35];
const DAY = 24 * 60 * 60 * 1000;

export function toggleWord(w: Omit<SavedWord, 'box' | 'due' | 'added' | 'seen' | 'wrong'>): boolean {
  const words = { ...state.words };
  let on: boolean;
  if (words[w.ar]) { delete words[w.ar]; on = false; }
  else { words[w.ar] = { ...w, box: 0, due: Date.now(), added: Date.now(), seen: 0, wrong: 0 }; on = true; }
  state = { ...state, words };
  emit();
  return on;
}

export function restoreWord(word: SavedWord) {
  state = { ...state, words: { ...state.words, [word.ar]: word } };
  emit();
}

export function reviewWord(ar: string, knew: boolean) {
  const w = state.words[ar];
  if (!w) return;
  const box = knew ? Math.min(5, w.box + 1) : 0;
  // a word the learner got wrong is scheduled for 10 minutes later (and re-queued in the current review session)
  const due = Date.now() + (knew ? GAP_DAYS[box] * DAY : 10 * 60 * 1000);
  state = { ...state, words: { ...state.words, [ar]: { ...w, box, due, seen: w.seen + 1, wrong: w.wrong + (knew ? 0 : 1) } } };
  emit();
  markPractised();
}

export function dueWords(words: Record<string, SavedWord>, now = Date.now()): SavedWord[] {
  // hardest first: most often wrong, then the lowest box
  return Object.values(words).filter((w) => w.due <= now).sort((a, b) => b.wrong - a.wrong || a.box - b.box || a.due - b.due);
}

export function saveQuizScore(story: number, score: number, of: number) {
  const prev = state.progress[story];
  state = { ...state, progress: { ...state.progress, [story]: { best: Math.max(score, prev?.best ?? 0), of, readAt: Date.now() } } };
  emit();
  markPractised();
}

// ---- grammar lessons & level test ----

export function toggleLessonDone(n: number) {
  const prev = state.lessonsDone[n];
  const done = !prev?.done;
  state = {
    ...state,
    lessonsDone: { ...state.lessonsDone, [n]: { ...prev, done, doneAt: done ? Date.now() : undefined } },
  };
  emit();
  if (done) markPractised();
}

export function saveLessonQuiz(n: number, score: number, of: number) {
  const prev = state.lessonsDone[n];
  const best = Math.max(score, prev?.quizBest ?? 0);
  state = {
    ...state,
    lessonsDone: { ...state.lessonsDone, [n]: { ...prev, done: true, quizBest: best, quizOf: of, doneAt: Date.now() } },
  };
  emit();
  markPractised();
}

export function saveLevelResult(result: Omit<LevelResult, 'date'>) {
  state = { ...state, levelResult: { ...result, date: today() } };
  emit();
  markPractised();
}

export function nextLessonNumber(lessonsDone: Record<number, LessonProgress>, levelResult: LevelResult | null, total = 20): number {
  const start = levelResult?.start ?? 1;
  for (let i = start; i <= total; i++) if (!lessonsDone[i]?.done) return i;
  for (let i = 1; i <= total; i++) if (!lessonsDone[i]?.done) return i;
  return start;
}

export function toggleSavedPhrase(key: string) {
  const has = state.savedPhrases.includes(key);
  state = {
    ...state,
    savedPhrases: has ? state.savedPhrases.filter((k) => k !== key) : [...state.savedPhrases, key],
  };
  emit();
}
