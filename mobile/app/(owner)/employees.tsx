import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Modal, TextInput, Switch, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, R } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, Photo, GoldButton } from '../../components/ui';
import { api } from '../../services/api';

function InputBox({ label, icon, ...props }: any) {
  return (
    <View style={{ marginTop: 12 }}>
      <Muted size={11} style={{ marginBottom: 6 }}>{label}</Muted>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#121216',
          borderColor: 'rgba(212,175,55,0.28)',
          borderWidth: 1,
          borderRadius: R.md,
          paddingHorizontal: 12,
        }}
      >
        {icon ? <MaterialCommunityIcons name={icon} size={18} color={C.gold} style={{ marginRight: 8 }} /> : null}
        <TextInput
          placeholderTextColor={C.muted}
          style={{ flex: 1, color: C.cream, paddingVertical: 12, fontSize: 14 }}
          {...props}
        />
      </View>
    </View>
  );
}

export default function Employees() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [commissionPct, setCommissionPct] = useState('30');
  const [active, setActive] = useState(true);

  const load = () => {
    api.get('/barbers').then((r) => setItems(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  async function onCreate() {
    if (!name.trim()) {
      Alert.alert('Atenção', 'Informe o nome completo do barbeiro.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/barbers', {
        name: name.trim(),
        phone: phone.trim(),
        specialty: specialty.trim() || 'Corte, Barba e Visagismo',
        commissionPct: Number(commissionPct) || 30,
        active,
      });
      setOpen(false);
      setName('');
      setPhone('');
      setSpecialty('');
      load();
    } catch (e: any) {
      Alert.alert('Erro', e?.response?.data?.message || 'Não foi possível cadastrar o barbeiro.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <View style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
          </Pressable>
          <View><Title size={19}>Barbeiros</Title><Muted size={11}>{items.length} na equipa</Muted></View>
        </View>
        <Pressable
          onPress={() => setOpen(true)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(212,175,55,0.16)', borderColor: C.gold, borderWidth: 1, borderRadius: R.pill, paddingHorizontal: 14, paddingVertical: 8 }}
        >
          <MaterialCommunityIcons name="plus" size={16} color={C.gold} />
          <Body size={12} style={{ color: C.gold, fontWeight: '700' }}>Novo</Body>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 11 }}>
        {items.map((b) => (
          <Card key={b.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Photo uri={b.user?.avatarUrl} radius={24} style={{ width: 48, height: 48 }} fallbackIcon="account" />
            <View style={{ flex: 1 }}>
              <Body size={14} style={{ fontWeight: '600' }}>{b.user?.name}</Body>
              <Muted size={11} style={{ marginTop: 2 }}>{b.specialty || b.title} · {b.commissionPct}%</Muted>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <MaterialCommunityIcons name="star" size={14} color={C.gold} />
              <Gold size={14}>{b.rating?.toFixed(1)}</Gold>
            </View>
          </Card>
        ))}
        {items.length === 0 && <Card style={{ alignItems: 'center', paddingVertical: 36 }}><Muted>Sem barbeiros.</Muted></Card>}
      </ScrollView>

      <Modal visible={open} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: C.panel, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, borderTopWidth: 1, borderColor: 'rgba(212,175,55,0.35)', padding: 22, paddingBottom: 32, maxHeight: '88%' }}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <Title size={20}>Cadastrar Barbeiro</Title>
                <Muted size={11}>Adicione um novo barbeiro</Muted>
              </View>
              <Pressable onPress={() => setOpen(false)} style={{ padding: 6 }}>
                <MaterialCommunityIcons name="close" size={22} color={C.muted} />
              </Pressable>
            </View>

            <InputBox label="Nome completo" icon="account-outline" placeholder="Ex: Miguel Santos" value={name} onChangeText={setName} />
            <InputBox label="Telefone" icon="phone-outline" placeholder="+258 84 987 6543" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            <InputBox label="Especialidade" icon="content-cut" placeholder="Corte, Barba e Visagismo" value={specialty} onChangeText={setSpecialty} />
            <InputBox label="Comissão (%)" icon="percent" keyboardType="numeric" value={commissionPct} onChangeText={setCommissionPct} />

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, backgroundColor: '#121216', borderRadius: R.md, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: C.line }}>
              <Body size={13}>Status: {active ? 'Ativo' : 'Inativo'}</Body>
              <Switch value={active} onValueChange={setActive} trackColor={{ false: C.line, true: C.gold }} thumbColor={C.ink} />
            </View>

            <GoldButton label="Cadastrar Barbeiro" loading={saving} onPress={onCreate} style={{ marginTop: 20 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
