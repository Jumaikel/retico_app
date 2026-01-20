import React from "react";
import { Redirect } from "expo-router";

type TestTarget = "AUTH_LOGIN" | "PLAYER_TABS_HOME" | "ADMIN_TABS_DASHBOARD";

const TEST_SCREEN: TestTarget = "PLAYER_TABS_HOME";

export default function Index() {
  if (TEST_SCREEN === "AUTH_LOGIN") {
    return <Redirect href="/(auth)/login" />;
  }

  if (TEST_SCREEN === "ADMIN_TABS_DASHBOARD") {
    return <Redirect href="/(admin)/(tabs)/schedule" />;
  }

  return <Redirect href="/(player)/(tabs)/home" />;
}
