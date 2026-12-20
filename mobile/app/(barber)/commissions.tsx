import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, Badge, IconBadge } from '../../components/ui';
import { api, getUser } from '../../services/api';

export default function Commissions() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    getUser().then((u) => api.get('/barbers').then((r) => {
      const mine = r.data.find((b: any) => b.userId === u?.id);
      if (mine) api.get(`/commissions/barber/${mine.id}`).then((res) => setItems(res.data)).catch(() => {});
    }).catch(() => {}));
  }, []);
  const total = items.reduce((s, c) => s + c.amountMt, 0);
  const pending = items.filter((c) => !c.paid).reduce((s, c) => s + c.amountMt, 0);

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <View style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
        </Pressable>
        <Title size={19}>Comissões</Title>
      </View>

      <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginTop: 8 }}>
        <Card glow style={{ flex: 1 }}>
          <Muted size={11}>Total acumulado</Muted>
          <Gold size={21} style={{ fontFamily: DISPLAY, marginTop: 4 }}>{total} MT</Gold>
        </Card>
        <Card style={{ flex: 1 }}>
          <Muted size={11}>Por receber</Muted>
          <Body size={21} style={{ fontFamily: DISPLAY, marginTop: 4, fontWeight: '700' }}>{pending} MT</Body>
        </Card>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 11 }}>
        {items.length === 0 && <Card style={{ alignItems: 'center', paddingVertical: 36 }}><Muted style={{ textAlign: 'center' }}>Sem comissões ainda.{'\n'}Conclua atendimentos para gerar comissões.</Muted></Card>}
        {items.map((c) => (
          <Card key={c.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <IconBadge name="cash" />
            <View style={{ flex: 1 }}>
              <Body size={14} style={{ fontWeight: '600' }}>{c.booking?.service?.name || 'Atendimento'}</Body>
              <Muted size={11} style={{ marginTop: 2 }}>{c.booking?.client?.name} · {new Date(c.createdAt).toLocaleDateString('pt-PT')}</Muted>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <Gold size={15}>{c.amountMt} MT</Gold>
              <Badge label={c.paid ? 'Pago' : 'Pendente'} tone={c.paid ? 'ok' : 'warn'} />
            </View>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
