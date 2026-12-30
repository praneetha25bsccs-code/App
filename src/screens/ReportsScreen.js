import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  AppInput,
  DashboardCard,
  EmptyState,
  ProgressBar,
  StatCard,
} from '../components';
import { usePacking } from '../context/PackingContext';
import { useTasks } from '../context/TasksContext';
import {
  SAMPLE_ADDRESS_CHANGES,
  SAMPLE_MOVING_DAY_TASKS,
  SAMPLE_UTILITY_TRANSFERS,
} from '../models';
import {
  borderWidth,
  cardStyles,
  colors,
  components,
  layout,
  radius,
  shadows,
  spacing,
  tokens,
  typography,
} from '../theme/theme';
import { formatShortDate } from '../utils/dashboardHelpers';
import {
  buildRelocationReport,
  filterReportItems,
  formatReportShareText,
  REPORT_STATUSES,
  REPORT_TYPE_META,
  REPORT_TYPES,
} from '../utils/reportHelpers';

const TYPE_FILTERS = [
  { key: REPORT_TYPES.ALL, label: 'All' },
  { key: REPORT_TYPES.TASK, label: 'Tasks' },
  { key: REPORT_TYPES.PACKING, label: 'Packing' },
  { key: REPORT_TYPES.BOX, label: 'Boxes' },
  { key: REPORT_TYPES.ADDRESS, label: 'Address' },
  { key: REPORT_TYPES.UTILITY, label: 'Utilities' },
  { key: REPORT_TYPES.MOVING_DAY, label: 'Move day' },
];

const STATUS_FILTERS = [
  { key: REPORT_STATUSES.ALL, label: 'All' },
  { key: REPORT_STATUSES.PENDING, label: 'Pending' },
  { key: REPORT_STATUSES.COMPLETED, label: 'Done' },
  { key: REPORT_STATUSES.OVERDUE, label: 'Overdue' },
];

/**
 * ReportsScreen
 *
 * Summary dashboard showing overall relocation progress, completed tasks,
 * packing status, pending transfers, upcoming deadlines, live search,
 * multi-facet filters, polished empty states, and responsive styling.
 */
