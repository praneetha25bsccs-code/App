import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import WelcomeScreen from './src/screens/WelcomeScreen';
import { colors } from './src/theme/theme';

export default function App() {
  const handleLogin = () => {
    Alert.alert(
      'Log In',
      'Login screen will be connected in the next step.'
    );
  };

  const handleRegister = () => {
    Alert.alert(
      'Create Account',
      'Registration screen will be connected in the next step.'
    );
  };

  return (
    <View style={styles.root}>
      <WelcomeScreen onLogin={handleLogin} onRegister={handleRegister} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.canvas,
  },
});
