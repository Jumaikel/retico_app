import { Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomePage() {
  return (
    <SafeAreaView style={{ flex: 1, alignItems: "center" }}>
      <Text>Home</Text>
    </SafeAreaView>
  );
}
