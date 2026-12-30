import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppButton,
  DashboardCard,
} from '../components';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TasksContext';
import {
  SAMPLE_ADDRESS_CHANGES,
  SAMPLE_MOVING_DAY_TASKS,
  SAMPLE_UTILITY_TRANSFERS,
} from '../models';
import {
  cancelAllLocalReminders,
  cancelLocalReminder,
  configureNotificationHandler,
  getNotificationPermissionStatus,
  requestNotificationPermission,
  scheduleLocalReminder,
} from '../services/notificationService';
import {
  borderWidth,
  cardStyles,
  colors,
  components,
  layout,
  radius,
  spacing,
  tokens,
  typography,
} from '../theme/theme';
import { getDefaultMoveDate } from '../utils/dashboardHelpers';
import {
  buildReminderCandidates,
  DEFAULT_REMINDER_PREFERENCES,
  formatReminderTrigger,
  getNotificationStorageKey,
  REMINDER_TYPE_META,
  VALID_REMINDER_TYPES,
} from '../utils/notificationHelpers';

/**
 * RemindersScreen
 *
 * Manages local notification permissions, category preferences, and scheduled
 * alerts for upcoming moving deadlines, address changes, utility transfers,
 * and moving-day tasks.
 */
export default function RemindersScreen({
  navigation = null,
  onBack = null,
}) {
  const { user } = useAuth();
  const { tasks } = useTasks();

  const [permissionStatus, setPermissionStatus] = useState('undetermined');
  const [preferences, setPreferences] = useState(DEFAULT_REMINDER_PREFERENCES);
  const [scheduledMap, setScheduledMap] = useState({});
  const [selectedType, setSelectedType] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const storageKey = useMemo(
    () => getNotificationStorageKey(user?.id || 'guest'),
    [user?.id]
  );

  const moveDateISO = useMemo(() => getDefaultMoveDate(18), []);

  const candidates = useMemo(
    () =>
      buildReminderCandidates({
        tasks,
        addressChanges: SAMPLE_ADDRESS_CHANGES,
        utilities: SAMPLE_UTILITY_TRANSFERS,
        movingDayTasks: SAMPLE_MOVING_DAY_TASKS,
        moveDateISO,
      }),
    [tasks, moveDateISO]
  );

  const visibleCandidates = useMemo(() => {
    if (selectedType === 'all') return candidates;
    return candidates.filter((item) => item.type === selectedType);
  }, [candidates, selectedType]);

  const scheduledCount = useMemo(
    () => candidates.filter((c) => Boolean(scheduledMap[c.key])).length,
    [candidates, scheduledMap]
  );

  // Hydrate permission status & saved schedule map
  useEffect(() => {
    let active = true;
    configureNotificationHandler();

    async function load() {
      const [status, raw] = await Promise.all([
        getNotificationPermissionStatus(),
        storageKey
          ? AsyncStorage.getItem(storageKey).catch(() => null)
          : Promise.resolve(null),
      ]);

      if (!active) return;

      setPermissionStatus(status);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed?.preferences) {
            setPreferences({
              ...DEFAULT_REMINDER_PREFERENCES,
              ...parsed.preferences,
            });
          }
          if (parsed?.scheduledMap && typeof parsed.scheduledMap === 'object') {
            setScheduledMap(parsed.scheduledMap);
          }
        } catch {
          // Ignore malformed persisted state safely
        }
      }
      setIsLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [storageKey]);

  const persistState = useCallback(
    async (nextPreferences, nextScheduledMap) => {
      if (!storageKey) return;
      try {
        await AsyncStorage.setItem(
          storageKey,
          JSON.stringify({
            version: 1,
            preferences: nextPreferences,
            scheduledMap: nextScheduledMap,
            updatedAt: new Date().toISOString(),
          })
        );
      } catch {
        setStatusMessage('Reminder preferences could not be saved locally.');
      }
    },
    [storageKey]
  );

  const handleRequestPermission = async () => {
    setIsWorking(true);
    const result = await requestNotificationPermission();
    setPermissionStatus(result.status);
    setStatusMessage(result.message);
    setIsWorking(false);
    return result;
  };

  const ensurePermission = async () => {
    if (permissionStatus === 'granted' || permissionStatus === 'unavailable') {
      return true;
    }
    const result = await handleRequestPermission();
    return result.granted || result.status === 'unavailable';
  };

  const handleTogglePreference = async (typeKey) => {
    const nextPrefs = {
      ...preferences,
      [typeKey]: !preferences[typeKey],
    };
    setPreferences(nextPrefs);

    // If turning off a category, safely cancel any scheduled alerts of that type
    let nextMap = { ...scheduledMap };
    if (!nextPrefs[typeKey]) {
      for (const candidate of candidates) {
        if (candidate.type === typeKey && nextMap[candidate.key]) {
          await cancelLocalReminder(nextMap[candidate.key]);
          delete nextMap[candidate.key];
        }
      }
      setScheduledMap(nextMap);
    }

    await persistState(nextPrefs, nextMap);
  };

  const handleToggleReminder = async (candidate) => {
    const existingId = scheduledMap[candidate.key];
    setStatusMessage('');

    if (existingId) {
      await cancelLocalReminder(existingId);
      const nextMap = { ...scheduledMap };
      delete nextMap[candidate.key];
      setScheduledMap(nextMap);
      await persistState(preferences, nextMap);
      return;
    }

    const allowed = await ensurePermission();
    if (!allowed) return;

    const result = await scheduleLocalReminder(candidate, existingId);
    if (!result.ok) {
      Alert.alert(
        'Could not schedule reminder',
        result.error || 'Please try again later.'
      );
      return;
    }

    const nextMap = {
      ...scheduledMap,
      [candidate.key]: result.notificationId,
    };
    setScheduledMap(nextMap);
    await persistState(preferences, nextMap);
    if (result.simulated) {
      setStatusMessage(
        'Preview mode: reminder saved locally. Install expo-notifications for native alerts.'
      );
    }
  };

  const handleScheduleAll = async () => {
    setStatusMessage('');
    const allowed = await ensurePermission();
    if (!allowed) return;

    setIsWorking(true);
    const nextMap = { ...scheduledMap };
    let scheduledNow = 0;
    let simulatedCount = 0;

    for (const candidate of candidates) {
      if (!preferences[candidate.type]) continue;
      if (nextMap[candidate.key]) continue;

      const result = await scheduleLocalReminder(candidate, null);
      if (result.ok) {
        nextMap[candidate.key] = result.notificationId;
        scheduledNow += 1;
        if (result.simulated) simulatedCount += 1;
      }
    }

    setScheduledMap(nextMap);
    await persistState(preferences, nextMap);
    setIsWorking(false);

    if (scheduledNow === 0) {
      setStatusMessage('All enabled upcoming reminders are already scheduled.');
    } else if (simulatedCount > 0) {
      setStatusMessage(
        `Saved ${scheduledNow} upcoming reminders in preview mode.`
      );
    } else {
      setStatusMessage(`Scheduled ${scheduledNow} upcoming notifications.`);
    }
  };

  const handleCancelAll = () => {
    Alert.alert(
      'Cancel all reminders?',
      'This will remove all currently scheduled MovingMate local alerts.',
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel All',
          style: 'destructive',
          onPress: async () => {
            setIsWorking(true);
            await cancelAllLocalReminders();
            setScheduledMap({});
            await persistState(preferences, {});
            setStatusMessage('All scheduled reminders have been cleared.');
            setIsWorking(false);
          },
        },
      ]
    );
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const canShowBack = Boolean(onBack || navigation?.canGoBack?.());

  if (isLoading) {
    return (
      <SafeAreaView style={components.screen}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.background.canvas}
        />
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={colors.primary.main} />
          <Text style={styles.loadingText}>Loading reminder settings…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const permissionBadge =
    permissionStatus === 'granted'
      ? { label: 'Enabled', bg: colors.status.success.soft, text: colors.status.success.text }
      : permissionStatus === 'denied'
        ? { label: 'Denied', bg: colors.status.error.soft, text: colors.status.error.text }
        : permissionStatus === 'unavailable'
          ? { label: 'Preview', bg: colors.accent.honeySoft, text: colors.status.warning.text }
          : { label: 'Needed', bg: colors.secondary.soft, text: colors.secondary.dark };

  const renderHeader = () => (
    <View style={styles.listHeader}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        {canShowBack ? (
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.backArrow}>←</Text>
            <Text style={styles.backText}>Dashboard</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}

        <View
          style={[
            styles.permissionPill,
            { backgroundColor: permissionBadge.bg },
          ]}
        >
          <Text
            style={[styles.permissionPillText, { color: permissionBadge.text }]}
          >
            Alerts: {permissionBadge.label}
          </Text>
        </View>
      </View>

      {/* Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>REMINDERS & NOTIFICATIONS</Text>
        <Text style={styles.title}>Stay ahead of every date</Text>
        <Text style={styles.subtitle}>
          Schedule gentle local alerts for moving deadlines, address changes,
          utility transfers, and moving-day tasks.
        </Text>
      </View>

      {/* Permission Card */}
      <DashboardCard
        variant={permissionStatus === 'granted' ? 'primary' : 'warm'}
        overline="NOTIFICATION PERMISSION"
        title={
          permissionStatus === 'granted'
            ? 'Device alerts are ready'
            : permissionStatus === 'denied'
              ? 'Notifications are turned off'
              : permissionStatus === 'unavailable'
                ? 'Expo preview mode active'
                : 'Enable local notifications'
        }
        subtitle={
          permissionStatus === 'granted'
            ? `${scheduledCount} of ${candidates.length} upcoming reminders scheduled.`
            : permissionStatus === 'denied'
              ? 'Open device Settings to allow MovingMate alerts for upcoming deadlines.'
              : permissionStatus === 'unavailable'
                ? 'Install expo-notifications (`npx expo install expo-notifications`) to deliver native device alerts. Schedules are tracked safely below.'
                : 'Allow permission so MovingMate can gently remind you before important deadlines.'
        }
      >
        <View style={styles.permissionActions}>
          {permissionStatus !== 'granted' && permissionStatus !== 'unavailable' ? (
            <AppButton
              title="Enable Notifications"
              onPress={handleRequestPermission}
              loading={isWorking}
            />
          ) : null}

          <View style={styles.bulkButtonsRow}>
            <AppButton
              title="Schedule All"
              fullWidth={false}
              onPress={handleScheduleAll}
              loading={isWorking}
              style={styles.bulkButtonFlex}
            />
            <AppButton
              title="Cancel All"
              variant="outline"
              fullWidth={false}
              disabled={scheduledCount === 0 || isWorking}
              onPress={handleCancelAll}
              style={styles.bulkButtonFlex}
            />
          </View>
        </View>
      </DashboardCard>

      {statusMessage ? (
        <View style={styles.noticeBanner} accessibilityLiveRegion="polite">
          <Text style={styles.noticeText}>{statusMessage}</Text>
          <TouchableOpacity onPress={() => setStatusMessage('')}>
            <Text style={styles.noticeDismiss}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Category Preference Toggles */}
      <DashboardCard
        variant="default"
        overline="REMINDER TYPES"
        title="Alert preferences"
      >
        <View style={styles.prefsList}>
          {VALID_REMINDER_TYPES.map((typeKey) => {
            const meta = REMINDER_TYPE_META[typeKey];
            const isEnabled = Boolean(preferences[typeKey]);
            return (
              <View key={typeKey} style={styles.prefRow}>
                <View style={styles.prefLabelGroup}>
                  <View
                    style={[styles.prefDot, { backgroundColor: meta.dot }]}
                  />
                  <Text style={styles.prefLabel}>{meta.label}</Text>
                </View>

                <Switch
                  value={isEnabled}
                  onValueChange={() => handleTogglePreference(typeKey)}
                  trackColor={{
                    false: colors.background.muted,
                    true: colors.primary.muted,
                  }}
                  thumbColor={
                    isEnabled ? colors.primary.main : colors.background.surface
                  }
                />
              </View>
            );
          })}
        </View>
      </DashboardCard>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <TouchableOpacity
          style={[
            components.chip.base,
            styles.filterChip,
            selectedType === 'all' && components.chip.active,
          ]}
          onPress={() => setSelectedType('all')}
        >
          <Text
            style={[
              styles.filterChipText,
              selectedType === 'all' && styles.filterChipTextActive,
            ]}
          >
            All ({candidates.length})
          </Text>
        </TouchableOpacity>

        {VALID_REMINDER_TYPES.map((typeKey) => {
          const meta = REMINDER_TYPE_META[typeKey];
          const count = candidates.filter((c) => c.type === typeKey).length;
          const isActive = selectedType === typeKey;
          return (
            <TouchableOpacity
              key={`filter-${typeKey}`}
              style={[
                components.chip.base,
                styles.filterChip,
                isActive && {
                  backgroundColor: meta.bg,
                  borderColor: meta.dot,
                },
              ]}
              onPress={() => setSelectedType(typeKey)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  isActive && {
                    color: meta.text,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              >
                {meta.shortLabel} ({count})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming reminders</Text>
        <Text style={styles.sectionCount}>
          {scheduledCount} scheduled
        </Text>
      </View>
    </View>
  );

  const renderItem = ({ item }) => {
    const meta = REMINDER_TYPE_META[item.type] || REMINDER_TYPE_META.task;
    const isScheduled = Boolean(scheduledMap[item.key]);
    const triggerLabel = formatReminderTrigger(new Date(item.triggerAt));

    return (
      <View style={[cardStyles.default, styles.reminderCard]}>
        <View style={styles.reminderBody}>
          <View style={styles.reminderMetaRow}>
            <View style={[styles.typeBadge, { backgroundColor: meta.bg }]}>
              <View style={[styles.typeDot, { backgroundColor: meta.dot }]} />
              <Text style={[styles.typeText, { color: meta.text }]}>
                {meta.label}
              </Text>
            </View>

            {isScheduled ? (
              <Text style={styles.scheduledTag}>Scheduled</Text>
            ) : null}
          </View>

          <Text style={styles.reminderTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.reminderDescription} numberOfLines={2}>
            {item.body}
          </Text>
          <Text style={styles.triggerText}>Alert: {triggerLabel}</Text>
        </View>

        <Switch
          value={isScheduled}
          onValueChange={() => handleToggleReminder(item)}
          trackColor={{
            false: colors.background.muted,
            true: colors.primary.muted,
          }}
          thumbColor={
            isScheduled ? colors.primary.main : colors.background.surface
          }
          accessibilityLabel={`Toggle reminder for ${item.title}`}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <FlatList
        data={visibleCandidates}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No upcoming reminders</Text>
            <Text style={styles.emptySubtitle}>
              Complete tasks have no alerts, and past dates are automatically
              skipped.
            </Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.base,
    paddingBottom: spacing.xxl,
    maxWidth: layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  listHeader: {
    gap: spacing.lg,
    marginBottom: spacing.md,
  },

  topBar: {
    ...components.rowBetween,
  },
  backButton: {
    ...components.row,
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingRight: spacing.sm,
    minHeight: layout.minTouchTarget,
  },
  backArrow: {
    fontSize: 18,
    color: colors.primary.main,
    fontWeight: typography.weights.semibold,
  },
  backText: {
    ...typography.styles.bodyMedium,
    color: colors.primary.main,
  },
  permissionPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  permissionPillText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.bold,
  },

  headingSection: {
    gap: spacing.xs,
  },
  overline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
  },
  title: {
    ...typography.styles.h1,
  },
  subtitle: {
    ...typography.styles.body,
    color: colors.text.secondary,
  },

  permissionActions: {
    gap: spacing.sm,
  },
  bulkButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bulkButtonFlex: {
    flex: 1,
  },

  noticeBanner: {
    ...components.rowBetween,
    gap: spacing.sm,
    backgroundColor: colors.primary.soft,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  noticeText: {
    ...typography.styles.caption,
    color: colors.primary.dark,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  noticeDismiss: {
    ...typography.styles.caption,
    color: colors.primary.dark,
    fontWeight: typography.weights.bold,
  },

  prefsList: {
    gap: spacing.sm,
  },
  prefRow: {
    ...components.rowBetween,
    paddingVertical: spacing.xs,
  },
  prefLabelGroup: {
    ...components.row,
    gap: spacing.sm,
  },
  prefDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  prefLabel: {
    ...typography.styles.bodyMedium,
    color: colors.text.primary,
  },

  filterRow: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  filterChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: colors.primary.dark,
    fontWeight: typography.weights.semibold,
  },

  sectionHeader: {
    ...components.rowBetween,
    marginBottom: -spacing.xs,
  },
  sectionTitle: {
    ...typography.styles.h3,
  },
  sectionCount: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  separator: {
    height: spacing.md,
  },

  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.base,
  },
  reminderBody: {
    flex: 1,
    gap: spacing.xxs + 2,
  },
  reminderMetaRow: {
    ...components.row,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  typeBadge: {
    ...components.badge.base,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  typeDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  typeText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  scheduledTag: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.status.success.text,
  },
  reminderTitle: {
    ...typography.styles.title,
    fontSize: 15,
    color: colors.text.primary,
  },
  reminderDescription: {
    ...typography.styles.caption,
    color: colors.text.secondary,
  },
  triggerText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
    marginTop: 2,
  },

  emptyCard: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.lg,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  emptyTitle: {
    ...typography.styles.title,
  },
  emptySubtitle: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
