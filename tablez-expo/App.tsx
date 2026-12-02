import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Bell, Bookmark, GitCompare, Search } from 'lucide-react-native';
import { TablezProvider, useTablez } from './src/context/TablezContext';
import { MainTabParamList, RootStackParamList } from './src/navigation/types';
import { AlertsScreen } from './src/screens/AlertsScreen';
import { CompareScreen } from './src/screens/CompareScreen';
import { MethodScreen } from './src/screens/MethodScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { PlayerProfileScreen } from './src/screens/PlayerProfileScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { ShortlistScreen } from './src/screens/ShortlistScreen';
import { COLORS, FONTS } from './src/theme/colors';

SplashScreen.preventAutoHideAsync().catch(() => {});

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const TABLEZ_NAV_THEME = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.background,
    card: COLORS.background,
    text: COLORS.textMain,
    border: COLORS.border,
    primary: COLORS.green,
  },
};

const MainTabs: React.FC = () => {
  const { alerts } = useTablez();
  const unreadCount = alerts.filter((a) => !a.read).length;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.background,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: COLORS.green,
        tabBarInactiveTintColor: COLORS.textSoft,
        tabBarLabelStyle: {
          fontFamily: FONTS.medium,
          fontSize: 11,
        },
      }}
    >
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          tabBarAccessibilityLabel: 'Search players tab',
          tabBarIcon: ({ color, size }) => <Search size={size - 2} color={color} />,
        }}
      />
      <Tab.Screen
        name="Compare"
        component={CompareScreen}
        options={{
          tabBarAccessibilityLabel: 'Compare players tab',
          tabBarIcon: ({ color, size }) => <GitCompare size={size - 2} color={color} />,
        }}
      />
      <Tab.Screen
        name="Shortlist"
        component={ShortlistScreen}
        options={{
          tabBarAccessibilityLabel: 'Shortlists tab',
          tabBarIcon: ({ color, size }) => <Bookmark size={size - 2} color={color} />,
        }}
      />
      <Tab.Screen
        name="Alerts"
        component={AlertsScreen}
        options={{
          tabBarAccessibilityLabel: 'Stat alerts tab',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.green,
            color: COLORS.background,
            fontFamily: FONTS.bold,
            fontSize: 10,
          },
          tabBarIcon: ({ color, size }) => <Bell size={size - 2} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
};

const AppShell: React.FC = () => {
  const { ready, profile } = useTablez();
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (ready && fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [ready, fontsLoaded]);

  if (!ready || !fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={COLORS.green} />
      </View>
    );
  }

  if (!profile) {
    return <OnboardingScreen />;
  }

  return (
    <NavigationContainer theme={TABLEZ_NAV_THEME}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="PlayerProfile" component={PlayerProfileScreen} />
        <Stack.Screen name="Method" component={MethodScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <TablezProvider>
        <StatusBar style="light" backgroundColor={COLORS.background} />
        <AppShell />
      </TablezProvider>
    </SafeAreaProvider>
  );
}
