import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY, R, GOLD_GRAD } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, Photo, Divider } from '../../components/ui';
import { api, getUser, clearSession } from '../../services/api';

const MENU = [
  { i: 'history', t: 'Meu Histórico', go: '/(client)/history' },
  { i: 'star-outline', t: 'Minhas Avaliações', go: null },
  { i: 'heart-outline', t: 'Meus Favoritos', go: null },
  { i: 'bell-outline', t: 'Notificações', go: null, badge: 3 },
  { i: 'pencil-outline', t: 'Editar Perfil', go: null },
];

export default function Profile() {
  const [u, setU] = useState<any>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    getUser().then(setU);
    api.get('/users/me').then((r) => setU(r.data)).catch(() => {});
    api.get('/bookings/me').then((r) => setCount(r.data?.length || 0)).catch(() => {});
  }, []);

  const since = u?.createdAt ? Math.max(0, new Date().getFullYear() - new Date(u.createdAt).getFullYear()) : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.ink }} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* topo */}
      <View style={{ paddingTop: 56, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
        </Pressable>
        <Title size={18}>Meu Perfil</Title>
        <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="cog-outline" size={19} color={C.muted} />
        </View>
      </View>

      {/* cartão de identidade */}
      <View style={{ alignItems: 'center', marginTop: 24 }}>
        <View style={{ padding: 3, borderRadius: 60, borderWidth: 1.5, borderColor: 'rgba(212,175,55,.5)' }}>
          <Photo uri={u?.avatarUrl} radius={52} style={{ width: 104, height: 104 }} fallbackIcon="account" />
        </View>
        <Title size={23} style={{ marginTop: 14 }}>{u?.name || '—'}</Title>
        {u?.isVip
          ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 }}>
              <MaterialCommunityIcons name="crown" size={13} color={C.gold} /><Gold size={12}>Cliente VIP</Gold>
              <MaterialCommunityIcons name="crown" size={13} color={C.gold} />
            </View>
          : <Muted size={12} style={{ marginTop: 5 }}>Cliente</Muted>}
      </View>

      {/* estatísticas */}
      <View style={{ marginHorizontal: 20, marginTop: 20 }}>
        <Card style={{ flexDirection: 'row' }}>
          {[[String(count), 'Marcações'], [(u?.loyaltyPoints ?? 0) + '', 'Pontos'], [since + (since === 1 ? ' ano' : ' anos'), 'Conosco']].map(([v, k], i) => (
            <View key={k} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? 1 : 0, borderLeftColor: C.line }}>
              <Body style={{ fontFamily: DISPLAY, fontSize: 20, color: C.gold, fontWeight: '700' }}>{v}</Body>
              <Muted size={10} style={{ marginTop: 3 }}>{k}</Muted>
            </View>
          ))}
        </Card>
      </View>

      {/* menu */}
      <View style={{ marginHorizontal: 20, marginTop: 14 }}>
        <Card style={{ padding: 0 }}>
          {MENU.map((m, i) => (
            <Pressable key={m.t} onPress={() => m.go ? router.push(m.go as any) : Alert.alert(m.t, 'Disponível em breve.')}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderBottomWidth: i < MENU.length - 1 ? 1 : 0, borderBottomColor: C.line, backgroundColor: pressed ? 'rgba(255,255,255,.03)' : 'transparent' })}>
              <MaterialCommunityIcons name={m.i as any} size={19} color={C.gold} />
              <Body size={14} style={{ flex: 1 }}>{m.t}</Body>
              {m.badge ? <View style={{ backgroundColor: C.bad, borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
                <Body size={11} style={{ color: '#fff', fontWeight: '700' }}>{m.badge}</Body></View> : null}
              <MaterialCommunityIcons name="chevron-right" size={19} color={C.muted} />
            </Pressable>
          ))}
        </Card>
      </View>

      {/* sair */}
      <View style={{ marginHorizontal: 20, marginTop: 12 }}>
        <Pressable onPress={async () => { await clearSession(); router.replace('/'); }}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <MaterialCommunityIcons name="logout" size={19} color={C.bad} />
            <Body size={14} style={{ flex: 1, color: C.bad }}>Sair</Body>
          </Card>
        </Pressable>
      </View>

      {/* cartão VIP */}
      <View style={{ marginHorizontal: 20, marginTop: 18 }}>
        <LinearGradient colors={['rgba(212,175,55,.18)', 'rgba(212,175,55,.04)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ borderRadius: R.lg, borderWidth: 1, borderColor: 'rgba(212,175,55,.45)', padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <LinearGradient colors={GOLD_GRAD as any} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="crown" size={22} color={C.ink} />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Body size={14} style={{ fontWeight: '700' }}>Cliente VIP</Body>
            <Muted size={11} style={{ marginTop: 2 }}>Desfrute de vantagens exclusivas</Muted>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={20} color={C.gold} />
        </LinearGradient>
      </View>

      <Divider style={{ marginHorizontal: 50, marginTop: 28 }} />
    </ScrollView>
  );
}
