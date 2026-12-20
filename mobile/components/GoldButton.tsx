import { Pressable, Text } from 'react-native';
import { Colors } from '../constants/theme';

export function GoldButton({ label, onPress }: { label: string; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ backgroundColor: Colors.gold, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}>
      <Text style={{ color: Colors.ink, fontWeight: '700', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}
