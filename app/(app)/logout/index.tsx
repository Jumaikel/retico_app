/**
 * Logout Screen
 * Cerrar sesión
 */

import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { colors, spacing } from '@/styles/theme';

export default function LogoutScreen() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    const handleLogout = async () => {
      await logout();
      router.replace('/(app)/(player-tabs)/home');
    };

    handleLogout();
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
