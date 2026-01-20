import { Tabs } from "expo-router";

export default function PlayerTabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="schedule"
        options={{
          title: "Panel",
        }}
      />

      <Tabs.Screen
        name="courts"
        options={{
          title: "Canchas",
        }}
      />

      <Tabs.Screen
        name="reservations"
        options={{
          title: "Reservas",
        }}
      />

      <Tabs.Screen
        name="reports"
        options={{
          title: "Reportes",
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Perfil",
        }}
      />
    </Tabs>
  );
}
