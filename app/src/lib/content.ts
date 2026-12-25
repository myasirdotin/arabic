// Content: the app fetches the stories from the server, keeps a copy on the phone and works offline after that.
// The first two stories come with the app, so it works on the very first open even without internet.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import bundledIndex from '../../content/index.json';
import bundledRoots from '../../content/roots.json';
import story1 from '../../content/story-1.json';
import story2 from '../../content/story-2.json';
import type { ContentIndex, RootFamilies, RootWord, Story } from './types';

const BUNDLED: Record<number, Story> = { 1: story1 as Story, 2: story2 as Story };

/** Where the content lives. Set EXPO_PUBLIC_CONTENT_BASE to move it (it must end with /). */
export const CONTENT_BASE: string = process.env.EXPO_PUBLIC_CONTENT_BASE || (bundledIndex as ContentIndex).base;

const K_INDEX = 'content:index';
const kStory = (id: number) => `content:story:${id}`;

async function getJson<T>(path: string): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15_000);
  try {
    const res = await fetch(CONTENT_BASE + path, { signal: ctl.signal, cache: 'no-store' });
    if (!res.ok) throw new Error(`The server answered ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/** The saved list of stories (or the one that came with the app). */
export async function cachedIndex(): Promise<ContentIndex> {
  const saved = await AsyncStorage.getItem(K_INDEX);
  if (saved) {
    try { return JSON.parse(saved) as ContentIndex; } catch { /* fall through to the bundled list */ }
  }
  return bundledIndex as ContentIndex;
}

/** The newest list from the server; falls back to the saved one when offline. */
export async function refreshIndex(): Promise<{ index: ContentIndex; online: boolean }> {
  try {
    const index = await getJson<ContentIndex>('content/index.json');
    if (!Array.isArray(index.stories)) throw new Error('bad list');
    await AsyncStorage.setItem(K_INDEX, JSON.stringify(index));
    return { index, online: true };
  } catch {
    return { index: await cachedIndex(), online: false };
  }
}

/** One story: from the phone if it is saved, otherwise from the server (and then saved). */
export async function loadStory(id: number): Promise<Story> {
  const saved = await AsyncStorage.getItem(kStory(id));
  if (saved) {
    try {
      const s = JSON.parse(saved) as Story;
      // look for a newer copy quietly; the saved one is shown straight away
      void getJson<Story>(`content/stories/${id}.json`).then((n) => AsyncStorage.setItem(kStory(id), JSON.stringify(n))).catch(() => {});
      return s;
    } catch { /* fetch again */ }
  }
  try {
    const s = await getJson<Story>(`content/stories/${id}.json`);
    await AsyncStorage.setItem(kStory(id), JSON.stringify(s));
    return s;
  } catch (e) {
    if (BUNDLED[id]) return BUNDLED[id];
    throw e;
  }
}

// ---- root families: the story words that share a root (ك ت ب → كِتَابٌ، كَتَبَ، مَكْتَبٌ) ----

const K_ROOTS = 'content:roots';
let roots: RootFamilies = bundledRoots as RootFamilies;
let rootsAsked = false;

/** The other story words built on this root, or null when there are none. Works offline from the copy in the app. */
export function rootFamily(root: string | null | undefined): RootWord[] | null {
  if (!rootsAsked) { rootsAsked = true; void refreshRoots(); }
  // a hamzah root letter is written ء or أ in the story data; the families are filed under ء
  return (root && roots[root.replace(/[أإآ]/g, 'ء')]) || null;
}

// the saved copy first, then a newer one from the server for the next time a word is opened
async function refreshRoots(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(K_ROOTS);
    if (saved) roots = JSON.parse(saved) as RootFamilies;
  } catch { /* keep the bundled list */ }
  try {
    const fresh = await getJson<RootFamilies>('content/roots.json');
    if (fresh && typeof fresh === 'object' && !Array.isArray(fresh)) { roots = fresh; await AsyncStorage.setItem(K_ROOTS, JSON.stringify(fresh)); }
  } catch { /* offline */ }
}

// ---- pictures and sound: played from the phone once downloaded, from the server until then ----

const isWeb = Platform.OS === 'web';
const mediaDir = () => new Directory(Paths.document, 'media');
const localFile = (path: string) => new File(mediaDir(), path.replace(/\//g, '_'));
const pending = new Map<string, Promise<void>>();

/** The address to show or play a file from. Starts a download in the background the first time. */
export function mediaUri(path: string): string {
  if (isWeb) return CONTENT_BASE + path;
  try {
    const f = localFile(path);
    if (f.exists && (f.size ?? 1) > 0) return f.uri;
  } catch { /* use the server */ }
  void downloadMedia(path).catch(() => {});
  return CONTENT_BASE + path;
}

export function downloadMedia(path: string): Promise<void> {
  if (isWeb) return Promise.resolve();
  const running = pending.get(path);
  if (running) return running;
  const job = (async () => {
    const dir = mediaDir();
    if (!dir.exists) dir.create({ intermediates: true });
    const f = localFile(path);
    if (f.exists && (f.size ?? 1) > 0) return;
    const saved = await File.downloadFileAsync(CONTENT_BASE + path, f, { idempotent: true });
    if (!saved.exists || (saved.size ?? 0) === 0) {
      try { if (f.exists) f.delete(); } catch { /* ignore cleanup error */ }
      throw new Error(`Could not save ${path}`);
    }
  })()
    .finally(() => pending.delete(path));
  pending.set(path, job);
  return job;
}

/** True when every file of the story is on the phone. */
export function isStoryOffline(files: string[]): boolean {
  if (isWeb) return false;
  try {
    return files.filter((p) => !p.endsWith('.json')).every((p) => {
      const f = localFile(p);
      return f.exists && (f.size ?? 1) > 0;
    });
  } catch {
    return false;
  }
}

/** Saves a whole story (text, sound and pictures) for offline use. Throws if any file fails to download. */
export async function saveStoryOffline(id: number, files: string[]): Promise<void> {
  await loadStory(id);
  const media = files.filter((p) => !p.endsWith('.json'));
  const results = await Promise.allSettled(media.map(downloadMedia));
  const failed = results.filter((r) => r.status === 'rejected').length;
  if (failed > 0) throw new Error(`${failed} file${failed === 1 ? '' : 's'} could not be downloaded.`);
}

/** Returns count and approximate byte size of cached offline media files. */
export function mediaCacheInfo(): { files: number; bytes: number } {
  if (isWeb) return { files: 0, bytes: 0 };
  try {
    const dir = mediaDir();
    if (!dir.exists) return { files: 0, bytes: 0 };
    const entries = dir.list();
    let files = 0, bytes = 0;
    for (const item of entries) {
      if (item instanceof File) { files++; bytes += item.size ?? 0; }
    }
    return { files, bytes };
  } catch {
    return { files: 0, bytes: 0 };
  }
}

/** Deletes downloaded pictures and audio to free space. Keeps saved words, settings and progress. */
export function clearMediaCache(): void {
  if (isWeb) return;
  try {
    const dir = mediaDir();
    if (dir.exists) dir.delete();
  } catch { /* ignore */ }
}
