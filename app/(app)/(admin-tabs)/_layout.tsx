/**
 * Admin Tabs Layout
 * Navegación por tabs para administradores de canchas
 */

import { Tabs } from "expo-router";
import {
  LayoutGrid,
  MapPin,
  Bell,
  BarChart3,
  MessageSquare,
  Users,
} from "lucide-react-native";
import { colors, spacing } from "@/styles/theme";

export default function AdminTabsLayout() {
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
        name="dashboard"
        options={{
          title: "Panel",
          tabBarIcon: ({ color, size, focused }) => (
            <LayoutGrid
              size={size - 2}
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="courts"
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
        name="reservations"
        options={{
          title: "Reservas",
          tabBarIcon: ({ color, size, focused }) => (
            <Bell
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
        name="reports"
        options={{
          title: "Reportes",
          tabBarIcon: ({ color, size, focused }) => (
            <BarChart3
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
