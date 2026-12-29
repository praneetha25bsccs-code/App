import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { colors } from './src/theme/theme';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('welcome');

  const handleOpenLogin = () => setCurrentScreen('login');
  const handleBackToWelcome = () => setCurrentScreen('welcome');

  const handleOpenRegister = () => {
    Alert.alert(
      'Create Account',
      'Registration screen will be connected in the next step.'
    );
  };

  const handleLoginSubmit = ({ email }) => {
    Alert.alert(
      'Welcome back!',
      `Signed in as ${email}. The dashboard will be connected next.`
    );
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Reset Password',
      'Password reset flow will be connected in a future step.'
    );
  };

  return (
    <View style={styles.root}>
      {currentScreen === 'login' ? (
        <LoginScreen
          onBack={handleBackToWelcome}
          onLogin={handleLoginSubmit}
          onNavigateToRegister={handleOpenRegister}
          onForgotPassword={handleForgotPassword}
        />
      ) : (
        <WelcomeScreen
          onLogin={handleOpenLogin}
          onRegister={handleOpenRegister}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.canvas,
  },
});
