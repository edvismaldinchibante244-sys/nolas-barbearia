import { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Alert, ActivityIndicator, Dimensions, TextInput } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY, R } from '../../constants/theme';
import { Title, Gold, Muted, Body, Card, GoldButton, GhostButton, Photo, Divider } from '../../components/ui';
import { api } from '../../services/api';

const { width } = Dimensions.get('window');
const diaISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** Maior desconto em vigor para o serviço e o dia; a API aplica a mesma regra ao gravar. */
function precoDe(s: any, promos: any[], vip: boolean, dia: string): number {
  if (!s) return 0;
  const pct = Math.max(0, ...promos.filter((p) => p.active && (!p.vipOnly || vip) && (!p.validUntil || p.validUntil.slice(0, 10) >= dia) && p.services?.some((x: any) => x.id === s.id)).map((p) => p.discountPct));
  return Math.round((s.priceMt * (100 - pct)) / 100);
}
const STEPS = ['Serviço', 'Barbeiro', 'Data e Hora', 'Confirmar'];

function Stepper({ step }: { step: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 }}>
      {STEPS.map((t, i) => (
        <View key={t} style={{ flex: i < 3 ? 1 : 0, flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ alignItems: 'center', gap: 4 }}>
            <View style={{
              width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center',
              backgroundColor: i === step ? C.gold : 'transparent',
              borderWidth: i === step ? 0 : 1, borderColor: i < step ? C.gold : C.line,
            }}>
              {i < step
                ? <MaterialCommunityIcons name="check" size={15} color={C.gold} />
                : <Body size={12} style={{ color: i === step ? C.ink : C.muted, fontWeight: '700' }}>{i + 1}</Body>}
            </View>
            <Muted size={8} style={{ color: i === step ? C.cream : C.muted }}>{t}</Muted>
          </View>
          {i < 3 && <View style={{ flex: 1, height: 1, backgroundColor: i < step ? C.gold : C.line, marginHorizontal: 4, marginBottom: 14 }} />}
        </View>
      ))}
    </View>
  );
}

