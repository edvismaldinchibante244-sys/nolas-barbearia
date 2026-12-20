import React, { useState } from 'react';
import { View, Text, Pressable, Image, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, GOLD_GRAD, DISPLAY, R, S } from '../constants/theme';

export const Title = ({ children, size = 26, style }: any) => (
  <Text style={[{ fontFamily: DISPLAY, color: C.cream, fontSize: size, fontWeight: '700' }, style]}>{children}</Text>
);
export const Gold = ({ children, size = 26, style }: any) => (
  <Text style={[{ fontFamily: DISPLAY, color: C.gold, fontSize: size, fontWeight: '700' }, style]}>{children}</Text>
);
export const Muted = ({ children, size = 13, style }: any) => (
  <Text style={[{ color: C.muted, fontSize: size }, style]}>{children}</Text>
);
export const Body = ({ children, size = 14, style }: any) => (
  <Text style={[{ color: C.cream, fontSize: size }, style]}>{children}</Text>
);

export function Card({ children, style, glow }: { children: React.ReactNode; style?: ViewStyle; glow?: boolean }) {
  return (
    <View style={[{
      backgroundColor: C.card, borderColor: glow ? 'rgba(212,175,55,.4)' : C.line, borderWidth: 1,
      borderRadius: R.lg, padding: S.lg,
    }, style]}>{children}</View>
  );
}

export function GoldButton({ label, onPress, icon, style, loading, disabled }: any) {
  return (
    <Pressable onPress={onPress} disabled={disabled || loading} style={({ pressed }) => [{ opacity: pressed || disabled ? 0.85 : 1, borderRadius: R.md }, style]}>
      <LinearGradient colors={GOLD_GRAD as any} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ borderRadius: R.md, paddingVertical: 15, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        {loading ? <ActivityIndicator color={C.ink} /> : <>
          {icon ? <MaterialCommunityIcons name={icon} size={18} color={C.ink} /> : null}
          <Text style={{ color: C.ink, fontWeight: '700', fontSize: 15 }}>{label}</Text>
        </>}
      </LinearGradient>
    </Pressable>
  );
}

export function GhostButton({ label, onPress, icon, style }: any) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [{
      borderColor: pressed ? C.gold : C.line, borderWidth: 1, borderRadius: R.md,
      paddingVertical: 14, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    }, style]}>
      {icon ? <MaterialCommunityIcons name={icon} size={18} color={C.gold} /> : null}
      <Text style={{ color: C.cream, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function IconBadge({ name, color = C.gold, bg = 'rgba(212,175,55,.12)', size = 44, icon = 20 }: any) {
  return (
    <View style={{ width: size, height: size, borderRadius: R.md, backgroundColor: bg, borderWidth: 1, borderColor: color + '33', alignItems: 'center', justifyContent: 'center' }}>
      <MaterialCommunityIcons name={name} size={icon} color={color} />
    </View>
  );
}

/** Foto com fallback elegante (sem imagem partida) */
export function Photo({ uri, style, fallbackIcon = 'crown', radius = R.md }: any) {
  const [err, setErr] = useState(false);
  if (!uri || err) {
    return (
      <View style={[{ backgroundColor: C.cardHi, borderRadius: radius, alignItems: 'center', justifyContent: 'center' }, style]}>
        <MaterialCommunityIcons name={fallbackIcon} size={22} color={'rgba(212,175,55,.5)'} />
      </View>
    );
  }
  return <Image source={{ uri }} onError={() => setErr(true)} style={[{ borderRadius: radius }, style]} resizeMode="cover" />;
}

export function Badge({ label, tone = 'gold' }: { label: string; tone?: 'gold' | 'ok' | 'warn' | 'bad' | 'muted' }) {
  const map: any = {
    gold: [C.gold, 'rgba(212,175,55,.12)'], ok: [C.ok, 'rgba(63,191,127,.12)'],
    warn: [C.warn, 'rgba(224,160,74,.12)'], bad: [C.bad, 'rgba(224,106,90,.12)'], muted: [C.muted, 'rgba(255,255,255,.06)'],
  };
  const [fg, bg] = map[tone];
  return (
    <View style={{ backgroundColor: bg, borderColor: fg + '33', borderWidth: 1, borderRadius: R.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color: fg, fontSize: 11, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

/** Divisor com losango — assinatura da marca */
export function Divider({ style }: any) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>
      <View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
      <MaterialCommunityIcons name="rhombus-outline" size={10} color={C.gold} />
      <View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
    </View>
  );
}

export function Brand({ small }: { small?: boolean }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <MaterialCommunityIcons name="crown" size={small ? 20 : 28} color={C.gold} />
      <Text style={{ fontFamily: DISPLAY, color: C.gold, fontSize: small ? 16 : 22, fontWeight: '700', letterSpacing: 3, marginTop: 2 }}>ROYAL CUT</Text>
      <Text style={{ color: C.muted, fontSize: small ? 7 : 9, letterSpacing: 6, marginTop: 2 }}>BARBERSHOP</Text>
    </View>
  );
}
