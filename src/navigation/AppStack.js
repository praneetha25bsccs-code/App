import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';
import TimelineScreen from '../screens/TimelineScreen';
import AddTaskScreen from '../screens/AddTaskScreen';
import PackingScreen from '../screens/PackingScreen';
import BoxLabelsScreen from '../screens/BoxLabelsScreen';
import AddressChangeScreen from '../screens/AddressChangeScreen';
import UtilitiesScreen from '../screens/UtilitiesScreen';
import MovingDayScreen from '../screens/MovingDayScreen';
import HouseholdScreen from '../screens/HouseholdScreen';
import RemindersScreen from '../screens/RemindersScreen';
import ReportsScreen from '../screens/ReportsScreen';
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
      initialRouteName={ROUTES.DASHBOARD}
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
        name={ROUTES.DASHBOARD}
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.TIMELINE}
        component={TimelineScreen}
        options={{
          title: 'Timeline',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.ADD_TASK}
        component={AddTaskScreen}
        options={{
          title: 'Add Task',
          headerShown: false,
          animation: 'slide_from_bottom',
        }}
      />
      <Stack.Screen
        name={ROUTES.PACKING}
        component={PackingScreen}
        options={{
          title: 'Packing Inventory',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.BOX_LABELS}
        component={BoxLabelsScreen}
        options={{
          title: 'Box Labels',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.ADDRESS_CHANGE}
        component={AddressChangeScreen}
        options={{
          title: 'Address Changes',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.UTILITIES}
        component={UtilitiesScreen}
        options={{
          title: 'Utilities',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.MOVING_DAY}
        component={MovingDayScreen}
        options={{
          title: 'Moving Day',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.HOUSEHOLD}
        component={HouseholdScreen}
        options={{
          title: 'Household & Helpers',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.REMINDERS}
        component={RemindersScreen}
        options={{
          title: 'Reminders & Alerts',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name={ROUTES.REPORTS}
        component={ReportsScreen}
        options={{
          title: 'Relocation Report',
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}