export default function ReportsScreen({
  navigation = null,
  onBack = null,
}) {
  const { width } = useWindowDimensions();
  const isWide = width >= 540;

  const { tasks } = useTasks();
  const { items: packingItems, boxes } = usePacking();

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState(REPORT_TYPES.ALL);
  const [statusFilter, setStatusFilter] = useState(REPORT_STATUSES.ALL);

  const report = useMemo(
    () =>
      buildRelocationReport({
        tasks,
        packingItems,
        boxes,
        addressChanges: SAMPLE_ADDRESS_CHANGES,
        utilities: SAMPLE_UTILITY_TRANSFERS,
        movingDayTasks: SAMPLE_MOVING_DAY_TASKS,
      }),
    [tasks, packingItems, boxes]
  );

  const filteredItems = useMemo(
    () =>
      filterReportItems(report.items, {
        query,
        typeFilter,
        statusFilter,
      }),
    [report.items, query, typeFilter, statusFilter]
  );

  const hasActiveFilters =
    Boolean(query.trim()) ||
    typeFilter !== REPORT_TYPES.ALL ||
    statusFilter !== REPORT_STATUSES.ALL;

  const resetFilters = () => {
    setQuery('');
    setTypeFilter(REPORT_TYPES.ALL);
    setStatusFilter(REPORT_STATUSES.ALL);
  };

  const handleShareReport = async () => {
    try {
      await Share.share({
        title: 'MovingMate Relocation Summary',
        message: formatReportShareText(report),
      });
    } catch {
      Alert.alert(
        'Unable to share',
        'Please try sharing your relocation report again.'
      );
    }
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

        <TouchableOpacity
          style={styles.sharePill}
          onPress={handleShareReport}
          hitSlop={tokens.hitSlop.sm}
          activeOpacity={tokens.opacity.pressed}
          accessibilityRole="button"
          accessibilityLabel="Share relocation summary report"
        >
          <Text style={styles.sharePillText}>Share report</Text>
        </TouchableOpacity>
      </View>

      {/* Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>RELOCATION REPORT</Text>
        <Text style={styles.title}>Progress summary</Text>
        <Text style={styles.subtitle}>
          Track every task, box, transfer, and deadline in one calm overview.
        </Text>
      </View>

      {/* Hero Overall Readiness Card */}
      <DashboardCard
        variant="hero"
        overline="OVERALL READINESS"
        title={`${report.overallPercentage}% move-ready`}
        subtitle={`${report.totalCompleted} of ${report.totalItems} items complete across all checklists`}
        rightElement={
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>
              {report.overdueCount > 0
                ? `${report.overdueCount} overdue`
                : 'On track'}
            </Text>
          </View>
        }
      >
        <ProgressBar
          progress={report.overallPercentage}
          height={12}
          trackColor={colors.primary.dark}
          fillColor={colors.primary.contrast}
          accessibilityLabel={`Overall relocation readiness ${report.overallPercentage} percent`}
        />
      </DashboardCard>

      {/* Responsive KPI Cards Grid */}
      <View style={[styles.kpiGrid, isWide && styles.kpiGridWide]}>
        <StatCard
          label="Tasks done"
          value={`${report.tasksDone}/${report.tasksTotal}`}
          caption="timeline"
          accentColor={colors.primary.main}
          softColor={colors.primary.soft}
          style={isWide ? styles.kpiItemWide : styles.kpiItem}
        />
        <StatCard
          label="Packing"
          value={`${report.packingDone}/${report.packingTotal}`}
          caption={`${report.itemsPacked} items · ${report.boxesPacked} boxes`}
          accentColor={colors.secondary.main}
          softColor={colors.secondary.soft}
          style={isWide ? styles.kpiItemWide : styles.kpiItem}
        />
        <StatCard
          label="Transfers"
          value={String(report.pendingTransfers)}
          caption="pending"
          accentColor={colors.accent.honey}
          softColor={colors.accent.honeySoft}
          style={isWide ? styles.kpiItemWide : styles.kpiItem}
        />
        <StatCard
          label="Deadlines"
          value={String(report.upcomingDeadlines.length)}
          caption="upcoming"
          accentColor={colors.accent.slate}
          softColor={colors.accent.slateSoft}
          style={isWide ? styles.kpiItemWide : styles.kpiItem}
        />
      </View>

      {/* Module Breakdown Card */}
      <DashboardCard
        variant="elevated"
        overline="CATEGORY BREAKDOWN"
        title="Progress by area"
      >
        <View style={styles.breakdownList}>
          {report.breakdowns.map((row) => (
            <View key={row.key} style={styles.breakdownItem}>
              <View style={styles.breakdownLabelRow}>
                <Text style={styles.breakdownLabel}>{row.label}</Text>
                <Text style={styles.breakdownValue}>
                  {row.completed}/{row.total} ({row.percentage}%)
                </Text>
              </View>
              <ProgressBar
                progress={row.percentage}
                height={8}
                fillColor={row.accent}
                accessibilityLabel={`${row.label} ${row.percentage} percent`}
              />
            </View>
          ))}
        </View>
      </DashboardCard>

      {/* Upcoming Deadlines Preview (shown when unfiltered) */}
      {!hasActiveFilters && report.upcomingDeadlines.length > 0 ? (
        <DashboardCard
          variant="warm"
          overline="UPCOMING DEADLINES"
          title="Next items coming up"
          subtitle={`${report.upcomingDeadlines.length} dated ${
            report.upcomingDeadlines.length === 1 ? 'item' : 'items'
          } remaining`}
        >
          <View style={styles.deadlineList}>
            {report.upcomingDeadlines.slice(0, 4).map((item) => (
              <View key={`dl-${item.key}`} style={styles.deadlineRow}>
                <View style={styles.deadlineCopy}>
                  <Text style={styles.deadlineTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.deadlineSub} numberOfLines={1}>
                    {REPORT_TYPE_META[item.type]?.label || item.type}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.deadlineDatePill,
                    item.status === REPORT_STATUSES.OVERDUE &&
                      styles.deadlineDateOverdue,
                  ]}
                >
                  {formatShortDate(item.dueDate)}
                </Text>
              </View>
            ))}
          </View>
        </DashboardCard>
      ) : null}

      {/* Search & Filters Section */}
      <View style={styles.searchBlock}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>All move items</Text>
          <Text style={styles.sectionCount}>
            {filteredItems.length} {filteredItems.length === 1 ? 'match' : 'matches'}
          </Text>
        </View>

        <AppInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search tasks, rooms, boxes, providers…"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search relocation report items"
          rightAccessory={
            query ? (
              <TouchableOpacity
                onPress={() => setQuery('')}
                hitSlop={tokens.hitSlop.sm}
                style={styles.clearPill}
              >
                <Text style={styles.clearPillText}>Clear</Text>
              </TouchableOpacity>
            ) : null
          }
        />

        {/* Type Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {TYPE_FILTERS.map((opt) => {
            const isActive = typeFilter === opt.key;
            return (
              <TouchableOpacity
                key={`t-${opt.key}`}
                style={[
                  components.chip.base,
                  styles.filterChip,
                  isActive && components.chip.active,
                ]}
                onPress={() => setTypeFilter(opt.key)}
                activeOpacity={tokens.opacity.pressed}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Status Filter Pills */}
        <View style={styles.statusFilterRow}>
          {STATUS_FILTERS.map((opt) => {
            const isActive = statusFilter === opt.key;
            return (
              <TouchableOpacity
                key={`s-${opt.key}`}
                style={[
                  styles.statusChip,
                  isActive && styles.statusChipActive,
                ]}
                onPress={() => setStatusFilter(opt.key)}
                activeOpacity={tokens.opacity.pressed}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    isActive && styles.statusChipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );

  const renderItem = ({ item }) => {
    const typeMeta = REPORT_TYPE_META[item.type] || REPORT_TYPE_META.task;
    const isCompleted = item.status === REPORT_STATUSES.COMPLETED;
    const isOverdue = item.status === REPORT_STATUSES.OVERDUE;

    return (
      <View
        style={[
          cardStyles.compact,
          styles.itemCard,
          isCompleted && styles.itemCardDone,
          isOverdue && styles.itemCardOverdue,
        ]}
      >
        <View style={[styles.typeIndicator, { backgroundColor: typeMeta.dot }]} />

        <View style={styles.itemCopy}>
          <View style={styles.itemMetaRow}>
            <Text style={[styles.itemTypeLabel, { color: typeMeta.text }]}>
              {typeMeta.label}
            </Text>
            <Text style={styles.itemMeta}>{item.meta}</Text>
          </View>

          <Text
            style={[
              styles.itemTitle,
              isCompleted && styles.itemTitleDone,
            ]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text style={styles.itemSubtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>
        </View>

        <View
          style={[
            styles.itemStatusBadge,
            isCompleted
              ? styles.badgeDone
              : isOverdue
                ? styles.badgeOverdue
                : styles.badgePending,
          ]}
        >
          <Text
            style={[
              styles.itemStatusText,
              isCompleted
                ? styles.badgeDoneText
                : isOverdue
                  ? styles.badgeOverdueText
                  : styles.badgePendingText,
            ]}
          >
            {isCompleted ? 'Done' : isOverdue ? 'Overdue' : 'Pending'}
          </Text>
        </View>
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
        data={filteredItems}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <EmptyState
            badge="?"
            title="No matching records"
            subtitle={
              hasActiveFilters
                ? 'Try clearing your search text or adjusting your category and status filters.'
                : 'Add moving tasks, packing items, or transfers to populate your summary report.'
            }
            actionLabel={hasActiveFilters ? 'Reset filters' : null}
            onAction={hasActiveFilters ? resetFilters : null}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  sharePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.main,
    ...shadows.xs,
  },
  sharePillText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.contrast,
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

  heroBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.light,
  },
  heroBadgeText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.contrast,
  },

  // Responsive KPI Grid
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 2,
  },
  kpiGridWide: {
    flexWrap: 'nowrap',
  },
  kpiItem: {
    minWidth: '47%',
    flexBasis: '47%',
  },
  kpiItemWide: {
    flex: 1,
    minWidth: 0,
  },

  // Breakdown
  breakdownList: {
    gap: spacing.md,
  },
  breakdownItem: {
    gap: spacing.xs,
  },
  breakdownLabelRow: {
    ...components.rowBetween,
  },
  breakdownLabel: {
    ...typography.styles.bodySmall,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  breakdownValue: {
    ...typography.styles.caption,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },

  // Upcoming Deadlines
  deadlineList: {
    gap: spacing.sm,
  },
  deadlineRow: {
    ...components.rowBetween,
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.secondary.muted,
  },
  deadlineCopy: {
    flex: 1,
    gap: 1,
  },
  deadlineTitle: {
    ...typography.styles.bodySmall,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  deadlineSub: {
    ...typography.styles.caption,
    color: colors.secondary.dark,
  },
  deadlineDatePill: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    backgroundColor: colors.background.surface,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  deadlineDateOverdue: {
    backgroundColor: colors.status.error.soft,
    color: colors.status.error.text,
  },

  // Search & Filters
  searchBlock: {
    gap: spacing.sm + 2,
  },
  sectionHeader: {
    ...components.rowBetween,
  },
  sectionTitle: {
    ...typography.styles.h3,
  },
  sectionCount: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  clearPill: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.background.subtle,
  },
  clearPillText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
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
  statusFilterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusChip: {
    flex: 1,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.md,
    backgroundColor: colors.background.subtle,
    alignItems: 'center',
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
  },
  statusChipActive: {
    backgroundColor: colors.primary.main,
    borderColor: colors.primary.main,
  },
  statusChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  statusChipTextActive: {
    color: colors.primary.contrast,
  },

  // List Item
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  itemCardDone: {
    opacity: 0.88,
    borderColor: colors.status.success.border,
  },
  itemCardOverdue: {
    borderColor: colors.status.error.border,
  },
  typeIndicator: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: radius.pill,
  },
  itemCopy: {
    flex: 1,
    gap: 2,
  },
  itemMetaRow: {
    ...components.row,
    gap: spacing.sm,
  },
  itemTypeLabel: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  itemMeta: {
    ...typography.styles.caption,
    fontSize: 11,
    color: colors.text.tertiary,
  },
  itemTitle: {
    ...typography.styles.bodyMedium,
    color: colors.text.primary,
  },
  itemTitleDone: {
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  itemSubtitle: {
    ...typography.styles.caption,
    color: colors.text.secondary,
  },
  itemStatusBadge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  badgeDone: {
    backgroundColor: colors.status.success.soft,
  },
  badgeOverdue: {
    backgroundColor: colors.status.error.soft,
  },
  badgePending: {
    backgroundColor: colors.secondary.soft,
  },
  itemStatusText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  badgeDoneText: {
    color: colors.status.success.text,
  },
  badgeOverdueText: {
    color: colors.status.error.text,
  },
  badgePendingText: {
    color: colors.secondary.dark,
  },

  separator: {
    height: spacing.sm + 2,
  },
});
