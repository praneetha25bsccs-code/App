import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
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
  AddressChangeCard,
  AppButton,
  AppInput,
  DashboardCard,
  DatePickerField,
  ProgressBar,
} from '../components';
import {
  ADDRESS_CATEGORIES,
  ADDRESS_CATEGORY_META,
  CHANGE_STATUS_META,
  CHANGE_STATUSES,
  createAddressChange,
  DEFAULT_ADDRESS_DETAILS,
  getAddressChangeSummary,
  getNextChangeStatus,
  getReminderDateISO,
  REMINDER_OPTION_META,
  REMINDER_OPTIONS,
  SAMPLE_ADDRESS_CHANGES,
  updateAddressChange,
  VALID_ADDRESS_CATEGORIES,
  VALID_CHANGE_STATUSES,
  VALID_REMINDER_OPTIONS,
  validateAddressChangeInput,
} from '../models';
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
import { formatMoveDate, getDefaultMoveDate } from '../utils/dashboardHelpers';

const DEADLINE_PRESETS = [
  { label: 'In 3 days', days: 3 },
  { label: 'In 7 days', days: 7 },
  { label: 'In 14 days', days: 14 },
  { label: 'In 30 days', days: 30 },
];

/**
 * AddressChangeScreen
 *
 * Manages address-change reminders across postal services, banks, workplaces,
 * subscriptions, and utilities. Displays editable address details, progress,
 * category filters, deadlines, reminder options, and add/edit/delete flows.
 */
