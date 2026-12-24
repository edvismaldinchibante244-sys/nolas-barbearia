import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Modal, TextInput, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY, R } from '../../constants/theme';
import { Title, Muted, Body, Card, IconBadge, GoldButton } from '../../components/ui';
import { api } from '../../services/api';

const PAY_METHODS = [
  { key: 'CASH', label: 'Numerário', icon: 'cash' },
  { key: 'MPESA', label: 'M-Pesa', icon: 'cellphone' },
  { key: 'EMOLA', label: 'e-Mola', icon: 'wallet-outline' },
  { key: 'CARD', label: 'Cartão', icon: 'credit-card-outline' },
];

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

/** «1.500» ou «1 500» → 1500 */
const inteiro = (s: string) => Number(s.replace(/,.*$/, '').replace(/\D/g, '')) || 0;
const simples = (s: string) => s.trim().toLowerCase();

export default function Finance() {
  const [s, setS] = useState<any>({ revenueMt: 0, expensesMt: 0, commissionsMt: 0, profitMt: 0 });
  const [modal, setModal] = useState<'pay' | 'exp' | null>(null);
  const [saving, setSaving] = useState(false);

  // Pagamento
  const [clientName, setClientName] = useState('');
  const [clientId, setClientId] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [clients, setClients] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [payAmount, setPayAmount] = useState('');
  const [method, setMethod] = useState('CASH');

  // Despesa
  const [expDesc, setExpDesc] = useState('');
  const [expCat, setExpCat] = useState('Produtos');
  const [expAmount, setExpAmount] = useState('');

  const load = () => {
    api.get('/stats/dashboard').then((r) => setS(r.data)).catch(() => {});
  };

  useEffect(() => {
    load();
    api.get('/users').then((r) => setClients(r.data.filter((u: any) => u.role === 'CLIENT'))).catch(() => {});
    api.get('/services').then((r) => setServices(r.data)).catch(() => {});
  }, []);

  const sugestoes = clientName.trim() && !clientId
    ? clients.filter((c) => simples(c.name).includes(simples(clientName)) || c.phone?.includes(clientName.trim())).slice(0, 4) : [];

  async function onSavePayment() {
    if (!inteiro(payAmount)) {
      Alert.alert('Atenção', 'Informe o valor do pagamento.');
      return;
    }
    if (clientName.trim() && !clientId) {
      Alert.alert('Atenção', 'Toque no cliente da lista, ou deixe o campo vazio para um pagamento sem cliente.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/payments', {
        clientId: clientId || null,
        serviceId: serviceId || null,
        amountMt: inteiro(payAmount),
        method,
      });
      setModal(null);
      setClientName('');
      setClientId('');
      setServiceId('');
      setPayAmount('');
      load();
    } catch (e: any) {
      Alert.alert('Erro', e?.response?.data?.message || 'Não foi possível registar o pagamento.');
    } finally {
      setSaving(false);
    }
  }

  async function onSaveExpense() {
    if (!expDesc.trim() || !inteiro(expAmount)) {
      Alert.alert('Atenção', 'Preencha descrição e valor.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/expenses', {
        description: expDesc.trim(),
        category: expCat.trim() || 'Produtos',
        amountMt: inteiro(expAmount),
      });
      setModal(null);
      setExpDesc('');
      setExpAmount('');
      load();
    } catch (e: any) {
      Alert.alert('Erro', e?.response?.data?.message || 'Não foi possível registar a despesa.');
    } finally {
      setSaving(false);
    }
  }

  const mt = (n = 0) => `${n.toLocaleString('pt-PT')} MT`;
  const rows = [
    ['cash-plus', 'Receita', mt(s.revenueMt), C.ok],
    ['cash-minus', 'Despesas', mt(s.expensesMt), C.bad],
    ['content-cut', 'Comissões', mt(s.commissionsMt), C.gold],
    ['wallet', 'Lucro Líquido', mt(s.profitMt), C.gold],
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      <View style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
        </Pressable>
        <Title size={19}>Financeiro</Title>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 11 }}>
        {rows.map(([i, t, v, c]: any) => (
          <Card key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <IconBadge name={i} color={c} bg={c + '22'} />
            <Body size={14} style={{ flex: 1 }}>{t}</Body>
            <Body size={17} style={{ fontFamily: DISPLAY, fontWeight: '700', color: c }}>{v}</Body>
          </Card>
        ))}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <Pressable
            onPress={() => setModal('pay')}
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(212,175,55,0.16)', borderColor: C.gold, borderWidth: 1, borderRadius: R.md, paddingVertical: 14 }}
          >
            <MaterialCommunityIcons name="cash-plus" size={18} color={C.gold} />
            <Body size={13} style={{ color: C.gold, fontWeight: '700' }}>Registar Pagamento</Body>
          </Pressable>

          <Pressable
            onPress={() => setModal('exp')}
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: 'rgba(224,106,90,0.12)', borderColor: 'rgba(224,106,90,0.45)', borderWidth: 1, borderRadius: R.md, paddingVertical: 14 }}
          >
            <MaterialCommunityIcons name="cash-minus" size={18} color={C.bad} />
            <Body size={13} style={{ color: C.bad, fontWeight: '700' }}>Registar Despesa</Body>
          </Pressable>
        </View>
      </ScrollView>

      {/* Modal Registar Pagamento */}
      <Modal visible={modal === 'pay'} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: C.panel, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, borderTopWidth: 1, borderColor: 'rgba(212,175,55,0.35)', padding: 22, paddingBottom: 32, maxHeight: '88%' }}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <Title size={20}>Registar Pagamento</Title>
                <Muted size={11}>Registe o pagamento do atendimento</Muted>
              </View>
              <Pressable onPress={() => setModal(null)} style={{ padding: 6 }}>
                <MaterialCommunityIcons name="close" size={22} color={C.muted} />
              </Pressable>
            </View>

            <InputBox label="Cliente" icon="account-outline" placeholder="Nome ou telefone (opcional)" value={clientName} onChangeText={(t: string) => { setClientName(t); setClientId(''); }} />
            {sugestoes.map((c) => (
              <Pressable key={c.id} onPress={() => { setClientId(c.id); setClientName(c.name); }} style={{ paddingVertical: 11, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: C.line }}>
                <Body size={13}>{c.name}</Body>
                <Muted size={10} style={{ marginTop: 2 }}>{c.phone}</Muted>
              </Pressable>
            ))}

            <Muted size={11} style={{ marginTop: 14, marginBottom: 8 }}>Serviço (opcional)</Muted>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {services.map((sv) => {
                const on = serviceId === sv.id;
                return (
                  <Pressable key={sv.id} onPress={() => { setServiceId(on ? '' : sv.id); if (!on) setPayAmount(String(sv.priceMt)); }}
                    style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill, backgroundColor: on ? 'rgba(212,175,55,0.16)' : '#121216', borderWidth: 1, borderColor: on ? C.gold : C.line }}>
                    <Body size={12} style={{ color: on ? C.goldHi : C.muted, fontWeight: on ? '700' : '500' }}>{sv.name}</Body>
                  </Pressable>
                );
              })}
            </View>
            <InputBox label="Valor (MT)" icon="cash" keyboardType="numeric" placeholder="1000" value={payAmount} onChangeText={setPayAmount} />

            <Muted size={11} style={{ marginTop: 14, marginBottom: 8 }}>Forma de Pagamento</Muted>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {PAY_METHODS.map((pm) => {
                const on = method === pm.key;
                return (
                  <Pressable
                    key={pm.key}
                    onPress={() => setMethod(pm.key)}
                    style={{
                      flex: 1,
                      alignItems: 'center',
                      paddingVertical: 10,
                      borderRadius: R.md,
                      backgroundColor: on ? 'rgba(212,175,55,0.16)' : '#121216',
                      borderWidth: 1,
                      borderColor: on ? C.gold : C.line,
                    }}
                  >
                    <MaterialCommunityIcons name={pm.icon as any} size={18} color={on ? C.gold : C.muted} />
                    <Muted size={10} style={{ color: on ? C.goldHi : C.muted, marginTop: 4 }}>{pm.label}</Muted>
                  </Pressable>
                );
              })}
            </View>

            <GoldButton label="Confirmar Pagamento" loading={saving} onPress={onSavePayment} style={{ marginTop: 20 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal Registar Despesa */}
      <Modal visible={modal === 'exp'} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: C.panel, borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, borderTopWidth: 1, borderColor: 'rgba(212,175,55,0.35)', padding: 22, paddingBottom: 32, maxHeight: '88%' }}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <Title size={20}>Registrar Despesa</Title>
                <Muted size={11}>Controle os custos da barbearia</Muted>
              </View>
              <Pressable onPress={() => setModal(null)} style={{ padding: 6 }}>
                <MaterialCommunityIcons name="close" size={22} color={C.muted} />
              </Pressable>
            </View>

            <InputBox label="Descrição" icon="text-box-outline" placeholder="Compra de produtos (shampoo, cera, etc.)" value={expDesc} onChangeText={setExpDesc} />

            <Muted size={11} style={{ marginTop: 14, marginBottom: 8 }}>Categoria</Muted>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {['Produtos', 'Energia', 'Renda', 'Outros'].map((cat) => {
                const on = expCat === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setExpCat(cat)}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: R.pill,
                      backgroundColor: on ? 'rgba(212,175,55,0.16)' : '#121216',
                      borderWidth: 1,
                      borderColor: on ? C.gold : C.line,
                    }}
                  >
                    <Body size={12} style={{ color: on ? C.goldHi : C.muted, fontWeight: on ? '700' : '500' }}>{cat}</Body>
                  </Pressable>
                );
              })}
            </View>

            <InputBox label="Valor (MT)" icon="cash-minus" keyboardType="numeric" placeholder="12000" value={expAmount} onChangeText={setExpAmount} />

            <GoldButton label="Registrar Despesa" loading={saving} onPress={onSaveExpense} style={{ marginTop: 20 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
