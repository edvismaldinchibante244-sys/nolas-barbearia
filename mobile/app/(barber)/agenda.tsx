import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY, R } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, Photo, Badge, GoldButton, GhostButton } from '../../components/ui';
import { api, getUser } from '../../services/api';

const FLOW: any = { PENDING: ['CONFIRMED', 'Confirmar'], CONFIRMED: ['IN_PROGRESS', 'Iniciar'], IN_PROGRESS: ['DONE', 'Concluir'] };
const META: any = {
  PENDING: ['Pendente', 'warn'], CONFIRMED: ['Confirmado', 'ok'], IN_PROGRESS: ['Em Atendimento', 'gold'],
  DONE: ['Concluído', 'muted'], CANCELLED: ['Cancelado', 'bad'],
};

export default function Agenda() {
  const [barberId, setBarberId] = useState<string | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [day, setDay] = useState(new Date());
  const [loading, setLoading] = useState(true);

  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });

  const load = (id?: string | null) => {
    const bid = id ?? barberId;
    if (!bid) return;
    api.get(`/bookings/barber/${bid}`).then((r) => setItems(r.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => {
    getUser().then((u) => api.get('/barbers').then((r) => {
      const mine = r.data.find((b: any) => b.userId === u?.id);
      setBarberId(mine?.id || null);
      if (mine?.id) load(mine.id); else setLoading(false);
    }).catch(() => setLoading(false)));
  }, []);

  async function advance(b: any) {
    const nx = FLOW[b.status]?.[0];
    if (!nx) return;
    try { await api.patch(`/bookings/${b.id}/status?value=${nx}`); load(); }
    catch { Alert.alert('Erro', 'Não foi possível atualizar.'); }
  }

  const list = items.filter((b) => new Date(b.date).toDateString() === day.toDateString());

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <View style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
          </Pressable>
          <View><Title size={19}>Minha Agenda</Title><Muted size={11}>{list.length} atendimentos</Muted></View>
        </View>
        <Pressable onPress={() => load()} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="refresh" size={19} color={C.gold} />
        </Pressable>
      </View>

      {/* separadores de dias */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 9, paddingBottom: 14 }} style={{ flexGrow: 0 }}>
        {days.map((d, i) => {
          const on = d.toDateString() === day.toDateString();
          return (
            <Pressable key={d.toISOString()} onPress={() => setDay(d)} style={{
              paddingHorizontal: 16, paddingVertical: 11, borderRadius: R.md, alignItems: 'center',
              backgroundColor: on ? C.gold : C.card, borderWidth: 1, borderColor: on ? C.gold : C.line,
            }}>
              <Body size={12} style={{ color: on ? C.ink : C.cream, fontWeight: '700' }}>
                {i === 0 ? 'Hoje' : d.toLocaleDateString('pt-PT', { weekday: 'short' })}
              </Body>
              <Muted size={10} style={{ color: on ? 'rgba(11,11,13,.7)' : C.muted, marginTop: 2 }}>
                {d.getDate()} {d.toLocaleDateString('pt-PT', { month: 'short' })}
              </Muted>
            </Pressable>
          );
        })}
      </ScrollView>

      {loading ? <ActivityIndicator color={C.gold} style={{ marginTop: 40 }} /> : (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30, gap: 11 }}>
          {list.length === 0 && (
            <Card style={{ alignItems: 'center', paddingVertical: 40, gap: 12 }}>
              <MaterialCommunityIcons name="calendar-blank-outline" size={38} color={'rgba(212,175,55,.5)'} />
              <Muted>Sem atendimentos neste dia.</Muted>
            </Card>
          )}
          {list.map((b) => {
            const [label, tone] = META[b.status] || META.PENDING;
            const nx = FLOW[b.status];
            return (
              <Card key={b.id} style={{ gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={{ alignItems: 'center', width: 46 }}>
                    <Gold size={15} style={{ fontFamily: DISPLAY }}>{b.time}</Gold>
                  </View>
                  <Photo uri={b.client?.avatarUrl} radius={22} style={{ width: 44, height: 44 }} fallbackIcon="account" />
                  <View style={{ flex: 1 }}>
                    <Body size={14} style={{ fontWeight: '600' }}>{b.client?.name}</Body>
                    <Muted size={11} style={{ marginTop: 2 }}>{b.service?.name}</Muted>
                  </View>
                  <Badge label={label} tone={tone} />
                </View>
                {nx && <GoldButton label={nx[1]} icon="check" onPress={() => advance(b)} style={{ marginTop: 2 }} />}
              </Card>
            );
          })}
        </ScrollView>
      )}

      <View style={{ flexDirection: 'row', gap: 12, padding: 20, paddingBottom: 30, borderTopWidth: 1, borderTopColor: C.line }}>
        <GhostButton label="Atualizar" icon="refresh" onPress={() => load()} style={{ flex: 1 }} />
        <GoldButton label="Comissões" icon="cash-multiple" onPress={() => router.push('/(barber)/commissions' as any)} style={{ flex: 1 }} />
      </View>
    </View>
  );
}
