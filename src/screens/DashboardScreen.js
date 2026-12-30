import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AppButton,
  DashboardCard,
  DatePickerField,
  MilestoneRow,
  ProgressBar,
  QuickActionCard,
  StatCard,
} from '../components';
import { useAuth } from '../context/AuthContext';
import { usePacking } from '../context/PackingContext';
import { useTasks } from '../context/TasksContext';
import { TASK_CATEGORY_META } from '../models';
import {
  borderWidth,
  colors,
  components,
  layout,
  radius,
  shadows,
  spacing,
  tokens,
  typography,
} from '../theme/theme';
import {
  formatMoveDate,
  getDefaultMoveDate,
  getFirstName,
  getGreeting,
  getMoveCountdown,
  getStartOfDay,
  getUserInitials,
  validateISODate,
} from '../utils/dashboardHelpers';

const QUICK_ACTIONS = [
  {
    key: 'packing',
    badgeText: 'PK',
    title: 'Packing List',
    subtitle: 'Organize items room by room',
    accentColor: colors.primary.main,
    softColor: colors.primary.soft,
  },
  {
    key: 'boxes',
    badgeText: 'BX',
    title: 'Box Labels',
    subtitle: 'Tag fragile & priority boxes',
    accentColor: colors.secondary.main,
    softColor: colors.secondary.soft,
  },
  {
    key: 'schedule',
    badgeText: 'SC',
    title: 'Move Schedule',
    subtitle: 'Plan key tasks & deadlines',
    accentColor: colors.accent.slate,
    softColor: colors.accent.slateSoft,
  },
  {
    key: 'utilities',
    badgeText: 'AD',
    title: 'Address Changes',
    subtitle: 'Postal, banks, work & more',
    accentColor: colors.accent.sage,
    softColor: colors.accent.sageSoft,
  },
];

const DATE_PRESETS = [
  { label: 'In 7 days', days: 7 },
  { label: 'In 14 days', days: 14 },
  { label: 'In 30 days', days: 30 },
  { label: 'In 60 days', days: 60 },
];

/**
 * DashboardScreen
 *
 * Authenticated MovingMate home dashboard featuring a personalised greeting,
 * moving-date countdown card, interactive relocation progress tracker,
 * reusable quick-action & stat cards, and logout confirmation.
 */
