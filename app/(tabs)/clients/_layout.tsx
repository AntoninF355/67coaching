import { Stack } from 'expo-router';

// Anchor the roster (index) as the base of this stack. Without this, opening a
// client from another tab (e.g. the dashboard) pushes the detail screen with no
// list beneath it — leaving the Clients tab stuck on a client with no "+".
export const unstable_settings = {
  initialRouteName: 'index',
};

export default function ClientsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
