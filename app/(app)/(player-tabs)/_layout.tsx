/**
 * Player Tabs Layout
 * Navegación por tabs para jugadores (incluye guests)
 */

import { Tabs } from "expo-router";
import {
  Home,
  MapPin,
  MessageSquare,
  Users,
  BookCheck,
} from "lucide-react-native";
import { colors, spacing } from "@/styles/theme";

function TabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        transform: focused ? "translateY(-4px)" : "translateY(0)",
        transition: "transform 0.2s ease",
      }}
    >
      {children}
    </div>
  );
}

export default function PlayerTabsLayout() {
  return (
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
          title: "Explorar",
          tabBarIcon: ({ color, size, focused }) => (
            <Home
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
          title: "Propuestas",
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

      <Tabs.Screen
        name="teams"
        options={{
          title: "Equipos",
          tabBarIcon: ({ color, size, focused }) => (
            <Users
              size={size - 2}
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />
    </Tabs>
  );
}
