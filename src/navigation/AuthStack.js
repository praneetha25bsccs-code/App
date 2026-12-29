import React from 'react';
import { Alert } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import { colors } from '../theme/theme';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

function WelcomeRoute({ navigation }) {
  return (
    <WelcomeScreen
      onLogin={() => navigation.navigate(ROUTES.LOGIN)}
      onRegister={() => navigation.navigate(ROUTES.REGISTER)}
    />
  );
}

function LoginRoute({ navigation }) {
  const { signIn } = useAuth();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.WELCOME);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Reset Password',
      'Password reset flow will be connected in a future step.'
    );
  };

  return (
    <LoginScreen
      onBack={handleBack}
      onLogin={signIn}
      onNavigateToRegister={() => navigation.navigate(ROUTES.REGISTER)}
      onForgotPassword={handleForgotPassword}
    />
  );
}

function RegisterRoute({ navigation }) {
  const { register } = useAuth();

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.WELCOME);
    }
  };

  return (
    <RegisterScreen
      onBack={handleBack}
      onRegister={register}
      onNavigateToLogin={() => navigation.navigate(ROUTES.LOGIN)}
    />
  );
}

/**
 * AuthStack
 *
 * Unauthenticated navigation stack containing Welcome, Login, and Register.
 */
export default function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName={ROUTES.WELCOME}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.canvas },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name={ROUTES.WELCOME} component={WelcomeRoute} />
      <Stack.Screen name={ROUTES.LOGIN} component={LoginRoute} />
      <Stack.Screen name={ROUTES.REGISTER} component={RegisterRoute} />
    </Stack.Navigator>
  );
}
