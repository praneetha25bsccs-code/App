import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import { colors, typography } from '../theme/theme';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

/**
 * AppStack
 *
 * Authenticated navigation stack for MovingMate core features.
 */
export default function AppStack() {
  return (
    <Stack.Navigator
      initialRouteName={ROUTES.HOME}
      screenOptions={{
        headerStyle: { backgroundColor: colors.background.surface },
        headerTintColor: colors.primary.main,
        headerTitleStyle: {
          ...typography.styles.title,
          color: colors.text.primary,
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name={ROUTES.HOME}
        component={HomeScreen}
        options={{
          title: 'MovingMate',
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}
