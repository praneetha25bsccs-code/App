import { Platform } from 'react-native';
import { isFutureTrigger } from '../utils/notificationHelpers';

let handlerConfigured = false;

/**
 * Safely loads `expo-notifications` so the app remains stable on Web
 * or in environments where the native module is not yet installed.
 */
function getNotificationsModule() {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line global-require
    return require('expo-notifications');
  } catch {
    return null;
  }
}

export function isLocalNotificationsAvailable() {
  return Boolean(getNotificationsModule());
}

/**
 * Configures foreground notification display behavior once per launch.
 */
export function configureNotificationHandler() {
  const Notifications = getNotificationsModule();
  if (!Notifications || handlerConfigured) return false;

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    handlerConfigured = true;
    return true;
  } catch {
    return false;
  }
}

/**
 * Checks current notification permission status safely.
 * Returns 'granted' | 'denied' | 'undetermined' | 'unavailable'.
 */
export async function getNotificationPermissionStatus() {
  const Notifications = getNotificationsModule();
  if (!Notifications) return 'unavailable';

  try {
    const settings = await Notifications.getPermissionsAsync();
    if (settings?.granted || settings?.status === 'granted') return 'granted';
    if (settings?.status === 'denied') return 'denied';
    return 'undetermined';
  } catch {
    return 'unavailable';
  }
}

/**
 * Requests local notification permissions and creates the Android channel.
 */
export async function requestNotificationPermission() {
  const Notifications = getNotificationsModule();
  if (!Notifications) {
    return {
      status: 'unavailable',
      granted: false,
      message:
        'Install expo-notifications (`npx expo install expo-notifications`) to enable native device alerts.',
    };
  }

  try {
    configureNotificationHandler();

    if (Platform.OS === 'android' && Notifications.setNotificationChannelAsync) {
      await Notifications.setNotificationChannelAsync('movingmate-reminders', {
        name: 'MovingMate Reminders',
        importance: Notifications.AndroidImportance?.HIGH ?? 4,
        sound: 'default',
        vibrationPattern: [0, 200, 150, 200],
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    let finalStatus = existing?.status;
    let granted = Boolean(existing?.granted || finalStatus === 'granted');

    if (!granted && existing?.canAskAgain !== false) {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested?.status;
      granted = Boolean(requested?.granted || finalStatus === 'granted');
    }

    return {
      status: granted ? 'granted' : finalStatus === 'denied' ? 'denied' : 'undetermined',
      granted,
      message: granted
        ? 'Notifications are enabled for your moving reminders.'
        : 'Permission was denied. Enable notifications in device Settings anytime.',
    };
  } catch {
    return {
      status: 'unavailable',
      granted: false,
      message: 'Could not request notification permissions on this device.',
    };
  }
}

/**
 * Safely schedules a single local notification reminder.
 * Validates trigger time is in the future and never throws unhandled rejections.
 */
export async function scheduleLocalReminder(candidate, existingNotificationId = null) {
  const Notifications = getNotificationsModule();
  const triggerDate = new Date(candidate?.triggerAt || '');

  if (!isFutureTrigger(triggerDate)) {
    return {
      ok: false,
      notificationId: null,
      error: 'Reminder date has already passed.',
    };
  }

  if (!Notifications) {
    // Graceful simulated scheduling in preview / web environments
    return {
      ok: true,
      simulated: true,
      notificationId: `sim-${candidate.key}`,
      error: null,
    };
  }

  try {
    if (existingNotificationId && !String(existingNotificationId).startsWith('sim-')) {
      await Notifications.cancelScheduledNotificationAsync(existingNotificationId).catch(
        () => {}
      );
    }

    const trigger =
      Platform.OS === 'android'
        ? { date: triggerDate, channelId: 'movingmate-reminders' }
        : { date: triggerDate };

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: candidate.title,
        body: candidate.body,
        sound: true,
        data: {
          reminderKey: candidate.key,
          type: candidate.type,
          sourceId: candidate.sourceId,
        },
      },
      trigger,
    });

    return {
      ok: true,
      simulated: false,
      notificationId,
      error: null,
    };
  } catch {
    return {
      ok: false,
      notificationId: null,
      error: 'Unable to schedule this reminder right now.',
    };
  }
}

/**
 * Cancels a single scheduled local notification safely.
 */
export async function cancelLocalReminder(notificationId) {
  if (!notificationId || String(notificationId).startsWith('sim-')) {
    return { ok: true };
  }
  const Notifications = getNotificationsModule();
  if (!Notifications) return { ok: true };

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to cancel this reminder.' };
  }
}

/**
 * Cancels all scheduled MovingMate notifications safely.
 */
export async function cancelAllLocalReminders() {
  const Notifications = getNotificationsModule();
  if (!Notifications) return { ok: true };

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to clear scheduled notifications.' };
  }
}
