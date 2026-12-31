import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '../components/Badge';
import { CivicScreen } from '../screens/CivicScreen';
import { EntrepreneursScreen } from '../screens/EntrepreneursScreen';
import { PostScreen } from '../screens/PostScreen';
import { RentScreen } from '../screens/RentScreen';
import { ServicesScreen } from '../screens/ServicesScreen';
import { colors } from '../theme';

export type RootTabParamList = {
  Civic: undefined;
  Services: undefined;
  Rent: undefined;
  Local: undefined;
  Post: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const ICONS: Record<keyof RootTabParamList, [active: IconName, idle: IconName]> = {
  Civic: ['pulse', 'pulse-outline'],
  Services: ['construct', 'construct-outline'],
  Rent: ['home', 'home-outline'],
  Local: ['storefront', 'storefront-outline'],
  Post: ['add-circle', 'add-circle-outline'],
};

export function RootTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.slate,
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 58 + insets.bottom,
          paddingTop: 3,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700', lineHeight: 15 },
        tabBarAllowFontScaling: false,
        tabBarIcon: ({ focused, color }) => (
          <Ionicons name={ICONS[route.name][focused ? 0 : 1]} size={23} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Civic" component={CivicScreen} />
      <Tab.Screen name="Services" component={ServicesScreen} />
      <Tab.Screen name="Rent" component={RentScreen} />
      <Tab.Screen name="Local" component={EntrepreneursScreen} />
      <Tab.Screen name="Post" component={PostScreen} />
    </Tab.Navigator>
  );
}