export default function DashboardScreen({
  navigation = null,
  onQuickAction = null,
}) {
  const { user, logout } = useAuth();
  const { sortedTasks, summary, toggleComplete } = useTasks();
  const { boxSummary, overallProgress } = usePacking();

  const [moveDate, setMoveDate] = useState(() => getDefaultMoveDate(18));

  const [isDateModalVisible, setIsDateModalVisible] = useState(false);
  const [draftDate, setDraftDate] = useState(moveDate);
  const [dateError, setDateError] = useState('');

  const greeting = useMemo(() => getGreeting(), []);
  const firstName = useMemo(() => getFirstName(user), [user]);
  const initials = useMemo(() => getUserInitials(user), [user]);
  const countdown = useMemo(() => getMoveCountdown(moveDate), [moveDate]);
  const formattedMoveDate = useMemo(() => formatMoveDate(moveDate), [moveDate]);
  const previewTasks = useMemo(() => sortedTasks.slice(0, 5), [sortedTasks]);

  const handleToggleMilestone = (id) => {
    toggleComplete(id);
  };

  const handleQuickActionPress = (action) => {
    if (onQuickAction) {
      onQuickAction(action.key, action);
      return;
    }

    if (action.key === 'schedule' && navigation?.navigate) {
      navigation.navigate('Timeline');
      return;
    }

    if (action.key === 'packing' && navigation?.navigate) {
      navigation.navigate('Packing', { groupBy: 'room' });
      return;
    }

    if (action.key === 'boxes' && navigation?.navigate) {
      navigation.navigate('BoxLabels');
      return;
    }

    if (action.key === 'utilities' && navigation?.navigate) {
      navigation.navigate('AddressChange');
      return;
    }

    Alert.alert(
      action.title,
      `${action.title} will be connected in an upcoming step.`
    );
  };

  const handleOpenDateModal = () => {
    setDraftDate(moveDate);
    setDateError('');
    setIsDateModalVisible(true);
  };

  const handleSaveCustomDate = () => {
    const trimmed = draftDate.trim();
    const validationError = validateISODate(trimmed, {
      required: true,
      fieldLabel: 'Moving date',
      minimumDate: getStartOfDay(),
    });
    if (validationError) {
      setDateError(validationError);
      return;
    }

    setMoveDate(trimmed);
    setDateError('');
    setIsDateModalVisible(false);
  };

  const handleConfirmLogout = () => {
    Alert.alert(
      'Log out of MovingMate?',
      'Your account stays saved locally so you can sign back in anytime.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => {
            logout();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Personalised Greeting Header */}
        <View style={styles.header}>
          <View style={styles.headerUserRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.greetingCopy}>
              <Text style={styles.overline}>{greeting.toUpperCase()}</Text>
              <Text style={styles.greetingTitle} numberOfLines={1}>
                Hello, {firstName}
              </Text>
              <Text style={styles.greetingSubtitle} numberOfLines={1}>
                {user?.email || 'Ready for a calm move?'}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.headerLogoutPill}
            onPress={handleConfirmLogout}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Log out"
          >
            <Text style={styles.headerLogoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        {/* Moving Date Countdown Hero Card */}
        <DashboardCard
          variant="hero"
          overline="MOVING DATE COUNTDOWN"
          title={formattedMoveDate}
          rightElement={
            <View style={styles.countdownBadge}>
              <Text style={styles.countdownBadgeText}>
                {countdown.badgeText}
              </Text>
            </View>
          }
          accessibilityLabel={`Moving date countdown: ${countdown.displayValue} ${countdown.unitLabel}`}
        >
          <View style={styles.countdownMainRow}>
            <Text style={styles.countdownNumber}>{countdown.displayValue}</Text>
            <View style={styles.countdownUnitCopy}>
              <Text style={styles.countdownUnit}>{countdown.unitLabel}</Text>
              <Text style={styles.countdownMessage}>{countdown.message}</Text>
            </View>
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.heroFooterRow}>
            <Text style={styles.heroFooterHint}>Plan stays flexible</Text>
            <TouchableOpacity
              style={styles.changeDateButton}
              onPress={handleOpenDateModal}
              hitSlop={tokens.hitSlop.sm}
              activeOpacity={tokens.opacity.pressed}
              accessibilityRole="button"
              accessibilityLabel="Change moving date"
            >
              <Text style={styles.changeDateText}>Adjust date</Text>
            </TouchableOpacity>
          </View>
        </DashboardCard>

        {/* Overview Stat Cards */}
        <View style={styles.statsRow}>
          <StatCard
            label="Tasks"
            value={`${summary.completed}/${summary.total}`}
            caption="completed"
            accentColor={colors.primary.main}
            softColor={colors.primary.soft}
            onPress={() => navigation?.navigate?.('Timeline')}
          />
          <StatCard
            label="Readiness"
            value={`${summary.percentage}%`}
            caption="overall"
            accentColor={colors.secondary.main}
            softColor={colors.secondary.soft}
            onPress={() => navigation?.navigate?.('Timeline')}
          />
          <StatCard
            label="Boxes"
            value={`${boxSummary.packedBoxes}/${boxSummary.totalBoxes}`}
            caption={`${overallProgress.percentage}% packed`}
            accentColor={colors.accent.slate}
            softColor={colors.accent.slateSoft}
            onPress={() => navigation?.navigate?.('BoxLabels')}
          />
        </View>

        {/* Relocation Progress Card */}
        <DashboardCard
          variant="elevated"
          overline="RELOCATION PROGRESS"
          title={`${summary.percentage}% ready to move`}
          subtitle={`${summary.completed} of ${summary.total} moving tasks completed`}
          rightElement={
            <View style={styles.percentPill}>
              <Text style={styles.percentPillText}>{summary.percentage}%</Text>
            </View>
          }
        >
          <ProgressBar
            progress={summary.percentage}
            height={10}
            fillColor={
              summary.percentage === 100
                ? colors.status.success.main
                : colors.primary.main
            }
            accessibilityLabel={`Relocation progress ${summary.percentage} percent`}
          />

          <View style={styles.milestoneList}>
            {previewTasks.map((item) => (
              <MilestoneRow
                key={item.id}
                title={item.title}
                category={TASK_CATEGORY_META[item.category]?.label || item.category}
                completed={item.isCompleted}
                onToggle={() => handleToggleMilestone(item.id)}
              />
            ))}
          </View>

          <Text style={styles.progressTip}>
            Tap any milestone above to update your progress.
          </Text>
        </DashboardCard>

        {/* Quick Actions Grid */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick actions</Text>
            <Text style={styles.sectionCaption}>Jump straight in</Text>
          </View>

          <View style={styles.quickActionsGrid}>
            {QUICK_ACTIONS.map((action) => (
              <QuickActionCard
                key={action.key}
                badgeText={action.badgeText}
                title={action.title}
                subtitle={action.subtitle}
                accentColor={action.accentColor}
                softColor={action.softColor}
                onPress={() => handleQuickActionPress(action)}
              />
            ))}
          </View>

          <DashboardCard
            variant="outlined"
            overline="ESSENTIAL SERVICES"
            title="Utility transfers"
            subtitle="Track electricity, water, gas, internet, and trash setup between addresses."
            rightElement={<Text style={styles.utilityArrow}>→</Text>}
            onPress={() => navigation?.navigate?.('Utilities')}
            accessibilityLabel="Open utility transfers screen"
          />

          <DashboardCard
            variant="primary"
            overline="DAY-OF RUNSHEET"
            title="Moving-day checklist"
            subtitle="Coordinate loading, transport, movers, keys, cleaning, and final inspection."
            rightElement={<Text style={styles.utilityArrow}>→</Text>}
            onPress={() => navigation?.navigate?.('MovingDay')}
            accessibilityLabel="Open moving-day checklist screen"
          />

          <DashboardCard
            variant="outlined"
            overline="FAMILY & HELPERS"
            title="Share responsibilities"
            subtitle="Add helpers, assign moving tasks, and track everyone’s completion status."
            rightElement={<Text style={styles.utilityArrow}>→</Text>}
            onPress={() => navigation?.navigate?.('Household')}
            accessibilityLabel="Open family and helper sharing screen"
          />

          <DashboardCard
            variant="warm"
            overline="ALERTS & SCHEDULING"
            title="Reminders & notifications"
            subtitle="Manage local alerts for deadlines, address changes, utilities, and moving day."
            rightElement={<Text style={styles.utilityArrow}>→</Text>}
            onPress={() => navigation?.navigate?.('Reminders')}
            accessibilityLabel="Open reminders and notifications screen"
          />

          <DashboardCard
            variant="elevated"
            overline="SUMMARY & SEARCH"
            title="Relocation report"
            subtitle="View overall progress, packing status, pending transfers, and upcoming deadlines."
            rightElement={<Text style={styles.utilityArrow}>→</Text>}
            onPress={() => navigation?.navigate?.('Reports')}
            accessibilityLabel="Open relocation summary report screen"
          />
        </View>

        {/* Calm Moving Tip Card */}
        <DashboardCard
          variant="warm"
          overline="MOVING DAY TIP"
          title="Pack an essentials box"
          subtitle="Keep chargers, toiletries, basic tools, snacks, and important documents in one clearly marked box you open first."
        />

        {/* Account Logout Card */}
        <View style={styles.footerActions}>
          <AppButton
            title="Log Out"
            variant="outline"
            onPress={handleConfirmLogout}
            accessibilityLabel="Log out with confirmation"
          />
          <Text style={styles.footerHint}>
            Signed in as {user?.email || 'MovingMate member'}
          </Text>
        </View>
      </ScrollView>

      {/* Adjust Moving Date Modal */}
      <Modal
        visible={isDateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsDateModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setIsDateModalVisible(false)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={styles.modalOverline}>TARGET DATE</Text>
            <Text style={styles.modalTitle}>Adjust moving date</Text>
            <Text style={styles.modalSubtitle}>
              Select your target moving date or pick a quick preset below.
            </Text>

            <DatePickerField
              label="Moving date"
              value={draftDate}
              onChange={(iso) => {
                setDraftDate(iso);
                if (dateError) setDateError('');
              }}
              placeholder="Choose moving date"
              helperText="Dates are formatted consistently across Android & iOS."
              error={dateError}
              required
              preventPastDates
              presets={DATE_PRESETS}
              accessibilityLabel="Target moving date"
            />

            <View style={styles.modalButtonRow}>
              <AppButton
                title="Cancel"
                variant="ghost"
                fullWidth={false}
                onPress={() => setIsDateModalVisible(false)}
                style={styles.modalButtonFlex}
              />
              <AppButton
                title="Save Date"
                fullWidth={false}
                onPress={handleSaveCustomDate}
                style={styles.modalButtonFlex}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.base,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
    maxWidth: layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },

  // Greeting Header
  header: {
    ...components.rowBetween,
    gap: spacing.md,
  },
  headerUserRow: {
    ...components.row,
    gap: spacing.md,
    flex: 1,
  },
  avatar: {
    width: tokens.avatarSizes.lg,
    height: tokens.avatarSizes.lg,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
    borderWidth: borderWidth.medium,
    borderColor: colors.primary.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.styles.title,
    color: colors.primary.dark,
    fontWeight: typography.weights.bold,
  },
  greetingCopy: {
    flex: 1,
    gap: 1,
  },
  overline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
  },
  greetingTitle: {
    ...typography.styles.h2,
    color: colors.text.primary,
  },
  greetingSubtitle: {
    ...typography.styles.caption,
    color: colors.text.secondary,
  },
  headerLogoutPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.background.surface,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    ...shadows.xs,
  },
  headerLogoutText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },

  // Countdown Hero Card
  countdownBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.light,
  },
  countdownBadgeText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.contrast,
  },
  countdownMainRow: {
    ...components.row,
    alignItems: 'flex-end',
    gap: spacing.base,
  },
  countdownNumber: {
    fontSize: 52,
    lineHeight: 56,
    fontWeight: typography.weights.bold,
    color: colors.primary.contrast,
    letterSpacing: -1.5,
  },
  countdownUnitCopy: {
    flex: 1,
    gap: 2,
    paddingBottom: spacing.xs,
  },
  countdownUnit: {
    ...typography.styles.title,
    color: colors.primary.contrast,
  },
  countdownMessage: {
    ...typography.styles.bodySmall,
    color: colors.primary.soft,
  },
  heroDivider: {
    height: borderWidth.thin,
    backgroundColor: colors.primary.light,
    opacity: 0.6,
  },
  heroFooterRow: {
    ...components.rowBetween,
  },
  heroFooterHint: {
    ...typography.styles.caption,
    color: colors.primary.soft,
  },
  changeDateButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.dark,
  },
  changeDateText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.contrast,
  },

  // Stats Row
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },

  // Progress Card
  percentPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
  },
  percentPillText: {
    ...typography.styles.label,
    color: colors.primary.dark,
  },
  milestoneList: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  progressTip: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
  },

  // Quick Actions Section
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    ...components.rowBetween,
  },
  sectionTitle: {
    ...typography.styles.h3,
    color: colors.text.primary,
  },
  sectionCaption: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  utilityArrow: {
    fontSize: 18,
    color: colors.primary.main,
    fontWeight: typography.weights.semibold,
    alignSelf: 'center',
  },

  // Footer
  footerActions: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  footerHint: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
  },

  // Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
  },
  modalCard: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
    ...shadows.lg,
  },
  modalOverline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
  },
  modalTitle: {
    ...typography.styles.h2,
    marginTop: -spacing.xs,
  },
  modalSubtitle: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  presetChip: {
    ...components.chip.base,
    backgroundColor: colors.primary.soft,
    borderColor: colors.primary.muted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  presetChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  modalButtonFlex: {
    flex: 1,
  },
});
