import { View, Text } from 'react-native';
import { Colors, BRAND } from '../constants/theme';
import { Brasao } from './ui';

export function Brand({ small }: { small?: boolean }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Brasao size={small ? 72 : 140} />
      <Text style={{ color: Colors.gold, fontSize: small ? 18 : 26, fontWeight: '800', letterSpacing: 2 }}>
        {BRAND.name}
      </Text>
      <Text style={{ color: Colors.muted, fontSize: small ? 8 : 10, letterSpacing: 4 }}>{BRAND.tagline}</Text>
    </View>
  );
}
