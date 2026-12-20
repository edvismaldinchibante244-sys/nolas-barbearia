import { useState } from 'react';
import { View, TextInput, Alert, ScrollView, Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, R } from '../../constants/theme';
import { Brand, Title, Muted, GoldButton } from '../../components/ui';
import { api, saveSession } from '../../services/api';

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
        marginTop: 12,
      }}
    >
      <MaterialCommunityIcons name={icon} size={19} color={C.gold} />
      <TextInput
        placeholderTextColor={C.muted}
        style={{ flex: 1, color: C.cream, paddingVertical: 14, paddingLeft: 10, fontSize: 15 }}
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

function SocialButton({ icon, iconColor, label, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: '#141418',
        borderColor: pressed ? C.gold : 'rgba(212,175,55,0.2)',
        borderWidth: 1,
        borderRadius: R.md,
        paddingVertical: 13,
        marginTop: 10,
      })}
    >
      <MaterialCommunityIcons name={icon} size={20} color={iconColor} />
      <Text style={{ color: C.cream, fontSize: 15, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export default function Login() {
  const [identifier, setId] = useState('');
  const [password, setPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);

  async function onLogin() {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { identifier, password });
      await saveSession(data.accessToken, data.user);
      const dest =
        data.user.role === 'OWNER'
          ? '/(owner)/dashboard'
          : data.user.role === 'BARBER'
          ? '/(barber)/panel'
          : '/(client)/home';
      router.replace(dest as any);
    } catch (e: any) {
      Alert.alert('Erro', e?.response?.data?.message || 'Credenciais inválidas');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.ink }}
      contentContainerStyle={{ padding: 24, paddingTop: 56, paddingBottom: 40 }}
      keyboardShouldPersistTaps="handled"
    >
      <Brand />

      <View style={{ marginTop: 32, alignItems: 'center' }}>
        <Title size={28}>Entrar no Sistema</Title>
        <Muted style={{ marginTop: 4 }}>Acesse a sua conta</Muted>
      </View>

      <View style={{ marginTop: 14 }}>
        <Field
          icon="email-outline"
          placeholder="Email ou Telefone"
          autoCapitalize="none"
          value={identifier}
          onChangeText={setId}
        />
        <Field
          icon="lock-outline"
          placeholder="Senha"
          secureTextEntry={!showPwd}
          value={password}
          onChangeText={setPwd}
          rightIcon={showPwd ? 'eye-off-outline' : 'eye-outline'}
          onRightPress={() => setShowPwd((v) => !v)}
        />
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 14,
        }}
      >
        <Pressable
          onPress={() => setRemember((v) => !v)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
        >
          <View
            style={{
              width: 18,
              height: 18,
              borderRadius: 4,
              backgroundColor: remember ? C.gold : 'transparent',
              borderWidth: 1.5,
              borderColor: C.gold,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {remember ? <MaterialCommunityIcons name="check" size={13} color={C.ink} /> : null}
          </View>
          <Text style={{ color: C.cream, fontSize: 13 }}>Lembrar-me</Text>
        </Pressable>

        <Pressable onPress={() => Alert.alert('Recuperar Senha', 'Funcionalidade disponível em breve.')}>
          <Text style={{ color: C.gold, fontSize: 13, fontWeight: '600' }}>Esqueceu a senha?</Text>
        </Pressable>
      </View>

      <GoldButton
        label="Entrar  →"
        loading={loading}
        onPress={onLogin}
        style={{ marginTop: 22, borderRadius: R.pill }}
      />

      <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 22, gap: 10 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
        <Muted size={12}>ou continue com</Muted>
        <View style={{ flex: 1, height: 1, backgroundColor: C.line }} />
      </View>

      <SocialButton
        icon="google"
        iconColor="#EA4335"
        label="Google"
        onPress={() => Alert.alert('Google', 'Login social disponível em breve.')}
      />
      <SocialButton
        icon="facebook"
        iconColor="#1877F2"
        label="Facebook"
        onPress={() => Alert.alert('Facebook', 'Login social disponível em breve.')}
      />
      <SocialButton
        icon="apple"
        iconColor={C.cream}
        label="Apple"
        onPress={() => Alert.alert('Apple', 'Login social disponível em breve.')}
      />

      <Pressable onPress={() => router.push('/(auth)/register')} style={{ alignItems: 'center', marginTop: 24 }}>
        <Text style={{ color: C.muted, fontSize: 14 }}>
          Não tem conta? <Text style={{ color: C.gold, fontWeight: '700' }}>Criar conta</Text>
        </Text>
      </Pressable>
    </ScrollView>
  );
}
