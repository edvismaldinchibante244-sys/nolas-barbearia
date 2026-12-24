import { useState } from 'react';
import { View, TextInput, Alert, ScrollView, Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, R } from '../../constants/theme';
import { Brand, Title, Muted, GoldButton } from '../../components/ui';
import { api } from '../../services/api';

function Campo({ icon, ...props }: any) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#121216', borderColor: 'rgba(212,175,55,0.28)', borderWidth: 1, borderRadius: R.md, paddingHorizontal: 14, marginTop: 12 }}>
      <MaterialCommunityIcons name={icon} size={19} color={C.gold} />
      <TextInput placeholderTextColor={C.muted} autoCapitalize="none" style={{ flex: 1, color: C.cream, paddingVertical: 14, paddingLeft: 10, fontSize: 15 }} {...props} />
    </View>
  );
}

export default function Recuperar() {
  const [passo, setPasso] = useState<1 | 2>(1);
  const [identifier, setId] = useState('');
  const [code, setCode] = useState('');
  const [pwd, setPwd] = useState('');
  const [pwd2, setPwd2] = useState('');
  const [loading, setLoading] = useState(false);
  const falha = (e: any, t: string) => Alert.alert('Erro', e?.response?.data?.message || t);

  async function pedir() {
    if (!identifier.trim()) return Alert.alert('Atenção', 'Indique o seu email ou telefone.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { identifier: identifier.trim() });
      setPasso(2);
      Alert.alert('Veja o seu email', data?.message);
    } catch (e) { falha(e, 'Não foi possível enviar o código. Tente novamente.'); }
    finally { setLoading(false); }
  }

  async function alterar() {
    if (!/^\d{6}$/.test(code)) return Alert.alert('Atenção', 'O código tem 6 dígitos.');
    if (pwd.length < 8) return Alert.alert('Atenção', 'A nova senha deve ter pelo menos 8 caracteres.');
    if (pwd !== pwd2) return Alert.alert('Atenção', 'As senhas não coincidem.');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { identifier: identifier.trim(), code, password: pwd });
      Alert.alert('Senha alterada', 'Já pode entrar com a nova senha.');
      router.replace('/(auth)/login');
    } catch (e) { falha(e, 'Código inválido ou expirado.'); }
    finally { setLoading(false); }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.ink }} contentContainerStyle={{ padding: 24, paddingTop: 56, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Brand />
      <View style={{ marginTop: 32, alignItems: 'center' }}>
        <Title size={28}>Recuperar senha</Title>
        <Muted style={{ marginTop: 4, textAlign: 'center' }}>{passo === 1 ? 'Enviamos um código para o email da sua conta' : 'Escreva o código que recebeu e a nova senha'}</Muted>
      </View>
      <View style={{ marginTop: 14 }}>
        {passo === 1 ? (
          <Campo icon="email-outline" placeholder="Email ou telefone" value={identifier} onChangeText={setId} />
        ) : (<>
          <Campo icon="shield-key-outline" placeholder="Código de 6 dígitos" keyboardType="number-pad" maxLength={6} value={code} onChangeText={(t: string) => setCode(t.replace(/\D/g, ''))} />
          <Campo icon="lock-outline" placeholder="Nova senha" secureTextEntry value={pwd} onChangeText={setPwd} />
          <Campo icon="lock-outline" placeholder="Confirmar nova senha" secureTextEntry value={pwd2} onChangeText={setPwd2} />
        </>)}
      </View>
      <GoldButton label={passo === 1 ? 'Enviar código' : 'Alterar senha'} loading={loading} onPress={passo === 1 ? pedir : alterar} style={{ marginTop: 22, borderRadius: R.pill }} />
      {passo === 2 && (
        <Pressable onPress={() => { setPasso(1); setCode(''); }} style={{ alignItems: 'center', marginTop: 20, padding: 8 }}>
          <Text style={{ color: C.gold, fontSize: 14, fontWeight: '600' }}>Pedir novo código</Text>
        </Pressable>
      )}
      <Pressable onPress={() => router.back()} style={{ alignItems: 'center', marginTop: 12, padding: 8 }}>
        <Text style={{ color: C.muted, fontSize: 14 }}>Voltar a entrar</Text>
      </Pressable>
    </ScrollView>
  );
}
