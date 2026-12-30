import React from 'react';
import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { colors, spacing, typography } from '../theme/theme';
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

function SessionLoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />
      <ActivityIndicator size="large" color={colors.primary.main} />
      <Text style={styles.loadingText}>Restoring your workspace…</Text>
    </View>
  );
}

/**
 * RootNavigator
 *
 * Waits for local session restoration, then switches declaratively between
 * AuthStack (Welcome, Login, Register) and AppStack (authenticated screens).
 */
export default function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <SessionLoadingScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.background.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
  },
});
