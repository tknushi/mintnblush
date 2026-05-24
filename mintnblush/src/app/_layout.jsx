import { Stack } from "expo-router";
import { TravelProvider } from "../context/TravelContext";

export default function RootLayout() {
  return (
    <TravelProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </TravelProvider>
  );
}