export default function AddressChangeScreen({
  navigation = null,
  initialItems = SAMPLE_ADDRESS_CHANGES,
  initialAddresses = DEFAULT_ADDRESS_DETAILS,
  onBack = null,
}) {
  const [items, setItems] = useState(initialItems);
  const [currentAddress, setCurrentAddress] = useState(
    initialAddresses.currentAddress || ''
  );
  const [newAddress, setNewAddress] = useState(
    initialAddresses.newAddress || ''
  );
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Edit Move Addresses Modal
  const [isAddressModalVisible, setIsAddressModalVisible] = useState(false);
  const [draftCurrentAddress, setDraftCurrentAddress] = useState(currentAddress);
  const [draftNewAddress, setDraftNewAddress] = useState(newAddress);
  const [addressError, setAddressError] = useState('');

  // Add / Edit Reminder Modal
  const [isItemModalVisible, setIsItemModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [draftProviderName, setDraftProviderName] = useState('');
  const [draftCategory, setDraftCategory] = useState(ADDRESS_CATEGORIES.POSTAL);
  const [draftItemCurrentAddr, setDraftItemCurrentAddr] = useState('');
  const [draftItemNewAddr, setDraftItemNewAddr] = useState('');
  const [draftStatus, setDraftStatus] = useState(CHANGE_STATUSES.NOT_STARTED);
  const [draftDeadline, setDraftDeadline] = useState('');
  const [draftReminder, setDraftReminder] = useState(REMINDER_OPTIONS.THREE_DAYS);
  const [draftRefNumber, setDraftRefNumber] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const summary = useMemo(() => getAddressChangeSummary(items), [items]);

  const visibleItems = useMemo(() => {
    const filtered =
      selectedCategory === 'all'
        ? items
        : items.filter((item) => item.category === selectedCategory);

    return [...filtered].sort((a, b) => {
      const aDone = a.status === CHANGE_STATUSES.UPDATED ? 1 : 0;
      const bDone = b.status === CHANGE_STATUSES.UPDATED ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return a.deadline.localeCompare(b.deadline);
    });
  }, [items, selectedCategory]);

  const reminderPreviewDate = useMemo(
    () => getReminderDateISO(draftDeadline, draftReminder),
    [draftDeadline, draftReminder]
  );

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const openEditAddressesModal = () => {
    setDraftCurrentAddress(currentAddress);
    setDraftNewAddress(newAddress);
    setAddressError('');
    setIsAddressModalVisible(true);
  };

  const handleSaveAddresses = () => {
    const trimmedNew = draftNewAddress.trim();
    if (!trimmedNew) {
      setAddressError('Please enter your new address.');
      return;
    }
    const trimmedCurrent = draftCurrentAddress.trim();
    setCurrentAddress(trimmedCurrent);
    setNewAddress(trimmedNew);
    setItems((prev) =>
      prev.map((item) => ({
        ...item,
        currentAddress: trimmedCurrent || item.currentAddress,
        newAddress: item.status === CHANGE_STATUSES.UPDATED ? item.newAddress : trimmedNew,
      }))
    );
    setIsAddressModalVisible(false);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setDraftProviderName('');
    setDraftCategory(
      selectedCategory === 'all' ? ADDRESS_CATEGORIES.POSTAL : selectedCategory
    );
    setDraftItemCurrentAddr(currentAddress);
    setDraftItemNewAddr(newAddress);
    setDraftStatus(CHANGE_STATUSES.NOT_STARTED);
    setDraftDeadline(getDefaultMoveDate(14));
    setDraftReminder(REMINDER_OPTIONS.THREE_DAYS);
    setDraftRefNumber('');
    setDraftNotes('');
    setFormErrors({});
    setIsItemModalVisible(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setDraftProviderName(item.providerName);
    setDraftCategory(item.category);
    setDraftItemCurrentAddr(item.currentAddress || currentAddress);
    setDraftItemNewAddr(item.newAddress || newAddress);
    setDraftStatus(item.status);
    setDraftDeadline(item.deadline);
    setDraftReminder(item.reminderOption);
    setDraftRefNumber(item.referenceNumber || '');
    setDraftNotes(item.notes || '');
    setFormErrors({});
    setIsItemModalVisible(true);
  };

  const handleSaveItem = () => {
    const payload = {
      providerName: draftProviderName,
      category: draftCategory,
      currentAddress: draftItemCurrentAddr,
      newAddress: draftItemNewAddr,
      status: draftStatus,
      deadline: draftDeadline,
      reminderOption: draftReminder,
      referenceNumber: draftRefNumber,
      notes: draftNotes,
    };

    const validation = validateAddressChangeInput(payload);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    try {
      if (editingItem) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === editingItem.id
              ? updateAddressChange(item, payload)
              : item
          )
        );
      } else {
        const nextItem = createAddressChange(payload);
        setItems((prev) => [nextItem, ...prev]);
      }
      setIsItemModalVisible(false);
      setEditingItem(null);
    } catch (err) {
      setFormErrors({
        providerName: err?.message || 'Unable to save reminder.',
      });
    }
  };

  const handleCycleStatus = (itemId) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? updateAddressChange(item, {
              status: getNextChangeStatus(item.status),
            })
          : item
      )
    );
  };

  const handleConfirmDelete = (item) => {
    Alert.alert(
      'Delete reminder?',
      `Remove "${item.providerName}" from your address-change checklist?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setItems((prev) => prev.filter((entry) => entry.id !== item.id));
            if (editingItem?.id === item.id) {
              setIsItemModalVisible(false);
              setEditingItem(null);
            }
          },
        },
      ]
    );
  };

  const getCategoryCount = (key) => {
    if (key === 'all') return items.length;
    return items.filter((item) => item.category === key).length;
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
          style={styles.addPill}
          onPress={openAddModal}
          hitSlop={tokens.hitSlop.sm}
          activeOpacity={tokens.opacity.pressed}
          accessibilityRole="button"
          accessibilityLabel="Add address change reminder"
        >
          <Text style={styles.addPillText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>ADDRESS UPDATES</Text>
        <Text style={styles.title}>Address change reminders</Text>
        <Text style={styles.subtitle}>
          Keep postal services, banks, workplaces, subscriptions, and utilities
          updated before moving day.
        </Text>
      </View>

      {/* Address Details Card */}
      <DashboardCard
        variant="primary"
        overline="ADDRESS DETAILS"
        title="Move-to address"
        rightElement={
          <TouchableOpacity
            style={styles.editAddressPill}
            onPress={openEditAddressesModal}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Edit current and new address details"
          >
            <Text style={styles.editAddressText}>Edit</Text>
          </TouchableOpacity>
        }
      >
        <View style={styles.addressPair}>
          <View style={styles.addressBlock}>
            <Text style={styles.addressLabel}>CURRENT ADDRESS</Text>
            <Text style={styles.addressValue}>
              {currentAddress || 'Not set yet'}
            </Text>
          </View>

          <View style={styles.addressDivider} />

          <View style={styles.addressBlock}>
            <Text style={styles.addressLabel}>NEW ADDRESS</Text>
            <Text style={[styles.addressValue, styles.newAddressValue]}>
              {newAddress || 'Tap Edit to add your new address'}
            </Text>
          </View>
        </View>
      </DashboardCard>

      {/* Progress Summary Card */}
      <DashboardCard
        variant="elevated"
        overline="UPDATE PROGRESS"
        title={`${summary.updated} of ${summary.total} providers updated`}
        subtitle={`${summary.remindersEnabled} active ${
          summary.remindersEnabled === 1 ? 'reminder' : 'reminders'
        } scheduled`}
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
          accessibilityLabel={`Address change progress ${summary.percentage} percent`}
        />

        <View style={styles.statsRow}>
          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.status.success.soft },
            ]}
          >
            <Text
              style={[styles.statValue, { color: colors.status.success.text }]}
            >
              {summary.updated}
            </Text>
            <Text
              style={[styles.statLabel, { color: colors.status.success.text }]}
            >
              Updated
            </Text>
          </View>

          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.status.warning.soft },
            ]}
          >
            <Text
              style={[styles.statValue, { color: colors.status.warning.text }]}
            >
              {summary.inProgress}
            </Text>
            <Text
              style={[styles.statLabel, { color: colors.status.warning.text }]}
            >
              In progress
            </Text>
          </View>

          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.background.subtle },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.text.secondary }]}>
              {summary.notStarted}
            </Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>
              Pending
            </Text>
          </View>
        </View>
      </DashboardCard>

      {/* Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <TouchableOpacity
          style={[
            components.chip.base,
            styles.filterChip,
            selectedCategory === 'all' && components.chip.active,
          ]}
          onPress={() => setSelectedCategory('all')}
          activeOpacity={tokens.opacity.pressed}
        >
          <Text
            style={[
              styles.filterChipText,
              selectedCategory === 'all' && styles.filterChipTextActive,
            ]}
          >
            All ({getCategoryCount('all')})
          </Text>
        </TouchableOpacity>

        {VALID_ADDRESS_CATEGORIES.map((categoryKey) => {
          const meta = ADDRESS_CATEGORY_META[categoryKey];
          const isActive = selectedCategory === categoryKey;
          return (
            <TouchableOpacity
              key={categoryKey}
              style={[
                components.chip.base,
                styles.filterChip,
                isActive && {
                  backgroundColor: meta.bg,
                  borderColor: meta.dot,
                },
              ]}
              onPress={() => setSelectedCategory(categoryKey)}
              activeOpacity={tokens.opacity.pressed}
            >
              <View
                style={[styles.filterDot, { backgroundColor: meta.dot }]}
              />
              <Text
                style={[
                  styles.filterChipText,
                  isActive && {
                    color: meta.text,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              >
                {meta.shortLabel} ({getCategoryCount(categoryKey)})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>
          {selectedCategory === 'all'
            ? 'All providers'
            : ADDRESS_CATEGORY_META[selectedCategory]?.label}
        </Text>
        <Text style={styles.sectionCount}>
          {visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>No reminders in this category</Text>
      <Text style={styles.emptySubtitle}>
        Tap &quot;+ Add&quot; to track another postal service, bank, workplace,
        or subscription.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <FlatList
        data={visibleItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AddressChangeCard
            item={item}
            onCycleStatus={handleCycleStatus}
            onEdit={openEditModal}
            onDelete={handleConfirmDelete}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Edit Shared Move Addresses Modal */}
      <Modal
        visible={isAddressModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAddressModalVisible(false)}
      >
        <Pressable
          style={styles.centerModalBackdrop}
          onPress={() => setIsAddressModalVisible(false)}
        >
          <Pressable
            style={styles.centerModalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={styles.modalOverline}>ADDRESS DETAILS</Text>
            <Text style={styles.modalTitle}>Update move addresses</Text>
            <Text style={styles.modalSubtitle}>
              Updating your new address will sync pending provider reminders.
            </Text>

            <AppInput
              label="Current address"
              value={draftCurrentAddress}
              onChangeText={setDraftCurrentAddress}
              placeholder="Street, apartment, city"
            />

            <AppInput
              label="New address *"
              value={draftNewAddress}
              onChangeText={(text) => {
                setDraftNewAddress(text);
                if (addressError) setAddressError('');
              }}
              placeholder="New street, unit, city"
              error={addressError}
            />

            <View style={styles.modalActions}>
              <AppButton
                title="Cancel"
                variant="outline"
                fullWidth={false}
                onPress={() => setIsAddressModalVisible(false)}
                style={styles.modalActionFlex}
              />
              <AppButton
                title="Save Addresses"
                fullWidth={false}
                onPress={handleSaveAddresses}
                style={styles.modalActionFlex}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Add / Edit Provider Reminder Modal */}
      <Modal
        visible={isItemModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsItemModalVisible(false)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setIsItemModalVisible(false)}
        >
          <Pressable
            style={styles.sheetCard}
            onPress={(event) => event.stopPropagation()}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.sheetContent}
            >
              <Text style={styles.modalOverline}>
                {editingItem ? 'EDIT REMINDER' : 'NEW REMINDER'}
              </Text>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Update provider' : 'Add address reminder'}
              </Text>

              <AppInput
                label="Service / provider name *"
                value={draftProviderName}
                onChangeText={(text) => {
                  setDraftProviderName(text);
                  if (formErrors.providerName) {
                    setFormErrors((prev) => ({ ...prev, providerName: '' }));
                  }
                }}
                placeholder="e.g. National Postal Service, Bank, HR"
                error={formErrors.providerName}
              />

              {/* Category */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Category *</Text>
                <View style={styles.chipWrap}>
                  {VALID_ADDRESS_CATEGORIES.map((categoryKey) => {
                    const meta = ADDRESS_CATEGORY_META[categoryKey];
                    const isActive = draftCategory === categoryKey;
                    return (
                      <TouchableOpacity
                        key={categoryKey}
                        style={[
                          styles.optionChip,
                          isActive && {
                            backgroundColor: meta.bg,
                            borderColor: meta.dot,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => setDraftCategory(categoryKey)}
                      >
                        <Text
                          style={[
                            styles.optionChipText,
                            isActive && {
                              color: meta.text,
                              fontWeight: typography.weights.bold,
                            },
                          ]}
                        >
                          {meta.shortLabel}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Change Status */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Change status *</Text>
                <View style={styles.chipWrap}>
                  {VALID_CHANGE_STATUSES.map((statusKey) => {
                    const meta = CHANGE_STATUS_META[statusKey];
                    const isActive = draftStatus === statusKey;
                    return (
                      <TouchableOpacity
                        key={statusKey}
                        style={[
                          styles.optionChip,
                          styles.statusOptionChip,
                          isActive && {
                            backgroundColor: meta.bg,
                            borderColor: meta.border,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => setDraftStatus(statusKey)}
                      >
                        <Text
                          style={[
                            styles.optionChipText,
                            isActive && {
                              color: meta.text,
                              fontWeight: typography.weights.bold,
                            },
                          ]}
                        >
                          {meta.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Address Details */}
              <AppInput
                label="New address *"
                value={draftItemNewAddr}
                onChangeText={(text) => {
                  setDraftItemNewAddr(text);
                  if (formErrors.newAddress) {
                    setFormErrors((prev) => ({ ...prev, newAddress: '' }));
                  }
                }}
                placeholder="108 Cedar Ridge Lane, Unit 12"
                error={formErrors.newAddress}
              />

              <AppInput
                label="Current address (optional)"
                value={draftItemCurrentAddr}
                onChangeText={setDraftItemCurrentAddr}
                placeholder="412 Maplewood Ave, Apt 3B"
              />

              {/* Deadline */}
              <DatePickerField
                label="Deadline *"
                value={draftDeadline}
                onChange={(iso) => {
                  setDraftDeadline(iso);
                  if (formErrors.deadline) {
                    setFormErrors((prev) => ({ ...prev, deadline: '' }));
                  }
                }}
                placeholder="Choose deadline"
                preventPastDates={!editingItem}
                presets={DEADLINE_PRESETS}
                error={formErrors.deadline}
              />

              {/* Reminder Options */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Reminder option</Text>
                <View style={styles.chipWrap}>
                  {VALID_REMINDER_OPTIONS.map((reminderKey) => {
                    const meta = REMINDER_OPTION_META[reminderKey];
                    const isActive = draftReminder === reminderKey;
                    return (
                      <TouchableOpacity
                        key={reminderKey}
                        style={[
                          styles.optionChip,
                          isActive && styles.optionChipActive,
                        ]}
                        onPress={() => setDraftReminder(reminderKey)}
                      >
                        <Text
                          style={[
                            styles.optionChipText,
                            isActive && styles.optionChipTextActive,
                          ]}
                        >
                          {meta.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                {reminderPreviewDate ? (
                  <Text style={styles.reminderPreviewText}>
                    Reminder date: {formatMoveDate(reminderPreviewDate)}
                  </Text>
                ) : null}
              </View>

              <AppInput
                label="Confirmation / reference # (optional)"
                value={draftRefNumber}
                onChangeText={setDraftRefNumber}
                placeholder="e.g. USPS-482910"
                autoCapitalize="characters"
              />

              <AppInput
                label="Notes (optional)"
                value={draftNotes}
                onChangeText={setDraftNotes}
                placeholder="Add account notes or follow-up steps"
                multiline
                numberOfLines={2}
                textAlignVertical="top"
                style={styles.multilineInput}
              />

              <View style={styles.modalActions}>
                <AppButton
                  title="Cancel"
                  variant="outline"
                  fullWidth={false}
                  onPress={() => setIsItemModalVisible(false)}
                  style={styles.modalActionFlex}
                />
                <AppButton
                  title={editingItem ? 'Save Changes' : 'Save Reminder'}
                  fullWidth={false}
                  onPress={handleSaveItem}
                  style={styles.modalActionFlex}
                />
              </View>

              {editingItem ? (
                <AppButton
                  title="Delete Reminder"
                  variant="ghost"
                  onPress={() => handleConfirmDelete(editingItem)}
                  textStyle={styles.deleteModalText}
                />
              ) : null}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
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

  // Top Bar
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
  addPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.main,
    ...shadows.xs,
  },
  addPillText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.contrast,
  },

  // Heading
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

  // Address Details Card
  editAddressPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.background.surface,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
  },
  editAddressText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
  addressPair: {
    gap: spacing.sm,
  },
  addressBlock: {
    gap: 2,
  },
  addressLabel: {
    ...typography.styles.overline,
    fontSize: 10,
    color: colors.primary.dark,
    opacity: 0.85,
  },
  addressValue: {
    ...typography.styles.bodySmall,
    color: colors.text.primary,
  },
  newAddressValue: {
    fontWeight: typography.weights.semibold,
  },
  addressDivider: {
    height: borderWidth.thin,
    backgroundColor: colors.primary.muted,
  },

  // Progress Stats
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
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statPill: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: 1,
  },
  statValue: {
    ...typography.styles.title,
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.medium,
  },

  // Filter Row
  filterRow: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs + 2,
  },
  filterDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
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

  sectionTitleRow: {
    ...components.rowBetween,
    marginBottom: -spacing.xs,
  },
  sectionTitle: {
    ...typography.styles.h3,
    color: colors.text.primary,
  },
  sectionCount: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  separator: {
    height: spacing.md,
  },

  // Empty State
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
    color: colors.text.primary,
  },
  emptySubtitle: {
    ...typography.styles.bodySmall,
    color: colors.text.secondary,
    textAlign: 'center',
  },

  // Modals
  centerModalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
  },
  centerModalCard: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
    ...shadows.lg,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'flex-end',
  },
  sheetCard: {
    backgroundColor: colors.background.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    maxHeight: '90%',
    ...shadows.lg,
  },
  sheetContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.base,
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
  fieldGroup: {
    gap: spacing.xs + 2,
  },
  fieldLabel: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  statusOptionChip: {
    flex: 1,
    alignItems: 'center',
    minWidth: 92,
  },
  optionChipActive: {
    backgroundColor: colors.primary.soft,
    borderColor: colors.primary.main,
    borderWidth: borderWidth.medium,
  },
  optionChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  optionChipTextActive: {
    color: colors.primary.dark,
    fontWeight: typography.weights.bold,
  },
  reminderPreviewText: {
    ...typography.styles.caption,
    color: colors.status.warning.text,
    fontWeight: typography.weights.medium,
  },
  multilineInput: {
    minHeight: 70,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  modalActionFlex: {
    flex: 1,
  },
  deleteModalText: {
    color: colors.status.error.text,
  },
});
