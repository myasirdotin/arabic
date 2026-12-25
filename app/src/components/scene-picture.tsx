// A story picture with its labels: each label sits on the thing it names, in Arabic with the English under it.
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mediaUri } from '@/lib/content';
import { useStore } from '@/lib/store';
import type { Scene } from '@/lib/types';

export function ScenePicture({ scene, compact }: { scene: Scene; compact?: boolean }) {
  const c = useTheme();
  const showEn = useStore((s) => s.settings.showEn);
  const [peek, setPeek] = useState(false); // tap the picture to show (or hide) the English on its labels
  const en = showEn !== peek;
  const pinBg = c.dark ? 'rgba(15,22,20,0.88)' : 'rgba(255,255,255,0.94)';
  const pinAr = c.dark ? '#eef2ef' : '#0a4735';
  const pinEn = c.dark ? '#b9c7c0' : '#44505c';
  const pinBorder = c.dark ? 'rgba(92,199,157,0.35)' : 'rgba(15,92,69,0.12)';
  return (
    <Pressable onPress={() => setPeek((p) => !p)} accessibilityLabel={scene.alt} accessibilityHint="Shows or hides the English on the labels">
      <View style={{ width: '100%', aspectRatio: scene.width / scene.height, borderRadius: Radius.lg, overflow: 'hidden', backgroundColor: c.cardAlt }}>
        <Image source={{ uri: mediaUri(scene.image) }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={200} accessible={false} />
        {scene.pins.map((p, i) => (
          <View
            key={i}
            pointerEvents="none"
            style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, transform: [{ translateX: '-50%' }, { translateY: '-50%' }],
              backgroundColor: pinBg, borderWidth: 1, borderColor: pinBorder, borderRadius: 12, paddingHorizontal: compact ? 7 : 10, paddingBottom: 3, alignItems: 'center',
              shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 3 }}>
            <Text style={{ fontFamily: Fonts.arabic, fontSize: compact ? 15 : 18, lineHeight: compact ? 27 : 32, color: pinAr }}>{p.ar}</Text>
            {en ? <Text style={{ fontFamily: Fonts.ui, fontSize: compact ? 9 : 11, lineHeight: 13, color: pinEn, marginTop: -4 }}>{p.en}</Text> : null}
          </View>
        ))}
      </View>
    </Pressable>
  );
}
