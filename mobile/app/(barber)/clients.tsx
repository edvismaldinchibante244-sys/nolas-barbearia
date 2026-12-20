import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, Photo } from '../../components/ui';
import { api, getUser } from '../../services/api';

export default function Clients() {
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    getUser().then((u) => api.get('/barbers').then((r) => {
      const mine = r.data.find((b: any) => b.userId === u?.id);
      if (!mine) return;
      api.get(`/bookings/barber/${mine.id}`).then((res) => {
        const map = new Map<string, any>();
        res.data.forEach((b: any) => {
          const k = b.client?.name; if (!k) return;
          map.set(k, { name: k, avatar: b.client?.avatarUrl, last: b.date, count: (map.get(k)?.count || 0) + 1 });
        });
        setList([...map.values()]);
      }).catch(() => {});
    }).catch(() => {}));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <View style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
        </Pressable>
        <View><Title size={19}>Meus Clientes</Title><Muted size={11}>{list.length} clientes</Muted></View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 11 }}>
        {list.length === 0 && <Card style={{ alignItems: 'center', paddingVertical: 36 }}><Muted>Ainda sem clientes atendidos.</Muted></Card>}
        {list.map((c, i) => (
          <Card key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Photo uri={c.avatar} radius={22} style={{ width: 44, height: 44 }} fallbackIcon="account" />
            <View style={{ flex: 1 }}>
              <Body size={14} style={{ fontWeight: '600' }}>{c.name}</Body>
              <Muted size={11} style={{ marginTop: 2 }}>Último: {new Date(c.last).toLocaleDateString('pt-PT')}</Muted>
            </View>
            <Gold size={15}>{c.count}×</Gold>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}
