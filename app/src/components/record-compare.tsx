// Say it yourself: record your voice for the sentence on screen, then hear yours and the narrator's one after the
// other. Recordings stay on the phone and are only kept until the story is closed.
import { Ionicons } from '@expo/vector-icons';
import { createAudioPlayer, RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState, type AudioPlayer } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { T } from '@/components/ui';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function RecordCompare({ lineKey, onNarrator, beforeRecord }: { lineKey: string; onNarrator: () => void; beforeRecord: () => void }) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const rec = useAudioRecorderState(recorder, 200);
  const takes = useRef(new Map<string, string>());
  const [mine, setMine] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const playerRef = useRef<AudioPlayer | null>(null);
  const recordingRef = useRef(false);

  useEffect(() => { setMine(takes.current.get(lineKey) ?? null); setMsg(''); }, [lineKey]);
  useEffect(() => () => {
    playerRef.current?.remove();
    if (recordingRef.current) {
      recordingRef.current = false;
      void recorder.stop().catch(() => {});
      void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false }).catch(() => {});
    }
  }, [recorder]);

  async function start() {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) { setMsg('Allow the microphone in your phone settings to record.'); return; }
      beforeRecord();
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false });
      await recorder.prepareToRecordAsync();
      recorder.record();
      recordingRef.current = true;
      setMsg('');
    } catch {
      recordingRef.current = false;
      void setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false }).catch(() => {});
      setMsg('Recording could not start on this phone.');
    }
  }

  async function finish() {
    try {
      recordingRef.current = false;
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true, interruptionMode: 'duckOthers', shouldPlayInBackground: false });
      if (recorder.uri) { takes.current.set(lineKey, recorder.uri); setMine(recorder.uri); }
    } catch { setMsg('The recording could not be saved.'); }
  }

  function playMine() {
    if (!mine) return;
    playerRef.current?.remove();
    const p = createAudioPlayer({ uri: mine });
    playerRef.current = p;
    p.play();
  }

  return (
    <View style={{ gap: Spacing.sm }}>
      <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
        {rec.isRecording
          ? <RecButton icon="stop" label={`Stop · ${Math.floor((rec.durationMillis ?? 0) / 1000)}s`} onPress={() => void finish()} on />
          : <RecButton icon="mic" label={mine ? 'Record again' : 'Record myself'} onPress={() => void start()} />}
        <RecButton icon="person" label="Narrator" onPress={onNarrator} />
        {mine ? <RecButton icon="play" label="My voice" onPress={playMine} /> : null}
      </View>
      {msg ? <T kind="muted">{msg}</T> : null}
    </View>
  );
}

function RecButton({ icon, label, onPress, on }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; on?: boolean }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [{ flex: 1, minHeight: 52, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', gap: 2,
        backgroundColor: on ? c.bad : c.cardAlt, borderWidth: 1, borderColor: on ? c.bad : c.line }, pressed && { opacity: 0.8 }]}>
      <Ionicons name={icon} size={20} color={on ? '#fff' : c.brand} />
      <Text style={{ fontFamily: Fonts.uiBold, fontSize: 12, color: on ? '#fff' : c.text }}>{label}</Text>
    </Pressable>
  );
}
