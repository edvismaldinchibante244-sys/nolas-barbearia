import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, Photo, Badge, GoldButton } from '../../components/ui';
import { api } from '../../services/api';

const META: any = {
  PENDING: ['Pendente', 'warn'], CONFIRMED: ['Confirmado', 'ok'], IN_PROGRESS: ['Em Atendimento', 'gold'],
  DONE: ['Concluído', 'muted'], CANCELLED: ['Cancelado', 'bad'],
};

export default function History() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const load = () => api.get('/bookings/me').then((r) => setItems(r.data)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <View style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
        </Pressable>
        <View><Title size={19}>Minhas Marcações</Title><Muted size={11}>{items.length} no total</Muted></View>
      </View>

      {loading ? <ActivityIndicator color={C.gold} style={{ marginTop: 40 }} /> : (
        <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}
          refreshControl={<RefreshControl refreshing={refreshing} tintColor={C.gold} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
          {items.length === 0 && (
            <Card style={{ alignItems: 'center', paddingVertical: 40, gap: 14 }}>
              <MaterialCommunityIcons name="calendar-blank-outline" size={40} color={'rgba(212,175,55,.5)'} />
              <Muted>Ainda não tem marcações.</Muted>
              <GoldButton label="Marcar agora" icon="calendar-plus" onPress={() => router.replace('/(client)/booking')} />
            </Card>
          )}
          {items.map((b) => {
            const [label, tone] = META[b.status] || META.PENDING;
            return (
              <Card key={b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Photo uri={b.service?.imageUrl} radius={12} style={{ width: 52, height: 52 }} fallbackIcon="content-cut" />
                <View style={{ flex: 1 }}>
                  <Body size={14} style={{ fontWeight: '600' }}>{b.service?.name}</Body>
                  <Muted size={11} style={{ marginTop: 2 }}>{new Date(b.date).toLocaleDateString('pt-PT')} · {b.time}</Muted>
                  {b.barber?.user?.name ? <Muted size={11}>{b.barber.user.name}</Muted> : null}
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Badge label={label} tone={tone} />
                  <Gold size={13}>{b.priceMt ?? b.service?.priceMt} MT</Gold>
                </View>
              </Card>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}
