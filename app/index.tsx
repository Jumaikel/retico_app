/**
 * Entry Point
 * Decide la ruta inicial basado en el estado de autenticación y onboarding
 */

import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { colors } from '@/styles/theme';

export default function Index() {
  const router = useRouter();
  const { user, isAuthenticated, setLoading } = useAuthStore();

  useEffect(() => {
    // Simular chequeo inicial (aquí iría lógica de AsyncStorage)
    const initializeAuth = async () => {
      try {
        // TODO: Check AsyncStorage para sesión guardada
        // TODO: Check si es primera vez
        
        // Por ahora, setear loading a false después de un momento
        setTimeout(() => {
          setLoading(false);
          
          // TODO: Check si es primera vez (AsyncStorage)
          const isFirstTime = false;

          if (isFirstTime) {
            router.replace('/(onboarding)/first-splash');
          } else if (!isAuthenticated) {
            // No autenticado - ir como guest a explorar canchas
            router.replace('/(app)/(player-tabs)/home');
          } else {
            // Autenticado - verificar rol
            const isAdmin = false; // user?.roleId === ADMIN_ROLE_ID

            if (isAdmin) {
              router.replace('/(app)/(admin-tabs)/dashboard');
            } else {
              router.replace('/(app)/(player-tabs)/home');
            }
          }
        }, 100);
      } catch (error) {
        console.error('Error initializing auth:', error);
        setLoading(false);
        router.replace('/(app)/(player-tabs)/home');
      }
    };

    initializeAuth();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.brand.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
