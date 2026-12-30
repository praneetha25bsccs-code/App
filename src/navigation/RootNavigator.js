import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import LoadingScreen from '../screens/LoadingScreen';
import { colors } from '../theme/theme';
import AppStack from './AppStack';
import AuthStack from './AuthStack';

const navigationTheme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary.main,
    background: colors.background.canvas,
    card: colors.background.surface,
    text: colors.text.primary,
    border: colors.border.subtle,
    notification: colors.secondary.main,
  },
};

/**
 * RootNavigator
 *
 * Displays LoadingScreen while restoring any saved session from AsyncStorage,
 * then automatically routes authenticated users to AppStack and unauthenticated
 * users to AuthStack. Conditional rendering resets stack history on auth changes.
 */
export default function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen message="Checking your session…" />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
