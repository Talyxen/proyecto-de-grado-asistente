import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';

// Import Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import DiagnosticScreen from '../screens/DiagnosticScreen';
import GuideScreen from '../screens/GuideScreen';
import RemindersScreen from '../screens/RemindersScreen';
import FaqScreen from '../screens/FaqScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: '#3182CE' }}>
      <Tab.Screen name="Inicio" component={HomeScreen} options={{ tabBarIcon: () => <Text>🏠</Text> }} />
      <Tab.Screen name="Recordatorios" component={RemindersScreen} options={{ tabBarIcon: () => <Text>🔔</Text> }} />
      <Tab.Screen name="FAQ" component={FaqScreen} options={{ tabBarIcon: () => <Text>❓</Text> }} />
    </Tab.Navigator>
  );
}

function ProtectedStackNavigator({ initialRouteName }: { initialRouteName: "Diagnostic" | "MainTabs" }) {
  return (
    <Stack.Navigator initialRouteName={initialRouteName} screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Diagnostic" component={DiagnosticScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Guide" component={GuideScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  // Si no hay perfil aún pero hay sesión, podríamos mostrar un loader. 
  // Para simplificar, asumiremos que si session existe, el perfil cargará pronto.
  const hasCompletedDiagnostic = profile?.diagnostic_completed === true;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          // Rutas Protegidas (Usuario logueado)
          <Stack.Screen name="Protected">
            {() => <ProtectedStackNavigator initialRouteName={hasCompletedDiagnostic ? "MainTabs" : "Diagnostic"} />}
          </Stack.Screen>
        ) : (
          // Rutas Públicas (Usuario no logueado)
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
