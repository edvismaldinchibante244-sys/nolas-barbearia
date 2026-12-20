import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { C, DISPLAY } from '../constants/theme';
import { Brand, Muted, GoldButton, GhostButton, Divider, Photo } from '../components/ui';
import { api } from '../services/api';

const { height } = Dimensions.get('window');

export default function Welcome() {
  const [cover, setCover] = useState<string | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api.get('/gallery')
      .then((r) => setCover(r.data?.[0]?.url))
      .catch(() => {})
      .finally(() => setTimeout(() => setReady(true), 600));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: C.ink }}>
      {/* fundo: foto real da galeria (ou gradiente elegante) */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <Photo uri={cover} radius={0} style={{ width: '100%', height: height * 0.62 }} fallbackIcon="content-cut" />
        <LinearGradient colors={['rgba(11,11,13,.2)', 'rgba(11,11,13,.85)', C.ink]} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: height * 0.62 }} />
      </View>

      <View style={{ flex: 1, justifyContent: 'space-between', paddingHorizontal: 28, paddingTop: 90, paddingBottom: 48 }}>
        <View style={{ alignItems: 'center' }}>
          <Brand />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}>
            <MaterialCommunityIcons name="rhombus-outline" size={8} color={C.gold} />
            <Muted size={10} style={{ letterSpacing: 3 }}>ESTILO · CONFIANÇA · ELEGÂNCIA</Muted>
            <MaterialCommunityIcons name="rhombus-outline" size={8} color={C.gold} />
          </View>
        </View>

        <View>
          {!ready ? (
            <View style={{ alignItems: 'center', gap: 14 }}>
              <ActivityIndicator color={C.gold} size="large" />
              <Muted>Bem-vindo...</Muted>
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              <View style={{ alignItems: 'center', marginBottom: 10 }}>
                <View style={{ alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <View><Muted size={26} style={{ fontFamily: DISPLAY, color: C.cream, textAlign: 'center' }}>Mais que um corte,</Muted></View>
                  </View>
                  <Muted size={26} style={{ fontFamily: DISPLAY, color: C.gold, fontStyle: 'italic' }}>um estilo de vida.</Muted>
                </View>
              </View>
              <GoldButton label="Entrar na minha conta" icon="arrow-right" onPress={() => router.push('/(auth)/login')} />
              <GhostButton label="Criar conta" icon="account-plus-outline" onPress={() => router.push('/(auth)/register')} />
              <Divider style={{ marginTop: 18 }} />
              <Muted size={11} style={{ textAlign: 'center', marginTop: 10 }}>Beira · Moçambique</Muted>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
