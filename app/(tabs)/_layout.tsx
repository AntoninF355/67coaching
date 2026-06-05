import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/components/icon';
import { Colors, font } from '@/constants/theme';

const TABS = [
  { id: 'index',    icon: 'home',      label: 'TODAY' },
  { id: 'clients',  icon: 'clients',   label: 'CLIENTS' },
  { id: 'plans',    icon: 'dumbbell',  label: 'PLANS' },
  { id: 'fuel',     icon: 'nutrition', label: 'FUEL' },
  { id: 'calendar', icon: 'calendar',  label: 'CAL' },
];

export default function TabLayout() {
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={({ route }) => {
        const tab = TABS.find((t) => t.id === route.name);
        return {
          headerShown: false,
          tabBarActiveTintColor: Colors.lime,
          tabBarInactiveTintColor: 'rgba(255,255,255,0.5)',
          tabBarStyle: {
            backgroundColor: Colors.forest,
            height: 72 + bottom,
            paddingTop: 11,
            paddingBottom: bottom,
            paddingHorizontal: 6,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            borderTopWidth: 0,
            position: 'absolute',
            elevation: 0,
          },
          tabBarLabelStyle: {
            fontFamily: font(800),
            fontSize: 9,
            letterSpacing: 0.4,
            marginTop: 3,
          },
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={tab?.icon ?? 'home'}
              size={22}
              color={color}
              strokeWidth={focused ? 2.2 : 1.9}
            />
          ),
          tabBarLabel: tab?.label ?? route.name.toUpperCase(),
        };
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen key={t.id} name={t.id} />
      ))}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
