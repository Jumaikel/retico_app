/**
 * Player Tabs Layout
 * Navegación por tabs para jugadores (incluye guests)
 */

import { View, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { MapPin, MessageSquare, Users, BookCheck } from "lucide-react-native";
import { colors, spacing } from "@/styles/theme";
import { AdsProvider, StickyBanner, BANNER_HEIGHT } from "@/features/ads";

export default function PlayerTabsLayout() {
  return (
    <AdsProvider>
      <View style={styles.container}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarShowLabel: true,
            tabBarLabelPosition: "below-icon",
            tabBarActiveTintColor: colors.brand.primary,
            tabBarInactiveTintColor: colors.light.text.tertiary,
            tabBarStyle: {
              backgroundColor: colors.light.surface.primary,
              borderTopColor: colors.light.border.light,
              borderTopWidth: 1,
              paddingBottom: spacing[1],
              paddingTop: spacing[1],
              height: 64,
              shadowColor: "transparent",
              shadowOpacity: 0,
              shadowRadius: 0,
              elevation: 0,
            },
            tabBarLabelStyle: {
              fontSize: 11,
              fontWeight: "500",
            },
          }}
        >
          <Tabs.Screen
            name="home"
            options={{
              title: "Canchas",
              tabBarIcon: ({ color, size, focused }) => (
                <MapPin
                  size={size - 2}
                  color={color}
                  strokeWidth={focused ? 2.5 : 2}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="proposals"
            options={{
              title: "Retos",
              tabBarIcon: ({ color, size, focused }) => (
                <Users
                  size={size - 2}
                  color={color}
                  strokeWidth={focused ? 2.5 : 2}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="messages"
            options={{
              title: "Mensajes",
              tabBarIcon: ({ color, size, focused }) => (
                <MessageSquare
                  size={size - 2}
                  color={color}
                  strokeWidth={focused ? 2.5 : 2}
                />
              ),
            }}
          />

          <Tabs.Screen
            name="reservations"
            options={{
              title: "Reservas",
              tabBarIcon: ({ color, size, focused }) => (
                <BookCheck
                  size={size - 2}
                  color={color}
                  strokeWidth={focused ? 2.5 : 2}
                />
              ),
            }}
          />
        </Tabs>

        {/* Banner sticky bottom - Solo si canShowAds = true */}
        <StickyBanner />
      </View>
    </AdsProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
