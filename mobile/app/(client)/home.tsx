import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Dimensions, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY, R, S } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, GoldButton, Photo, IconBadge, Divider, Badge } from '../../components/ui';
import { api, getUser } from '../../services/api';

const { width } = Dimensions.get('window');

const FEATURES = [
  { i: 'diamond-stone', t: 'Qualidade\nPremium' },
  { i: 'lightning-bolt', t: 'Atendimento\nRápido' },
  { i: 'shield-check', t: 'Seguro e\nConfiável' },
  { i: 'star', t: 'Clientes\nSatisfeitos' },
];

export default function ClientHome() {
  const [user, setUser] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [cover, setCover] = useState<string | undefined>();
  const [next, setNext] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    getUser().then(setUser);
    api.get('/services').then((r) => setServices(r.data)).catch(() => {});
    api.get('/gallery').then((r) => setCover(r.data?.[0]?.url)).catch(() => {});
    api.get('/bookings/me').then((r) => setNext(r.data?.find((b: any) => !['DONE', 'CANCELLED'].includes(b.status)) || null)).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.ink }} contentContainerStyle={{ paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={C.gold} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>

      {/* HERO */}
      <View style={{ height: 420 }}>
        <Photo uri={cover} radius={0} style={{ width: '100%', height: 420 }} fallbackIcon="content-cut" />
        <LinearGradient colors={['rgba(11,11,13,.55)', 'rgba(11,11,13,.3)', C.ink]} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 420 }} />

        <View style={{ position: 'absolute', top: 54, left: 22, right: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <MaterialCommunityIcons name="crown" size={20} color={C.gold} />
            <Gold size={15} style={{ letterSpacing: 2 }}>ROYAL CUT</Gold>
          </View>
          <Pressable onPress={() => router.push('/(client)/profile' as any)}
            style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(212,175,55,.4)', backgroundColor: 'rgba(212,175,55,.12)', alignItems: 'center', justifyContent: 'center' }}>
            <Gold size={16}>{user?.name?.[0] || 'C'}</Gold>
          </Pressable>
        </View>

        <View style={{ position: 'absolute', bottom: 26, left: 22, right: 22 }}>
          <Title size={34} style={{ lineHeight: 38 }}>Mais que um corte,</Title>
          <Gold size={34} style={{ fontStyle: 'italic', lineHeight: 40 }}>um estilo de vida.</Gold>
          <Muted style={{ marginTop: 10, lineHeight: 19 }}>Cuide da sua aparência com os melhores profissionais da Beira.</Muted>
          <GoldButton label="Marcar Atendimento" icon="calendar-check" onPress={() => router.push('/(client)/booking')} style={{ marginTop: 18 }} />
        </View>
      </View>

      {/* FAIXA DE DESTAQUES */}
      <View style={{ marginHorizontal: 18, marginTop: 18 }}>
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 18 }}>
          {FEATURES.map((f, i) => (
            <View key={i} style={{ alignItems: 'center', flex: 1, gap: 6 }}>
              <MaterialCommunityIcons name={f.i as any} size={20} color={C.gold} />
              <Muted size={9} style={{ textAlign: 'center', lineHeight: 12 }}>{f.t}</Muted>
            </View>
          ))}
        </Card>
      </View>

      {/* PRÓXIMA MARCAÇÃO */}
      {next && (
        <View style={{ marginHorizontal: 18, marginTop: 14 }}>
          <Card glow style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <IconBadge name="calendar-clock" />
            <View style={{ flex: 1 }}>
              <Muted size={10} style={{ letterSpacing: 1.5 }}>PRÓXIMA MARCAÇÃO</Muted>
              <Body style={{ fontFamily: DISPLAY, fontSize: 17, marginTop: 2 }}>{new Date(next.date).toLocaleDateString('pt-PT')} · {next.time}</Body>
              <Gold size={12}>{next.service?.name}</Gold>
            </View>
            <Badge label="Confirmado" tone="ok" />
          </Card>
        </View>
      )}

      {/* AÇÕES */}
      <View style={{ flexDirection: 'row', gap: 12, marginHorizontal: 18, marginTop: 14 }}>
        {[
          { i: 'calendar-plus', t: 'Marcar', go: '/(client)/booking' },
          { i: 'history', t: 'Histórico', go: '/(client)/history' },
          { i: 'star-outline', t: 'Avaliar', go: '/(client)/profile' },
          { i: 'account-outline', t: 'Perfil', go: '/(client)/profile' },
        ].map((a) => (
          <Pressable key={a.t} onPress={() => router.push(a.go as any)} style={{ flex: 1 }}>
            <Card style={{ alignItems: 'center', paddingVertical: 16, gap: 8 }}>
              <MaterialCommunityIcons name={a.i as any} size={22} color={C.gold} />
              <Muted size={11}>{a.t}</Muted>
            </Card>
          </Pressable>
        ))}
      </View>

      {/* SERVIÇOS */}
      <View style={{ marginHorizontal: 18, marginTop: 26 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Title size={21}>Nossos Serviços</Title>
          <Pressable onPress={() => router.push('/(client)/booking')}>
            <Gold size={12}>Ver todos →</Gold>
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {services.map((s) => (
            <Pressable key={s.id} onPress={() => router.push('/(client)/booking')} style={{ width: (width - 36 - 12) / 2 }}>
              <Card style={{ padding: 0, overflow: 'hidden' }}>
                <Photo uri={s.imageUrl} radius={0} style={{ width: '100%', height: 96 }} fallbackIcon="content-cut" />
                <View style={{ padding: 12 }}>
                  <Body size={13} style={{ fontWeight: '600' }} numberOfLines={1}>{s.name}</Body>
                  <Muted size={10} numberOfLines={1} style={{ marginTop: 2 }}>{s.description}</Muted>
                  <Gold size={16} style={{ marginTop: 8 }}>{s.priceMt} MT</Gold>
                </View>
              </Card>
            </Pressable>
          ))}
        </View>
      </View>

      <Divider style={{ marginHorizontal: 40, marginTop: 30 }} />
    </ScrollView>
  );
}
