import React, { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { colors } from './src/theme/theme';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('welcome');

  const handleOpenWelcome = () => setCurrentScreen('welcome');
  const handleOpenLogin = () => setCurrentScreen('login');
  const handleOpenRegister = () => setCurrentScreen('register');

  const handleLoginSubmit = ({ email }) => {
    Alert.alert(
      'Welcome back!',
      `Signed in as ${email}. The dashboard will be connected next.`
    );
  };

  const handleRegisterSubmit = ({ name, email }) => {
    Alert.alert(
      'Account created!',
      `Welcome to MovingMate, ${name} (${email}). Let's plan your move next.`,
      [{ text: 'Log In', onPress: handleOpenLogin }]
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
          onBack={handleOpenWelcome}
          onLogin={handleLoginSubmit}
          onNavigateToRegister={handleOpenRegister}
          onForgotPassword={handleForgotPassword}
        />
      ) : currentScreen === 'register' ? (
        <RegisterScreen
          onBack={handleOpenWelcome}
          onRegister={handleRegisterSubmit}
          onNavigateToLogin={handleOpenLogin}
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
