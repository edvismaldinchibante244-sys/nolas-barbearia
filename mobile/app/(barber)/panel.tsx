import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, Photo, Divider } from '../../components/ui';
import { api, getUser, clearSession } from '../../services/api';

const MENU = [
  { i: 'calendar-month-outline', t: 'Minha Agenda', go: '/(barber)/agenda' },
  { i: 'account-group-outline', t: 'Meus Clientes', go: '/(barber)/clients' },
  { i: 'cash-multiple', t: 'Comissões', go: '/(barber)/commissions' },
  { i: 'account-outline', t: 'Perfil', go: null },
];

export default function BarberPanel() {
  const [u, setU] = useState<any>(null);
  const [me, setMe] = useState<any>(null);

  useEffect(() => {
    getUser().then((usr) => {
      setU(usr);
      api.get('/barbers').then((r) => setMe(r.data.find((b: any) => b.userId === usr?.id))).catch(() => {});
    });
  }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.ink }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={{ paddingTop: 56, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={() => router.replace('/')} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
        </Pressable>
        <Title size={19}>Painel do Barbeiro</Title>
      </View>

      <View style={{ alignItems: 'center', marginTop: 26 }}>
        <View style={{ padding: 3, borderRadius: 58, borderWidth: 1.5, borderColor: 'rgba(212,175,55,.5)' }}>
          <Photo uri={u?.avatarUrl} radius={50} style={{ width: 100, height: 100 }} fallbackIcon="account" />
        </View>
        <Title size={22} style={{ marginTop: 14 }}>{u?.name || '—'}</Title>
        <Muted size={12} style={{ marginTop: 3 }}>{me?.specialty || me?.title || 'Barbeiro Profissional'}</Muted>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 7 }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: C.ok }} />
          <Body size={11} style={{ color: C.ok }}>Online</Body>
        </View>
      </View>

      {/* métricas rápidas */}
      <View style={{ marginHorizontal: 20, marginTop: 22 }}>
        <Card style={{ flexDirection: 'row' }}>
          {[[me?.rating?.toFixed(1) ?? '5.0', 'Avaliação'], [String(me?.reviewsCount ?? 0), 'Avaliações'], [(me?.commissionPct ?? 30) + '%', 'Comissão']].map(([v, k], i) => (
            <View key={k} style={{ flex: 1, alignItems: 'center', borderLeftWidth: i ? 1 : 0, borderLeftColor: C.line }}>
              <Body style={{ fontFamily: DISPLAY, fontSize: 20, color: C.gold, fontWeight: '700' }}>{v}</Body>
              <Muted size={10} style={{ marginTop: 3 }}>{k}</Muted>
            </View>
          ))}
        </Card>
      </View>

      <View style={{ marginHorizontal: 20, marginTop: 14 }}>
        <Card style={{ padding: 0 }}>
          {MENU.map((m, i) => (
            <Pressable key={m.t} onPress={() => m.go ? router.push(m.go as any) : Alert.alert(m.t, 'Disponível em breve.')}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderBottomWidth: i < MENU.length - 1 ? 1 : 0, borderBottomColor: C.line, backgroundColor: pressed ? 'rgba(255,255,255,.03)' : 'transparent' })}>
              <MaterialCommunityIcons name={m.i as any} size={19} color={C.gold} />
              <Body size={14} style={{ flex: 1 }}>{m.t}</Body>
              <MaterialCommunityIcons name="chevron-right" size={19} color={C.muted} />
            </Pressable>
          ))}
        </Card>
      </View>

      <View style={{ marginHorizontal: 20, marginTop: 12 }}>
        <Pressable onPress={async () => { await clearSession(); router.replace('/'); }}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <MaterialCommunityIcons name="logout" size={19} color={C.bad} />
            <Body size={14} style={{ flex: 1, color: C.bad }}>Sair</Body>
          </Card>
        </Pressable>
      </View>

      <View style={{ alignItems: 'center', marginTop: 32, paddingHorizontal: 40 }}>
        <Muted size={13} style={{ fontFamily: DISPLAY, fontStyle: 'italic', textAlign: 'center', color: 'rgba(244,241,234,.45)' }}>
          "Excelência em cada detalhe."
        </Muted>
        <MaterialCommunityIcons name="crown" size={14} color={C.gold} style={{ marginTop: 8 }} />
      </View>
      <Divider style={{ marginHorizontal: 60, marginTop: 24 }} />
    </ScrollView>
  );
}
