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
  AppButton,
  AppInput,
  DashboardCard,
  DatePickerField,
  ProgressBar,
  UtilityTransferCard,
} from '../components';
import {
  createUtilityTransfer,
  DEFAULT_ADDRESS_DETAILS,
  getNextUtilityStatus,
  getUtilityTransferSummary,
  SAMPLE_UTILITY_TRANSFERS,
  toggleUtilityCompleted,
  updateUtilityTransfer,
  UTILITY_STATUS_META,
  UTILITY_STATUSES,
  UTILITY_TYPE_META,
  UTILITY_TYPES,
  VALID_UTILITY_STATUSES,
  VALID_UTILITY_TYPES,
  validateUtilityTransferInput,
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
import { getDefaultMoveDate } from '../utils/dashboardHelpers';

const TRANSFER_DATE_PRESETS = [
  { label: 'In 7 days', days: 7 },
  { label: 'In 14 days', days: 14 },
  { label: 'In 18 days', days: 18 },
  { label: 'In 30 days', days: 30 },
];

/**
 * UtilitiesScreen
 *
 * Manages utility transfers across electricity, water, gas, internet, and
 * other services with provider details, old/new addresses, transfer dates,
 * workflow statuses, and completion tracking.
 */
export default function UtilitiesScreen({
  navigation = null,
  initialTransfers = SAMPLE_UTILITY_TRANSFERS,
  initialAddresses = DEFAULT_ADDRESS_DETAILS,
  onBack = null,
}) {
  const [transfers, setTransfers] = useState(initialTransfers);
  const [oldAddress, setOldAddress] = useState(
    initialAddresses.currentAddress || ''
  );
  const [newAddress, setNewAddress] = useState(
    initialAddresses.newAddress || ''
  );
  const [selectedType, setSelectedType] = useState('all');

  // Edit Move Addresses Modal
  const [isAddressModalVisible, setIsAddressModalVisible] = useState(false);
  const [draftGlobalOld, setDraftGlobalOld] = useState(oldAddress);
  const [draftGlobalNew, setDraftGlobalNew] = useState(newAddress);
  const [globalAddrError, setGlobalAddrError] = useState('');

  // Add / Edit Transfer Modal
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [draftType, setDraftType] = useState(UTILITY_TYPES.ELECTRICITY);
  const [draftProvider, setDraftProvider] = useState('');
  const [draftAccount, setDraftAccount] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftOldAddr, setDraftOldAddr] = useState('');
  const [draftNewAddr, setDraftNewAddr] = useState('');
  const [draftTransferDate, setDraftTransferDate] = useState('');
  const [draftStatus, setDraftStatus] = useState(UTILITY_STATUSES.NOT_STARTED);
  const [draftNotes, setDraftNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});

  const summary = useMemo(
    () => getUtilityTransferSummary(transfers),
    [transfers]
  );

  const visibleTransfers = useMemo(() => {
    const filtered =
      selectedType === 'all'
        ? transfers
        : transfers.filter((item) => item.utilityType === selectedType);

    return [...filtered].sort((a, b) => {
      const aDone = a.status === UTILITY_STATUSES.COMPLETED ? 1 : 0;
      const bDone = b.status === UTILITY_STATUSES.COMPLETED ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return a.transferDate.localeCompare(b.transferDate);
    });
  }, [transfers, selectedType]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const openAddressModal = () => {
    setDraftGlobalOld(oldAddress);
    setDraftGlobalNew(newAddress);
    setGlobalAddrError('');
    setIsAddressModalVisible(true);
  };

  const handleSaveGlobalAddresses = () => {
    const trimmedOld = draftGlobalOld.trim();
    const trimmedNew = draftGlobalNew.trim();
    if (!trimmedOld || !trimmedNew) {
      setGlobalAddrError('Both old and new addresses are required.');
      return;
    }

    setOldAddress(trimmedOld);
    setNewAddress(trimmedNew);
    setTransfers((prev) =>
      prev.map((item) =>
        item.status === UTILITY_STATUSES.COMPLETED
          ? item
          : updateUtilityTransfer(item, {
              oldAddress: trimmedOld,
              newAddress: trimmedNew,
            })
      )
    );
    setIsAddressModalVisible(false);
  };

  const openAddModal = () => {
    setEditingItem(null);
    setDraftType(
      selectedType === 'all' ? UTILITY_TYPES.ELECTRICITY : selectedType
    );
    setDraftProvider('');
    setDraftAccount('');
    setDraftPhone('');
    setDraftOldAddr(oldAddress);
    setDraftNewAddr(newAddress);
    setDraftTransferDate(getDefaultMoveDate(18));
    setDraftStatus(UTILITY_STATUSES.NOT_STARTED);
    setDraftNotes('');
    setFormErrors({});
    setIsModalVisible(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setDraftType(item.utilityType);
    setDraftProvider(item.providerName);
    setDraftAccount(item.accountNumber || '');
    setDraftPhone(item.providerPhone || '');
    setDraftOldAddr(item.oldAddress);
    setDraftNewAddr(item.newAddress);
    setDraftTransferDate(item.transferDate);
    setDraftStatus(item.status);
    setDraftNotes(item.notes || '');
    setFormErrors({});
    setIsModalVisible(true);
  };

  const handleSaveTransfer = () => {
    const payload = {
      utilityType: draftType,
      providerName: draftProvider,
      accountNumber: draftAccount,
      providerPhone: draftPhone,
      oldAddress: draftOldAddr,
      newAddress: draftNewAddr,
      transferDate: draftTransferDate,
      status: draftStatus,
      notes: draftNotes,
    };

    const validation = validateUtilityTransferInput(payload);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    try {
      if (editingItem) {
        setTransfers((prev) =>
          prev.map((item) =>
            item.id === editingItem.id
              ? updateUtilityTransfer(item, payload)
              : item
          )
        );
      } else {
        const nextRecord = createUtilityTransfer(payload);
        setTransfers((prev) => [nextRecord, ...prev]);
      }
      setIsModalVisible(false);
      setEditingItem(null);
    } catch (err) {
      setFormErrors({
        providerName: err?.message || 'Unable to save utility transfer.',
      });
    }
  };

  const handleToggleComplete = (id) => {
    setTransfers((prev) =>
      prev.map((item) => (item.id === id ? toggleUtilityCompleted(item) : item))
    );
  };

  const handleCycleStatus = (id) => {
    setTransfers((prev) =>
      prev.map((item) =>
        item.id === id
          ? updateUtilityTransfer(item, {
              status: getNextUtilityStatus(item.status),
            })
          : item
      )
    );
  };

  const handleConfirmDelete = (item) => {
    Alert.alert(
      'Delete utility transfer?',
      `Remove "${item.providerName}" from your utilities list?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setTransfers((prev) => prev.filter((entry) => entry.id !== item.id));
            if (editingItem?.id === item.id) {
              setIsModalVisible(false);
              setEditingItem(null);
            }
          },
        },
      ]
    );
  };

  const getCountForType = (typeKey) => {
    if (typeKey === 'all') return transfers.length;
    return transfers.filter((item) => item.utilityType === typeKey).length;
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
          accessibilityLabel="Add utility transfer"
        >
          <Text style={styles.addPillText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>UTILITY TRANSFERS</Text>
        <Text style={styles.title}>Essential services</Text>
        <Text style={styles.subtitle}>
          Coordinate electricity, water, gas, internet, and other utilities so
          your new home is ready on arrival.
        </Text>
      </View>

      {/* Shared Address Pair Card */}
      <DashboardCard
        variant="primary"
        overline="TRANSFER ADDRESSES"
        title="Old → New service address"
        rightElement={
          <TouchableOpacity
            style={styles.editAddressPill}
            onPress={openAddressModal}
            hitSlop={tokens.hitSlop.sm}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel="Edit shared old and new addresses"
          >
            <Text style={styles.editAddressText}>Edit</Text>
          </TouchableOpacity>
        }
      >
        <View style={styles.addressPair}>
          <View style={styles.addrCol}>
            <Text style={styles.addrLabel}>OLD ADDRESS</Text>
            <Text style={styles.addrValue}>{oldAddress || 'Not set'}</Text>
          </View>
          <View style={styles.addrDivider} />
          <View style={styles.addrCol}>
            <Text style={styles.addrLabel}>NEW ADDRESS</Text>
            <Text style={[styles.addrValue, styles.addrNewValue]}>
              {newAddress || 'Tap Edit to add'}
            </Text>
          </View>
        </View>
      </DashboardCard>

      {/* Completion Tracking Card */}
      <DashboardCard
        variant="elevated"
        overline="COMPLETION TRACKING"
        title={`${summary.completed} of ${summary.total} transfers complete`}
        subtitle={
          summary.remaining === 0
            ? 'All essential utilities are ready at your new home!'
            : `${summary.remaining} ${
                summary.remaining === 1 ? 'utility' : 'utilities'
              } still need action`
        }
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
          accessibilityLabel={`Utility transfers completion ${summary.percentage} percent`}
        />

        <View style={styles.statsGrid}>
          <View
            style={[
              styles.statTile,
              { backgroundColor: colors.status.success.soft },
            ]}
          >
            <Text
              style={[styles.statValue, { color: colors.status.success.text }]}
            >
              {summary.completed}
            </Text>
            <Text
              style={[styles.statLabel, { color: colors.status.success.text }]}
            >
              Done
            </Text>
          </View>

          <View
            style={[
              styles.statTile,
              { backgroundColor: colors.status.info.soft },
            ]}
          >
            <Text
              style={[styles.statValue, { color: colors.status.info.text }]}
            >
              {summary.scheduled}
            </Text>
            <Text
              style={[styles.statLabel, { color: colors.status.info.text }]}
            >
              Scheduled
            </Text>
          </View>

          <View
            style={[
              styles.statTile,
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
              Active
            </Text>
          </View>

          <View
            style={[
              styles.statTile,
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

      {/* Utility Type Filter Chips */}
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
          activeOpacity={tokens.opacity.pressed}
        >
          <Text
            style={[
              styles.filterChipText,
              selectedType === 'all' && styles.filterChipTextActive,
            ]}
          >
            All ({getCountForType('all')})
          </Text>
        </TouchableOpacity>

        {VALID_UTILITY_TYPES.map((typeKey) => {
          const meta = UTILITY_TYPE_META[typeKey];
          const isActive = selectedType === typeKey;
          return (
            <TouchableOpacity
              key={typeKey}
              style={[
                components.chip.base,
                styles.filterChip,
                isActive && {
                  backgroundColor: meta.bg,
                  borderColor: meta.dot,
                },
              ]}
              onPress={() => setSelectedType(typeKey)}
              activeOpacity={tokens.opacity.pressed}
            >
              <View style={[styles.filterDot, { backgroundColor: meta.dot }]} />
              <Text
                style={[
                  styles.filterChipText,
                  isActive && {
                    color: meta.text,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              >
                {meta.shortLabel} ({getCountForType(typeKey)})
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>
          {selectedType === 'all'
            ? 'All utilities'
            : UTILITY_TYPE_META[selectedType]?.label}
        </Text>
        <Text style={styles.sectionCount}>
          {visibleTransfers.length}{' '}
          {visibleTransfers.length === 1 ? 'service' : 'services'}
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>No transfers in this category</Text>
      <Text style={styles.emptySubtitle}>
        Tap &quot;+ Add&quot; to add another utility provider and transfer date.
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
        data={visibleTransfers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <UtilityTransferCard
            item={item}
            onToggleComplete={handleToggleComplete}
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

      {/* Shared Old / New Address Modal */}
      <Modal
        visible={isAddressModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAddressModalVisible(false)}
      >
        <Pressable
          style={styles.centerBackdrop}
          onPress={() => setIsAddressModalVisible(false)}
        >
          <Pressable
            style={styles.centerCard}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={styles.modalOverline}>TRANSFER ADDRESSES</Text>
            <Text style={styles.modalTitle}>Update service addresses</Text>
            <Text style={styles.modalSubtitle}>
              Syncs old and new addresses across all incomplete transfers.
            </Text>

            <AppInput
              label="Old address *"
              value={draftGlobalOld}
              onChangeText={(text) => {
                setDraftGlobalOld(text);
                if (globalAddrError) setGlobalAddrError('');
              }}
              placeholder="Current street & unit"
            />

            <AppInput
              label="New address *"
              value={draftGlobalNew}
              onChangeText={(text) => {
                setDraftGlobalNew(text);
                if (globalAddrError) setGlobalAddrError('');
              }}
              placeholder="New street & unit"
              error={globalAddrError}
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
                onPress={handleSaveGlobalAddresses}
                style={styles.modalActionFlex}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Add / Edit Utility Transfer Modal */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setIsModalVisible(false)}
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
                {editingItem ? 'EDIT TRANSFER' : 'NEW UTILITY TRANSFER'}
              </Text>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Update utility' : 'Add utility service'}
              </Text>

              {/* Utility Type */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Utility type *</Text>
                <View style={styles.chipWrap}>
                  {VALID_UTILITY_TYPES.map((typeKey) => {
                    const meta = UTILITY_TYPE_META[typeKey];
                    const isActive = draftType === typeKey;
                    return (
                      <TouchableOpacity
                        key={typeKey}
                        style={[
                          styles.optionChip,
                          isActive && {
                            backgroundColor: meta.bg,
                            borderColor: meta.dot,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => setDraftType(typeKey)}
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

              <AppInput
                label="Provider name *"
                value={draftProvider}
                onChangeText={(text) => {
                  setDraftProvider(text);
                  if (formErrors.providerName) {
                    setFormErrors((prev) => ({ ...prev, providerName: '' }));
                  }
                }}
                placeholder="e.g. Metro Grid Electric"
                error={formErrors.providerName}
              />

              <View style={styles.twoColRow}>
                <View style={styles.flexOne}>
                  <AppInput
                    label="Account #"
                    value={draftAccount}
                    onChangeText={setDraftAccount}
                    placeholder="Optional"
                    autoCapitalize="characters"
                  />
                </View>
                <View style={styles.flexOne}>
                  <AppInput
                    label="Phone"
                    value={draftPhone}
                    onChangeText={(text) => {
                      setDraftPhone(text);
                      if (formErrors.providerPhone) {
                        setFormErrors((prev) => ({
                          ...prev,
                          providerPhone: '',
                        }));
                      }
                    }}
                    placeholder="Optional"
                    keyboardType="phone-pad"
                    error={formErrors.providerPhone}
                  />
                </View>
              </View>

              <AppInput
                label="Old address *"
                value={draftOldAddr}
                onChangeText={(text) => {
                  setDraftOldAddr(text);
                  if (formErrors.oldAddress) {
                    setFormErrors((prev) => ({ ...prev, oldAddress: '' }));
                  }
                }}
                placeholder="412 Maplewood Ave, Apt 3B"
                error={formErrors.oldAddress}
              />

              <AppInput
                label="New address *"
                value={draftNewAddr}
                onChangeText={(text) => {
                  setDraftNewAddr(text);
                  if (formErrors.newAddress) {
                    setFormErrors((prev) => ({ ...prev, newAddress: '' }));
                  }
                }}
                placeholder="108 Cedar Ridge Lane, Unit 12"
                error={formErrors.newAddress}
              />

              <DatePickerField
                label="Transfer date *"
                value={draftTransferDate}
                onChange={(iso) => {
                  setDraftTransferDate(iso);
                  if (formErrors.transferDate) {
                    setFormErrors((prev) => ({ ...prev, transferDate: '' }));
                  }
                }}
                placeholder="Choose transfer date"
                preventPastDates={!editingItem}
                presets={TRANSFER_DATE_PRESETS}
                error={formErrors.transferDate}
              />

              {/* Status */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Status *</Text>
                <View style={styles.chipWrap}>
                  {VALID_UTILITY_STATUSES.map((statusKey) => {
                    const meta = UTILITY_STATUS_META[statusKey];
                    const isActive = draftStatus === statusKey;
                    return (
                      <TouchableOpacity
                        key={statusKey}
                        style={[
                          styles.optionChip,
                          styles.statusChip,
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

              <AppInput
                label="Notes (optional)"
                value={draftNotes}
                onChangeText={setDraftNotes}
                placeholder="Meter access, installation window, etc."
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
                  onPress={() => setIsModalVisible(false)}
                  style={styles.modalActionFlex}
                />
                <AppButton
                  title={editingItem ? 'Save Changes' : 'Save Transfer'}
                  fullWidth={false}
                  onPress={handleSaveTransfer}
                  style={styles.modalActionFlex}
                />
              </View>

              {editingItem ? (
                <AppButton
                  title="Delete Transfer"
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

  // Addresses Card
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
  addrCol: {
    gap: 2,
  },
  addrLabel: {
    ...typography.styles.overline,
    fontSize: 10,
    color: colors.primary.dark,
    opacity: 0.85,
  },
  addrValue: {
    ...typography.styles.bodySmall,
    color: colors.text.primary,
  },
  addrNewValue: {
    fontWeight: typography.weights.semibold,
  },
  addrDivider: {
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
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
  },
  statTile: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    gap: 1,
  },
  statValue: {
    ...typography.styles.title,
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    ...typography.styles.caption,
    fontSize: 10,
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
  centerBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
  },
  centerCard: {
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
    maxHeight: '92%',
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
  twoColRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexOne: {
    flex: 1,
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
  statusChip: {
    minWidth: 88,
    alignItems: 'center',
  },
  optionChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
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
