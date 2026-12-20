import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY, R } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, Photo, IconBadge } from '../../components/ui';
import { api, clearSession } from '../../services/api';

const empty = { clients: 0, barbers: 0, services: 0, bookings: 0, revenueMt: 0, expensesMt: 0, commissionsMt: 0, profitMt: 0, productsInStock: 0 };

const WEEK_BARS = [
  { d: 'Seg', h: 32 },
  { d: 'Ter', h: 46 },
  { d: 'Qua', h: 40 },
  { d: 'Qui', h: 58 },
  { d: 'Sex', h: 52 },
  { d: 'Sáb', h: 78 },
  { d: 'Dom', h: 66 },
];

const TOP_SERVICES = [
  { name: 'Corte Clássico', pct: 40, color: C.gold },
  { name: 'Barba Premium', pct: 35, color: '#E0A04A' },
  { name: 'Corte Moderno', pct: 25, color: '#8A6D1A' },
];

export default function OwnerDashboard() {
  const [s, setS] = useState<any>(empty);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    api.get('/stats/dashboard').then((r) => setS(r.data)).catch(() => {});
    api.get('/barbers').then((r) => setBarbers(r.data)).catch(() => {});
  };
  useEffect(() => { load(); }, []);
  const mt = (n = 0) => `${n.toLocaleString('pt-PT')} MT`;

  const KPIS = [
    { i: 'chart-line', t: 'Receita Total', v: mt(s.revenueMt), c: C.ok, trend: '+18.5%' },
    { i: 'calendar-check', t: 'Marcações', v: String(s.bookings), c: C.blue, trend: '+12.3%' },
    { i: 'account-group', t: 'Clientes Ativos', v: String(s.clients), c: '#B07BE0', trend: '+10.1%' },
    { i: 'wallet', t: 'Lucro Líquido', v: mt(s.profitMt), c: C.gold, trend: '+20.5%' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 110 }}
      refreshControl={<RefreshControl refreshing={refreshing} tintColor={C.gold} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
    >
      <View style={{ paddingTop: 56, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <MaterialCommunityIcons name="crown" size={20} color={C.gold} />
          <Gold size={15} style={{ letterSpacing: 2 }}>ROYAL CUT</Gold>
        </View>
        <Pressable
          onPress={async () => { await clearSession(); router.replace('/'); }}
          style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}
        >
          <MaterialCommunityIcons name="logout" size={18} color={C.muted} />
        </Pressable>
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
        <Muted size={10} style={{ letterSpacing: 2 }}>{new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()}</Muted>
        <Title size={26} style={{ marginTop: 4 }}>Dashboard Geral</Title>
        <Muted size={12} style={{ marginTop: 2 }}>Visão completa do seu negócio</Muted>
      </View>

      {/* KPIs */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 20, marginTop: 18 }}>
        {KPIS.map((k) => (
          <Card key={k.t} style={{ width: '47%', flexGrow: 1 }}>
            <IconBadge name={k.i} color={k.c} bg={k.c + '22'} />
            <Muted size={11} style={{ marginTop: 12 }}>{k.t}</Muted>
            <Body style={{ fontFamily: DISPLAY, fontSize: 19, fontWeight: '700', marginTop: 2 }}>{k.v}</Body>
            <Body size={11} style={{ color: C.ok, fontWeight: '700', marginTop: 4 }}>{k.trend}</Body>
          </Card>
        ))}
      </View>

      {/* Atalhos de Gestão */}
      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 14 }}>
        {[
          { label: 'Serviços', icon: 'content-cut', go: '/(owner)/services' },
          { label: 'Barbeiros', icon: 'account-tie', go: '/(owner)/employees' },
          { label: 'Financeiro', icon: 'cash-multiple', go: '/(owner)/finance' },
        ].map((item) => (
          <Pressable
            key={item.label}
            onPress={() => router.push(item.go as any)}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: 'rgba(212,175,55,0.12)',
              borderColor: 'rgba(212,175,55,0.35)',
              borderWidth: 1,
              borderRadius: R.md,
              paddingVertical: 11,
            }}
          >
            <MaterialCommunityIcons name={item.icon as any} size={16} color={C.gold} />
            <Body size={12} style={{ color: C.goldHi, fontWeight: '700' }}>{item.label}</Body>
          </Pressable>
        ))}
      </View>

      {/* Evolução das Receitas */}
      <View style={{ paddingHorizontal: 20, marginTop: 14 }}>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <Title size={16}>Evolução das Receitas</Title>
            <Gold size={13}>{mt(s.revenueMt)}</Gold>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 92, paddingTop: 10 }}>
            {WEEK_BARS.map((b) => (
              <View key={b.d} style={{ alignItems: 'center', flex: 1 }}>
                <View style={{ width: 16, height: b.h, borderRadius: 6, backgroundColor: C.gold, opacity: 0.85 }} />
                <Muted size={10} style={{ marginTop: 6 }}>{b.d}</Muted>
              </View>
            ))}
          </View>
        </Card>
      </View>

      {/* Serviços Mais Procurados */}
      <View style={{ paddingHorizontal: 20, marginTop: 14 }}>
        <Card>
          <Title size={16} style={{ marginBottom: 12 }}>Serviços Mais Procurados</Title>
          <View style={{ gap: 10 }}>
            {TOP_SERVICES.map((sv) => (
              <View key={sv.name}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                  <Body size={12}>{sv.name}</Body>
                  <Gold size={12}>{sv.pct}%</Gold>
                </View>
                <View style={{ height: 6, backgroundColor: C.line, borderRadius: 3, overflow: 'hidden' }}>
                  <View style={{ width: `${sv.pct}%`, height: '100%', backgroundColor: sv.color, borderRadius: 3 }} />
                </View>
              </View>
            ))}
          </View>
        </Card>
      </View>

      {/* A Nossa Equipa */}
      <View style={{ paddingHorizontal: 20, marginTop: 14 }}>
        <Card>
          <Title size={17} style={{ marginBottom: 14 }}>A Nossa Equipa</Title>
          {barbers.map((b, i) => (
            <View key={b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
              <Photo uri={b.user?.avatarUrl} radius={20} style={{ width: 40, height: 40 }} fallbackIcon="account" />
              <View style={{ flex: 1 }}>
                <Body size={13} style={{ fontWeight: '600' }}>{b.user?.name}</Body>
                <Muted size={10} style={{ marginTop: 2 }}>{b.specialty || b.title} · {b.commissionPct}%</Muted>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <MaterialCommunityIcons name="star" size={13} color={C.gold} />
                <Gold size={13}>{b.rating?.toFixed(1)}</Gold>
              </View>
            </View>
          ))}
          {barbers.length === 0 && <Muted>Sem barbeiros.</Muted>}
        </Card>
      </View>

      {/* Stock, Despesas e Comissões */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 20, marginTop: 14 }}>
        {[
          ['package-variant', 'Stock', `${s.productsInStock} itens`, C.blue],
          ['cash-minus', 'Despesas', mt(s.expensesMt), C.bad],
          ['content-cut', 'Comissões', mt(s.commissionsMt), C.gold],
        ].map(([i, t, v, c]: any) => (
          <Card key={t} style={{ width: '30%', flexGrow: 1, alignItems: 'center', gap: 7, paddingVertical: 16 }}>
            <MaterialCommunityIcons name={i} size={20} color={c} />
            <Muted size={10}>{t}</Muted>
            <Body size={13} style={{ fontFamily: DISPLAY, fontWeight: '700' }}>{v}</Body>
          </Card>
        ))}
      </View>
    </ScrollView>

      {/* Barra de navegação inferior */}
      <View
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 18,
          backgroundColor: 'rgba(20,20,24,0.96)',
          borderColor: 'rgba(212,175,55,0.32)',
          borderWidth: 1,
          borderRadius: R.xl,
          flexDirection: 'row',
          paddingVertical: 10,
          paddingHorizontal: 8,
        }}
      >
        {[
          { label: 'Dashboard', icon: 'view-dashboard', go: null, active: true },
          { label: 'Serviços', icon: 'content-cut', go: '/(owner)/services', active: false },
          { label: 'Barbeiros', icon: 'account-tie', go: '/(owner)/employees', active: false },
          { label: 'Financeiro', icon: 'cash-multiple', go: '/(owner)/finance', active: false },
        ].map((tab) => (
          <Pressable
            key={tab.label}
            onPress={() => tab.go && router.push(tab.go as any)}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 }}
          >
            <MaterialCommunityIcons
              name={tab.icon as any}
              size={20}
              color={tab.active ? C.gold : C.muted}
            />
            <Body size={10} style={{ color: tab.active ? C.goldHi : C.muted, fontWeight: tab.active ? '700' : '500' }}>
              {tab.label}
            </Body>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
