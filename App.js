import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { PackingProvider } from './src/context/PackingContext';
import { TasksProvider } from './src/context/TasksContext';
import { RootNavigator } from './src/navigation';
import { colors } from './src/theme/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <TasksProvider>
          <PackingProvider>
            <View style={styles.root}>
              <RootNavigator />
            </View>
          </PackingProvider>
        </TasksProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.canvas,
  },
});
