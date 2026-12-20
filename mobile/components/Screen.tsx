import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../constants/theme';

export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.ink }}>
      <View style={{ flex: 1, padding: 20 }}>{children}</View>
    </SafeAreaView>
  );
}
