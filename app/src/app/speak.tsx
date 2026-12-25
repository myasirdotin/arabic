// Native Speaking practice: Beginner, Elementary, and Intermediate prompts with model answers and voice recording.
import { Ionicons } from '@expo/vector-icons';
import { createAudioPlayer, RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState, type AudioPlayer } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Ar, Button, Card, Chip, Segments, T } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { PRACTICE_DATA } from '@/lib/course';
import { markPractised } from '@/lib/store';

type Level = 'beginner' | 'elementary' | 'intermediate';
const KIND_LABEL: Record<string, string> = {
  repeat: 'Say it aloud',
  answer: 'Reply in Arabic',
  translate: 'Say in Arabic',
  change: 'Transform sentence',
};

export default function SpeakScreen() {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const [level, setLevel] = useState<Level>('beginner');
  const [idx, setIdx] = useState(0);
  const [showModel, setShowModel] = useState(false);
  const [mine, setMine] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const rec = useAudioRecorderState(recorder, 200);
  const playerRef = useRef<AudioPlayer | null>(null);
  const recordingRef = useRef(false);

  const items = PRACTICE_DATA.speak[level] ?? [];
  const item = items[idx] ?? items[0];

  useEffect(() => () => {
    playerRef.current?.remove();
    if (recordingRef.current) {
      recordingRef.current = false;
      void recorder.stop().catch(() => {});
      void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false }).catch(() => {});
    }
  }, [recorder]);

  const changeLevel = (lv: Level) => {
    setLevel(lv);
    setIdx(0);
    setShowModel(false);
    setMine(null);
    setMsg('');
  };

  const go = (d: number) => {
    setIdx((i) => Math.max(0, Math.min(items.length - 1, i + d)));
    setShowModel(false);
    setMine(null);
    setMsg('');
  };

  const startRec = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) { setMsg('Allow microphone access in phone settings to record.'); return; }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false });
      await recorder.prepareToRecordAsync();
      recorder.record();
      recordingRef.current = true;
      setMsg('');
      markPractised();
    } catch {
      recordingRef.current = false;
      setMsg('Recording could not start on this phone.');
    }
  };

  const stopRec = async () => {
    try {
      recordingRef.current = false;
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false });
      if (recorder.uri) setMine(recorder.uri);
    } catch {
      setMsg('Recording could not be saved.');
    }
  };

  const playMine = () => {
    if (!mine) return;
    playerRef.current?.remove();
    const p = createAudioPlayer({ uri: mine });
    playerRef.current = p;
    p.play();
  };

  if (!item) return null;
  const modelText = item.model || item.accept?.[0] || '';

  return (
    <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: Math.max(insets.bottom, Spacing.xl), gap: Spacing.md, maxWidth: MaxContentWidth, width: '100%', alignSelf: 'center' }}>
      <Segments<Level>
        value={level}
        onChange={changeLevel}
        options={[
          { value: 'beginner', label: 'Beginner' },
          { value: 'elementary', label: 'Elementary' },
          { value: 'intermediate', label: 'Intermediate' },
        ]}
      />

      <T kind="label">Prompt {idx + 1} of {items.length}</T>

      <Card style={{ gap: Spacing.md, paddingVertical: Spacing.xl }}>
        <Chip label={KIND_LABEL[item.kind] ?? 'Speak'} />
        {item.ar ? <Ar size={30} style={{ color: c.brand, textAlign: 'center' }}>{item.ar}</Ar> : null}
        <T kind="h2" style={{ textAlign: 'center' }}>{item.en}</T>

        <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
          {rec.isRecording ? (
            <Button label={`Stop (${Math.floor((rec.durationMillis ?? 0) / 1000)}s)`} icon={<Ionicons name="stop" size={18} color="#fff" />} onPress={() => void stopRec()} style={{ flex: 1, backgroundColor: c.bad }} />
          ) : (
            <Button label={mine ? 'Record again' : 'Record myself'} icon={<Ionicons name="mic" size={18} color={c.onBrand} />} onPress={() => void startRec()} style={{ flex: 1 }} />
          )}
          {mine ? <Button kind="soft" label="Play mine" icon={<Ionicons name="play" size={18} color={c.brand} />} onPress={playMine} style={{ flex: 1 }} /> : null}
        </View>
        {msg ? <T kind="small" style={{ color: c.bad, textAlign: 'center' }}>{msg}</T> : null}
      </Card>

      <Button kind="soft" label={showModel ? 'Hide model answer' : 'Show model answer & grammar note'} onPress={() => setShowModel((s) => !s)} />

      {showModel ? (
        <Card style={{ gap: Spacing.sm, backgroundColor: c.cardAlt, borderColor: c.line, borderWidth: 1 }}>
          {modelText ? (
            <>
              <T kind="label">Model answer</T>
              <Ar size={26} style={{ color: c.brand }}>{modelText}</Ar>
            </>
          ) : null}
          {item.note ? (
            <View style={{ borderTopWidth: modelText ? 1 : 0, borderColor: c.line, paddingTop: modelText ? Spacing.sm : 0, gap: 2 }}>
              <T kind="label">Grammar note</T>
              <T kind="muted">{item.note}</T>
            </View>
          ) : null}
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xs }}>
        <Button kind="ghost" label="← Back" disabled={idx === 0} onPress={() => go(-1)} style={{ flex: 1 }} />
        <Button label="Next →" disabled={idx >= items.length - 1} onPress={() => go(1)} style={{ flex: 1, borderRadius: Radius.pill }} />
      </View>
    </ScrollView>
  );
}
