import { Stack } from 'expo-router';

// The roster is the only screen in this tab now — the client detail lives at the
// root (app/client/[id]) so opening a client from any tab pushes a full screen
// above the tab bar instead of polluting this stack.
export default function ClientsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
