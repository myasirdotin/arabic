import { useCallback, useEffect, useState } from 'react';

import { cachedIndex, loadStory, refreshIndex } from './content';
import type { ContentIndex, Story } from './types';

/** The list of stories: the saved one at once, then the newest from the server. */
export function useIndex() {
  const [index, setIndex] = useState<ContentIndex | null>(null);
  const [online, setOnline] = useState<boolean | null>(null);
  const [refreshing, setRefreshing] = useState(true);
  const fetchIndex = useCallback(() => refreshIndex().then((r) => { setIndex(r.index); setOnline(r.online); setRefreshing(false); }), []);
  const refresh = useCallback(() => { setRefreshing(true); void fetchIndex(); }, [fetchIndex]);
  useEffect(() => {
    let live = true;
    void cachedIndex().then((i) => { if (live) setIndex((cur) => cur ?? i); });
    void fetchIndex();
    return () => { live = false; };
  }, [fetchIndex]);
  return { index, online, refreshing, refresh };
}

export function useStory(id: number) {
  const [story, setStory] = useState<Story | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    loadStory(id).then((s) => { if (live) setStory(s); }).catch(() => { if (live) setError('This story needs the internet the first time it is opened.'); });
    return () => { live = false; };
  }, [id, attempt]);
  return { story, error, retry: () => { setError(null); setAttempt((a) => a + 1); } };
}
