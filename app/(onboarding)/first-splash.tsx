/**
 * First Splash Screen
 * Pantalla de bienvenida (se muestra solo la primera vez)
 */

import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, spacing, typography } from '@/styles/theme';
import { Button } from '@/components/ui/Button';

export default function FirstSplashScreen() {
  const router = useRouter();

  const handleGetStarted = () => {
    // TODO: Guardar en AsyncStorage que ya no es primera vez
    router.replace('/(auth)/login');
  };

  const handleExploreAsGuest = () => {
    // TODO: Guardar en AsyncStorage que ya no es primera vez
    router.replace('/(app)/(player-tabs)/home');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Bienvenido a ReTico</Text>
        <Text style={styles.description}>
          Encuentra y reserva canchas deportivas cerca de ti
        </Text>
      </View>

      <View style={styles.actions}>
        <Button onPress={handleGetStarted}>Comenzar</Button>
        <Button 
          onPress={handleExploreAsGuest}
          variant="outline"
        >
          Explorar como invitado
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    paddingHorizontal: spacing.screen.horizontal,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.variants.h1,
    color: colors.light.text.primary,
    marginBottom: spacing[4],
    textAlign: 'center',
  },
  description: {
    ...typography.variants.body,
    color: colors.light.text.secondary,
    textAlign: 'center',
  },
  actions: {
    paddingBottom: spacing[8],
    gap: spacing[3],
  },
});
