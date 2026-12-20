import { useState } from 'react';
import { View, TextInput, Alert, ScrollView, Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, R } from '../../constants/theme';
import { Title, Muted, GoldButton } from '../../components/ui';
import { api, saveSession } from '../../services/api';

type AccountRole = 'CLIENT' | 'BARBER' | 'OWNER';

const ROLES: { key: AccountRole; label: string; sub: string; icon: any }[] = [
  { key: 'CLIENT', label: 'Cliente', sub: 'Marcar serviços', icon: 'account-outline' },
  { key: 'BARBER', label: 'Barbeiro', sub: 'Atender clientes', icon: 'content-cut' },
  { key: 'OWNER', label: 'Proprietário', sub: 'Gerir a barbearia', icon: 'crown-outline' },
];

function Field({ icon, rightIcon, onRightPress, ...props }: any) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#121216',
        borderColor: 'rgba(212,175,55,0.28)',
        borderWidth: 1,
        borderRadius: R.md,
        paddingHorizontal: 14,
        marginTop: 11,
      }}
    >
      <MaterialCommunityIcons name={icon} size={19} color={C.gold} />
      <TextInput
        placeholderTextColor={C.muted}
        style={{ flex: 1, color: C.cream, paddingVertical: 13, paddingLeft: 10, fontSize: 15 }}
        {...props}
      />
      {rightIcon ? (
        <Pressable onPress={onRightPress} hitSlop={10}>
          <MaterialCommunityIcons name={rightIcon} size={19} color={C.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

export default function Register() {
  const [role, setRole] = useState<AccountRole>('CLIENT');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [accepted, setAccepted] = useState(true);
  const [loading, setLoading] = useState(false);

  const set = (k: string) => (v: string) => setF((s) => ({ ...s, [k]: v }));

  async function onRegister() {
    if (!f.name.trim() || !f.email.trim() || !f.password) {
      Alert.alert('Atenção', 'Preencha nome, email e senha.');
      return;
    }
    if (f.password !== f.confirmPassword) {
      Alert.alert('Atenção', 'As senhas não coincidem.');
      return;
    }
    if (!accepted) {
      Alert.alert('Atenção', 'Aceite os Termos de Uso e a Política de Privacidade.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name: f.name,
        email: f.email,
        phone: f.phone ? `+258${f.phone.replace(/^\+?258/, '')}` : '',
        password: f.password,
        role,
      });
      await saveSession(data.accessToken, data.user);
      const dest =
        data.user.role === 'OWNER'
          ? '/(owner)/dashboard'
          : data.user.role === 'BARBER'
          ? '/(barber)/panel'
          : '/(client)/home';
      router.replace(dest as any);
    } catch (e: any) {
      Alert.alert('Erro', e?.response?.data?.message || 'Falha no registo');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.ink }}
      contentContainerStyle={{ padding: 24, paddingTop: 48, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ alignItems: 'center' }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: 'rgba(212,175,55,0.14)',
            borderWidth: 1,
            borderColor: 'rgba(212,175,55,0.35)',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 10,
          }}
        >
          <MaterialCommunityIcons name="account-plus-outline" size={22} color={C.gold} />
        </View>
        <Title size={27}>Criar Conta</Title>
        <Muted style={{ marginTop: 4 }}>Junte-se à Royal Cut</Muted>
      </View>

      <Text style={{ color: C.cream, fontSize: 13, fontWeight: '600', marginTop: 22, marginBottom: 10 }}>
        Tipo de Conta
      </Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {ROLES.map((item) => {
          const active = role === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setRole(item.key)}
              style={{
                flex: 1,
                backgroundColor: active ? 'rgba(212,175,55,0.12)' : '#121216',
                borderColor: active ? C.gold : C.line,
                borderWidth: active ? 1.5 : 1,
                borderRadius: R.md,
                paddingVertical: 12,
                paddingHorizontal: 6,
                alignItems: 'center',
              }}
            >
              <MaterialCommunityIcons
                name={item.icon}
                size={22}
                color={active ? C.gold : C.muted}
              />
              <Text
                style={{
                  color: active ? C.goldHi : C.cream,
                  fontSize: 13,
                  fontWeight: '700',
                  marginTop: 6,
                }}
              >
                {item.label}
              </Text>
              <Text
                numberOfLines={1}
                style={{ color: C.muted, fontSize: 10, marginTop: 2, textAlign: 'center' }}
              >
                {item.sub}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Field icon="account-outline" placeholder="Nome completo" value={f.name} onChangeText={set('name')} />
      <Field
        icon="email-outline"
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={f.email}
        onChangeText={set('email')}
      />

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#121216',
          borderColor: 'rgba(212,175,55,0.28)',
          borderWidth: 1,
          borderRadius: R.md,
          paddingHorizontal: 14,
          marginTop: 11,
        }}
      >
        <Text style={{ color: C.cream, fontSize: 14, fontWeight: '600', marginRight: 10 }}>
          🇲🇿 +258
        </Text>
        <View style={{ width: 1, height: 22, backgroundColor: C.line, marginRight: 10 }} />
        <TextInput
          placeholder="Telefone / WhatsApp"
          placeholderTextColor={C.muted}
          keyboardType="phone-pad"
          value={f.phone}
          onChangeText={set('phone')}
          style={{ flex: 1, color: C.cream, paddingVertical: 13, fontSize: 15 }}
        />
      </View>

      <Field
        icon="lock-outline"
        placeholder="Senha"
        secureTextEntry={!showPwd}
        value={f.password}
        onChangeText={set('password')}
        rightIcon={showPwd ? 'eye-off-outline' : 'eye-outline'}
        onRightPress={() => setShowPwd((v) => !v)}
      />
      <Field
        icon="lock-check-outline"
        placeholder="Confirmar senha"
        secureTextEntry={!showConfirm}
        value={f.confirmPassword}
        onChangeText={set('confirmPassword')}
        rightIcon={showConfirm ? 'eye-off-outline' : 'eye-outline'}
        onRightPress={() => setShowConfirm((v) => !v)}
      />

      <Pressable
        onPress={() => setAccepted((v) => !v)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}
      >
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 4,
            backgroundColor: accepted ? C.gold : 'transparent',
            borderWidth: 1.5,
            borderColor: C.gold,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {accepted ? <MaterialCommunityIcons name="check" size={13} color={C.ink} /> : null}
        </View>
        <Text style={{ color: C.muted, fontSize: 12, flex: 1 }}>
          Aceito os <Text style={{ color: C.cream, fontWeight: '600' }}>Termos de Uso</Text> e a{' '}
          <Text style={{ color: C.cream, fontWeight: '600' }}>Política de Privacidade</Text>
        </Text>
      </Pressable>

      <GoldButton
        label="Criar Conta  →"
        loading={loading}
        onPress={onRegister}
        style={{ marginTop: 20, borderRadius: R.pill }}
      />

      <Pressable onPress={() => router.push('/(auth)/login')} style={{ alignItems: 'center', marginTop: 20 }}>
        <Text style={{ color: C.muted, fontSize: 14 }}>
          Já tem uma conta? <Text style={{ color: C.gold, fontWeight: '700' }}>Entrar</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}
