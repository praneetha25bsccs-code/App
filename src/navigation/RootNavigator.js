import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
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
 * Switches declaratively between AuthStack (Welcome, Login, Register)
 * and AppStack (authenticated screens) based on AuthContext state.
 */
export default function RootNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