export default function Booking() {
  const [step, setStep] = useState(0);
  const [services, setServices] = useState<any[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [promos, setPromos] = useState<any[]>([]);
  const [vip, setVip] = useState(false);
  const [serviceId, setServiceId] = useState('');
  const [barberId, setBarberId] = useState('');
  const [time, setTime] = useState('');
  const [livres, setLivres] = useState<{ closed: boolean; times: string[] } | null>(null);
  const [semHoras, setSemHoras] = useState(false);
  const [date, setDate] = useState(new Date());
  const [calMonth, setCalMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/promotions').then((r) => setPromos(r.data)).catch(() => {});
    api.get('/users/me').then((r) => setVip(!!r.data?.isVip)).catch(() => {});
    Promise.all([api.get('/services'), api.get('/barbers')])
      .then(([s, b]) => {
        const ativos = b.data.filter((x: any) => x.active !== false);
        setServices(s.data); setBarbers(ativos); setServiceId(s.data[0]?.id || ''); setBarberId(ativos[0]?.id || '');
      })
      .catch(() => Alert.alert('Erro', 'Não foi possível carregar. A API está a correr?'))
      .finally(() => setLoading(false));
  }, []);

  // horas livres: a API já conta com o horário, a duração do serviço e as outras marcações
  const dia = diaISO(date);
  useEffect(() => {
    if (step !== 2 || !barberId || !serviceId) return;
    let vivo = true;
    setLivres(null); setSemHoras(false);
    api.get('/availability', { params: { barberId, serviceId, date: dia } })
      .then(({ data }) => { if (vivo) { setLivres(data); setTime((t) => (data.times.includes(t) ? t : '')); } })
      .catch(() => { if (vivo) { setSemHoras(true); setTime(''); } });
    return () => { vivo = false; };
  }, [step, barberId, serviceId, dia]);

  const service = services.find((s) => s.id === serviceId);
  const barber = barbers.find((b) => b.id === barberId);

  const monthLabel = calMonth.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' });
  const firstWeekday = (calMonth.getDay() + 6) % 7; // Seg=0 ... Dom=6
  const daysInMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate();
  const calCells: (Date | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(calMonth.getFullYear(), calMonth.getMonth(), i + 1)),
  ];
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  async function confirm() {
    setSaving(true);
    try {
      await api.post('/bookings', { serviceId, barberId, date: dia, time, notes });
      Alert.alert('Marcação criada ✔', 'A sua marcação foi registada com sucesso.', [{ text: 'Ver histórico', onPress: () => router.replace('/(client)/history') }]);
    } catch (e: any) {
      const estado = e?.response?.status;
      Alert.alert('Erro', estado === 401 ? 'Entre na sua conta para concluir a marcação.' : e?.response?.data?.message || 'Não foi possível concluir a marcação.');
      if (estado === 400) setStep(2); // a hora deixou de estar livre: volta a escolher
    } finally { setSaving(false); }
  }

  if (loading) return <View style={{ flex: 1, backgroundColor: C.ink, justifyContent: 'center' }}><ActivityIndicator color={C.gold} size="large" /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      {/* topo */}
      <View style={{ paddingTop: 56, paddingHorizontal: 20, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Pressable onPress={() => (step === 0 ? router.back() : setStep(step - 1))}
          style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="chevron-left" size={22} color={C.cream} />
        </Pressable>
        <View>
          <Title size={19}>Marcar Atendimento</Title>
          <Muted size={11}>Agende o seu corte de forma rápida</Muted>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}><Stepper step={step} /></View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 30 }}>
        {step === 0 && (<>
          <Gold size={15} style={{ marginBottom: 12 }}>Escolha o Serviço</Gold>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {services.map((s) => {
              const on = serviceId === s.id;
              return (
                <Pressable key={s.id} onPress={() => setServiceId(s.id)} style={{ width: (width - 40 - 12) / 2 }}>
                  <Card glow={on} style={{ padding: 0, overflow: 'hidden', borderWidth: on ? 1.5 : 1 }}>
                    <Photo uri={s.imageUrl} radius={0} style={{ width: '100%', height: 92 }} fallbackIcon="content-cut" />
                    {on && <View style={{ position: 'absolute', top: 8, right: 8, width: 24, height: 24, borderRadius: 12, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
                      <MaterialCommunityIcons name="check" size={15} color={C.ink} /></View>}
                    <View style={{ padding: 11 }}>
                      <Body size={13} style={{ fontWeight: '600' }} numberOfLines={1}>{s.name}</Body>
                      <Muted size={9} numberOfLines={1} style={{ marginTop: 2 }}>{s.description}</Muted>
                      <Gold size={15} style={{ marginTop: 6 }}>{precoDe(s, promos, vip, diaISO(new Date()))} MT</Gold>
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
          {service ? (
            <Card glow style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <View style={{ width: 38, height: 38, borderRadius: R.md, backgroundColor: 'rgba(212,175,55,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name="content-cut" size={19} color={C.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Body size={14} style={{ fontWeight: '700' }}>{service.name}</Body>
                <Muted size={11} numberOfLines={1} style={{ marginTop: 2 }}>{service.description || 'Serviço selecionado'}</Muted>
              </View>
              <Gold size={14}>{precoDe(service, promos, vip, diaISO(date))} MT</Gold>
            </Card>
          ) : null}
        </>)}

        {step === 1 && (<>
          <Gold size={15} style={{ marginBottom: 12 }}>Escolha o Barbeiro</Gold>
          <View style={{ gap: 10 }}>
            {barbers.map((b) => {
              const on = barberId === b.id;
              return (
                <Pressable key={b.id} onPress={() => setBarberId(b.id)}>
                  <Card glow={on} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: on ? 1.5 : 1 }}>
                    <Photo uri={b.user?.avatarUrl} radius={26} style={{ width: 52, height: 52 }} fallbackIcon="account" />
                    <View style={{ flex: 1 }}>
                      <Body size={15} style={{ fontWeight: '600' }}>{b.user?.name}</Body>
                      <Muted size={11} style={{ marginTop: 2 }}>{b.specialty || b.title}</Muted>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 }}>
                        <MaterialCommunityIcons name="star" size={13} color={C.gold} />
                        <Gold size={12}>{b.rating?.toFixed(1)}</Gold>
                        <Muted size={11}>({b.reviewsCount})</Muted>
                      </View>
                    </View>
                    <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: on ? C.gold : C.line, backgroundColor: on ? C.gold : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                      {on && <MaterialCommunityIcons name="check" size={14} color={C.ink} />}
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
          {service ? (
            <Card glow style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <View style={{ width: 38, height: 38, borderRadius: R.md, backgroundColor: 'rgba(212,175,55,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name="content-cut" size={19} color={C.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Body size={14} style={{ fontWeight: '700' }}>{service.name}</Body>
                <Muted size={11} numberOfLines={1} style={{ marginTop: 2 }}>{service.description || 'Serviço selecionado'}</Muted>
              </View>
              <Gold size={14}>{precoDe(service, promos, vip, diaISO(date))} MT</Gold>
            </Card>
          ) : null}
        </>)}

        {step === 2 && (<>
          <Gold size={15} style={{ marginBottom: 12 }}>Selecione a Data</Gold>
          <Card style={{ padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <Pressable
                onPress={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))}
                style={{ padding: 6 }}
              >
                <MaterialCommunityIcons name="chevron-left" size={20} color={C.gold} />
              </Pressable>
              <Body size={14} style={{ fontWeight: '700', textTransform: 'capitalize' }}>{monthLabel}</Body>
              <Pressable
                onPress={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))}
                style={{ padding: 6 }}
              >
                <MaterialCommunityIcons name="chevron-right" size={20} color={C.gold} />
              </Pressable>
            </View>

            <View style={{ flexDirection: 'row', marginBottom: 8 }}>
              {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((w) => (
                <Muted key={w} size={10} style={{ flex: 1, textAlign: 'center', fontWeight: '600' }}>{w}</Muted>
              ))}
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {calCells.map((d, idx) => {
                if (!d) return <View key={`e-${idx}`} style={{ width: '14.28%', height: 36 }} />;
                const isPast = d < todayStart;
                const on = d.toDateString() === date.toDateString();
                return (
                  <Pressable
                    key={d.toISOString()}
                    disabled={isPast}
                    onPress={() => setDate(d)}
                    style={{
                      width: '14.28%',
                      height: 36,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: on ? C.gold : 'transparent',
                      }}
                    >
                      <Body
                        size={13}
                        style={{
                          color: on ? C.ink : isPast ? 'rgba(138,138,147,0.35)' : C.cream,
                          fontWeight: on ? '700' : '500',
                        }}
                      >
                        {d.getDate()}
                      </Body>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <Gold size={15} style={{ marginTop: 20, marginBottom: 12 }}>Horários Disponíveis</Gold>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
            {!livres && !semHoras && <ActivityIndicator color={C.gold} />}
            {semHoras && <Muted size={12}>Não foi possível ver as horas livres. Escolha a data de novo.</Muted>}
            {livres && !livres.times.length && <Muted size={12}>{livres.closed ? 'A barbearia está fechada neste dia. Escolha outra data.' : 'Já não há horas livres neste dia. Escolha outra data ou outro barbeiro.'}</Muted>}
            {livres?.times.map((t) => {
              const on = time === t;
              return (
                <Pressable key={t} onPress={() => setTime(t)} style={{
                  paddingVertical: 11, width: (width - 40 - 27) / 4, borderRadius: R.sm, alignItems: 'center',
                  backgroundColor: on ? C.gold : C.card, borderWidth: 1, borderColor: on ? C.gold : C.line,
                }}>
                  <Body size={13} style={{ color: on ? C.ink : C.cream, fontWeight: on ? '700' : '400' }}>{t}</Body>
                </Pressable>
              );
            })}
          </View>
          {service ? (
            <Card glow style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <View style={{ width: 38, height: 38, borderRadius: R.md, backgroundColor: 'rgba(212,175,55,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                <MaterialCommunityIcons name="content-cut" size={19} color={C.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Body size={14} style={{ fontWeight: '700' }}>{service.name}</Body>
                <Muted size={11} numberOfLines={1} style={{ marginTop: 2 }}>{service.description || 'Serviço selecionado'}</Muted>
              </View>
              <Gold size={14}>{precoDe(service, promos, vip, diaISO(date))} MT</Gold>
            </Card>
          ) : null}
        </>)}

        {step === 3 && (<>
          <Gold size={15} style={{ marginBottom: 12 }}>Confirme os detalhes</Gold>
          <Card style={{ padding: 0 }}>
            {[
              ['content-cut', 'Serviço', service?.name, `${precoDe(service, promos, vip, diaISO(date))} MT`],
              ['account', 'Barbeiro', barber?.user?.name, ''],
              ['calendar', 'Data', date.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }), ''],
              ['clock-outline', 'Hora', time, ''],
            ].map(([ic, k, v, extra]: any, i) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderBottomWidth: 1, borderBottomColor: C.line }}>
                <MaterialCommunityIcons name={ic} size={18} color={C.gold} />
                <Muted size={12} style={{ width: 66 }}>{k}</Muted>
                <Body size={13} style={{ flex: 1, fontWeight: '500' }}>{v}</Body>
                {!!extra && <Gold size={13}>{extra}</Gold>}
              </View>
            ))}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15 }}>
              <Muted size={12}>Total</Muted>
              <Gold size={22}>{precoDe(service, promos, vip, diaISO(date))} MT</Gold>
            </View>
          </Card>

          <TextInput value={notes} onChangeText={setNotes} multiline placeholder="Observação (opcional) — preferências de corte, produtos..."
            placeholderTextColor={C.muted}
            style={{ backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: R.md, color: C.cream, padding: 14, marginTop: 14, minHeight: 84, textAlignVertical: 'top' }} />
          <Divider style={{ marginTop: 20 }} />
        </>)}
      </ScrollView>

      {/* rodapé */}
      <View style={{ flexDirection: 'row', gap: 12, padding: 20, paddingBottom: 30, borderTopWidth: 1, borderTopColor: C.line }}>
        {step > 0 && <GhostButton label="Voltar" onPress={() => setStep(step - 1)} style={{ flex: 1 }} />}
        {step < 3
          ? <GoldButton label="Próximo" icon="arrow-right" onPress={() => (step === 2 && !time ? Alert.alert('Falta a hora', 'Escolha uma hora livre para continuar.') : setStep(step + 1))} style={{ flex: 2 }} />
          : <GoldButton label="Confirmar Marcação" icon="check" loading={saving} onPress={confirm} style={{ flex: 2 }} />}
      </View>
    </View>
  );
}
