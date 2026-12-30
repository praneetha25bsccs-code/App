import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  SectionList,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AppButton,
  AppInput,
  DashboardCard,
  PackingItemCard,
  ProgressBar,
} from '../components';
import { usePacking } from '../context/PackingContext';
import {
  groupPackingItemsByBox,
  groupPackingItemsByRoom,
  PACKING_ROOM_META,
  PACKING_ROOMS,
  VALID_PACKING_ROOMS,
  validatePackingItemInput,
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

const GROUP_MODES = {
  ROOM: 'room',
  BOX: 'box',
};

/**
 * PackingScreen
 *
 * Persisted packing inventory connected to PackingContext with add, edit,
 * delete, and mark-packed actions, grouped by Room or Box, and combined
 * packing completion progress.
 */
export default function PackingScreen({
  navigation = null,
  route = null,
  onBack = null,
}) {
  const {
    items,
    itemSummary,
    boxSummary,
    overallProgress,
    isLoading,
    storageError,
    clearStorageError,
    addItem,
    updateItem,
    deleteItem,
    toggleItemPacked,
  } = usePacking();

  const initialGroupBy =
    route?.params?.groupBy === GROUP_MODES.BOX
      ? GROUP_MODES.BOX
      : GROUP_MODES.ROOM;

  const [groupBy, setGroupBy] = useState(initialGroupBy);
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [fragileOnly, setFragileOnly] = useState(false);

  // Add / Edit Item Modal State
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [draftName, setDraftName] = useState('');
  const [draftQuantity, setDraftQuantity] = useState('1');
  const [draftRoom, setDraftRoom] = useState(PACKING_ROOMS.LIVING_ROOM);
  const [draftBoxNumber, setDraftBoxNumber] = useState('');
  const [draftFragile, setDraftFragile] = useState(false);
  const [draftPacked, setDraftPacked] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (selectedRoom !== 'all' && item.room !== selectedRoom) return false;
      if (fragileOnly && !item.isFragile) return false;
      return true;
    });
  }, [items, selectedRoom, fragileOnly]);

  const sections = useMemo(() => {
    return groupBy === GROUP_MODES.BOX
      ? groupPackingItemsByBox(filteredItems)
      : groupPackingItemsByRoom(filteredItems);
  }, [filteredItems, groupBy]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const openAddModal = () => {
    setEditingItem(null);
    setDraftName('');
    setDraftQuantity('1');
    setDraftRoom(selectedRoom === 'all' ? PACKING_ROOMS.LIVING_ROOM : selectedRoom);
    setDraftBoxNumber('');
    setDraftFragile(false);
    setDraftPacked(false);
    setFormErrors({});
    setIsModalVisible(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setDraftName(item.name);
    setDraftQuantity(String(item.quantity));
    setDraftRoom(item.room);
    setDraftBoxNumber(item.boxNumber || '');
    setDraftFragile(Boolean(item.isFragile));
    setDraftPacked(Boolean(item.isPacked));
    setFormErrors({});
    setIsModalVisible(true);
  };

  const adjustQuantity = (delta) => {
    const current = Number.parseInt(draftQuantity, 10);
    const base = Number.isFinite(current) ? current : 1;
    const next = Math.max(1, Math.min(999, base + delta));
    setDraftQuantity(String(next));
    if (formErrors.quantity) {
      setFormErrors((prev) => ({ ...prev, quantity: '' }));
    }
  };

  const handleSaveItem = () => {
    const parsedQty = Number(draftQuantity.trim());
    const validation = validatePackingItemInput({
      name: draftName,
      quantity: parsedQty,
      room: draftRoom,
      boxNumber: draftBoxNumber,
    });

    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    const payload = {
      name: draftName,
      quantity: parsedQty,
      room: draftRoom,
      boxNumber: draftBoxNumber,
      isFragile: draftFragile,
      isPacked: draftPacked,
    };

    try {
      if (editingItem) {
        updateItem(editingItem.id, payload);
      } else {
        addItem(payload);
      }
      setIsModalVisible(false);
      setEditingItem(null);
    } catch (err) {
      setFormErrors({ name: err?.message || 'Unable to save item.' });
    }
  };

  const handleConfirmDelete = (item) => {
    Alert.alert(
      'Delete item?',
      `Remove "${item.name}" from your packing inventory?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteItem(item.id);
            if (editingItem?.id === item.id) {
              setIsModalVisible(false);
              setEditingItem(null);
            }
          },
        },
      ]
    );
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
          <Text style={styles.loadingText}>Loading your packing inventory…</Text>
        </View>
      </SafeAreaView>
    );
  }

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
          accessibilityLabel="Add packing inventory item"
        >
          <Text style={styles.addPillText}>+ Add item</Text>
        </TouchableOpacity>
      </View>

      {/* Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>PACKING INVENTORY</Text>
        <Text style={styles.title}>Boxes & belongings</Text>
        <Text style={styles.subtitle}>
          Add, edit, organize, and check off every item and box locally.
        </Text>
      </View>

      {/* Non-blocking Storage Notice */}
      {storageError ? (
        <View style={styles.storageBanner} accessibilityLiveRegion="polite">
          <Text style={styles.storageBannerText}>{storageError}</Text>
          <TouchableOpacity
            onPress={clearStorageError}
            hitSlop={tokens.hitSlop.sm}
          >
            <Text style={styles.storageDismissText}>Dismiss</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Combined Packing Completion Progress Card */}
      <DashboardCard
        variant="elevated"
        overline="PACKING COMPLETION"
        title={`${overallProgress.percentage}% packed overall`}
        subtitle={`${itemSummary.packedItems}/${itemSummary.totalItems} items · ${boxSummary.packedBoxes}/${boxSummary.totalBoxes} boxes packed`}
        rightElement={
          <View style={styles.percentPill}>
            <Text style={styles.percentPillText}>
              {overallProgress.percentage}%
            </Text>
          </View>
        }
      >
        <ProgressBar
          progress={overallProgress.percentage}
          height={10}
          fillColor={
            overallProgress.percentage === 100
              ? colors.status.success.main
              : colors.primary.main
          }
          accessibilityLabel={`Overall packing completion ${overallProgress.percentage} percent`}
        />

        <View style={styles.statsStrip}>
          <View style={[styles.miniStat, { backgroundColor: colors.primary.soft }]}>
            <Text style={[styles.miniStatValue, { color: colors.primary.dark }]}>
              {itemSummary.packedItems}/{itemSummary.totalItems}
            </Text>
            <Text style={[styles.miniStatLabel, { color: colors.primary.dark }]}>
              Items
            </Text>
          </View>

          <View style={[styles.miniStat, { backgroundColor: colors.accent.slateSoft }]}>
            <Text style={[styles.miniStatValue, { color: colors.status.info.text }]}>
              {boxSummary.packedBoxes}/{boxSummary.totalBoxes}
            </Text>
            <Text style={[styles.miniStatLabel, { color: colors.status.info.text }]}>
              Boxes
            </Text>
          </View>

          <View style={[styles.miniStat, { backgroundColor: colors.categories.fragile.bg }]}>
            <Text style={[styles.miniStatValue, { color: colors.categories.fragile.text }]}>
              {itemSummary.fragileCount}
            </Text>
            <Text style={[styles.miniStatLabel, { color: colors.categories.fragile.text }]}>
              Fragile
            </Text>
          </View>
        </View>
      </DashboardCard>

      {/* Group Mode Segmented Control */}
      <View style={styles.controlsRow}>
        <View style={styles.segmentedControl}>
          <TouchableOpacity
            style={[
              styles.segmentButton,
              groupBy === GROUP_MODES.ROOM && styles.segmentButtonActive,
            ]}
            onPress={() => setGroupBy(GROUP_MODES.ROOM)}
            activeOpacity={tokens.opacity.pressed}
          >
            <Text
              style={[
                styles.segmentText,
                groupBy === GROUP_MODES.ROOM && styles.segmentTextActive,
              ]}
            >
              By Room
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.segmentButton,
              groupBy === GROUP_MODES.BOX && styles.segmentButtonActive,
            ]}
            onPress={() => setGroupBy(GROUP_MODES.BOX)}
            activeOpacity={tokens.opacity.pressed}
          >
            <Text
              style={[
                styles.segmentText,
                groupBy === GROUP_MODES.BOX && styles.segmentTextActive,
              ]}
            >
              By Box
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[
            styles.fragileFilterChip,
            fragileOnly && styles.fragileFilterChipActive,
          ]}
          onPress={() => setFragileOnly((prev) => !prev)}
          activeOpacity={tokens.opacity.pressed}
        >
          <View style={styles.fragileFilterDot} />
          <Text
            style={[
              styles.fragileFilterText,
              fragileOnly && styles.fragileFilterTextActive,
            ]}
          >
            Fragile only
          </Text>
        </TouchableOpacity>
      </View>

      {/* Room Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <TouchableOpacity
          style={[
            components.chip.base,
            styles.filterChip,
            selectedRoom === 'all' && components.chip.active,
          ]}
          onPress={() => setSelectedRoom('all')}
          activeOpacity={tokens.opacity.pressed}
        >
          <Text
            style={[
              styles.filterChipText,
              selectedRoom === 'all' && styles.filterChipTextActive,
            ]}
          >
            All rooms
          </Text>
        </TouchableOpacity>

        {VALID_PACKING_ROOMS.map((roomKey) => {
          const meta = PACKING_ROOM_META[roomKey];
          const isSelected = selectedRoom === roomKey;
          return (
            <TouchableOpacity
              key={roomKey}
              style={[
                components.chip.base,
                styles.filterChip,
                isSelected && {
                  backgroundColor: meta.bg,
                  borderColor: meta.dot,
                },
              ]}
              onPress={() => setSelectedRoom(roomKey)}
              activeOpacity={tokens.opacity.pressed}
            >
              <View
                style={[styles.roomFilterDot, { backgroundColor: meta.dot }]}
              />
              <Text
                style={[
                  styles.filterChipText,
                  isSelected && {
                    color: meta.text,
                    fontWeight: typography.weights.semibold,
                  },
                ]}
              >
                {meta.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderSectionHeader = ({ section }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <View
          style={[
            styles.sectionDot,
            { backgroundColor: section.accentColor },
          ]}
        />
        <Text style={styles.sectionTitle}>{section.title}</Text>
      </View>
      <Text style={styles.sectionSubtitle}>{section.subtitle}</Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>No matching items</Text>
      <Text style={styles.emptySubtitle}>
        {fragileOnly || selectedRoom !== 'all'
          ? 'Try clearing your room or fragile filter to view more items.'
          : 'Tap "+ Add item" to start cataloging your boxes.'}
      </Text>
      {fragileOnly || selectedRoom !== 'all' ? (
        <TouchableOpacity
          style={styles.emptyResetButton}
          onPress={() => {
            setSelectedRoom('all');
            setFragileOnly(false);
          }}
        >
          <Text style={styles.emptyResetText}>Reset filters</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PackingItemCard
            item={item}
            onTogglePacked={toggleItemPacked}
            onEdit={openEditModal}
            onDelete={handleConfirmDelete}
          />
        )}
        renderSectionHeader={renderSectionHeader}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        SectionSeparatorComponent={() => <View style={styles.sectionGap} />}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Add / Edit Inventory Item Modal */}
      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setIsModalVisible(false)}
        >
          <Pressable
            style={styles.modalSheet}
            onPress={(event) => event.stopPropagation()}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalContent}
            >
              <Text style={styles.modalOverline}>
                {editingItem ? 'EDIT INVENTORY ITEM' : 'NEW INVENTORY ITEM'}
              </Text>
              <Text style={styles.modalTitle}>
                {editingItem ? 'Edit item' : 'Add item to box'}
              </Text>

              <AppInput
                label="Item name *"
                value={draftName}
                onChangeText={(text) => {
                  setDraftName(text);
                  if (formErrors.name) {
                    setFormErrors((prev) => ({ ...prev, name: '' }));
                  }
                }}
                placeholder="e.g. Ceramic tea set"
                error={formErrors.name}
              />

              <View style={styles.modalRow}>
                <View style={styles.quantityField}>
                  <Text style={styles.fieldLabel}>Quantity *</Text>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      style={styles.stepperButton}
                      onPress={() => adjustQuantity(-1)}
                      accessibilityRole="button"
                      accessibilityLabel="Decrease quantity"
                    >
                      <Text style={styles.stepperSymbol}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.stepperValue}>{draftQuantity}</Text>
                    <TouchableOpacity
                      style={styles.stepperButton}
                      onPress={() => adjustQuantity(1)}
                      accessibilityRole="button"
                      accessibilityLabel="Increase quantity"
                    >
                      <Text style={styles.stepperSymbol}>+</Text>
                    </TouchableOpacity>
                  </View>
                  {formErrors.quantity ? (
                    <Text style={styles.errorText}>{formErrors.quantity}</Text>
                  ) : null}
                </View>

                <View style={styles.boxField}>
                  <AppInput
                    label="Box number"
                    value={draftBoxNumber}
                    onChangeText={setDraftBoxNumber}
                    placeholder="e.g. KT-03"
                    autoCapitalize="characters"
                    autoCorrect={false}
                    error={formErrors.boxNumber}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Room *</Text>
                <View style={styles.roomGrid}>
                  {VALID_PACKING_ROOMS.map((roomKey) => {
                    const meta = PACKING_ROOM_META[roomKey];
                    const isActive = draftRoom === roomKey;
                    return (
                      <TouchableOpacity
                        key={roomKey}
                        style={[
                          styles.roomOption,
                          isActive && {
                            backgroundColor: meta.bg,
                            borderColor: meta.dot,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => setDraftRoom(roomKey)}
                      >
                        <Text
                          style={[
                            styles.roomOptionText,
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

              <View style={styles.switchRow}>
                <View style={styles.switchCopy}>
                  <Text style={styles.fieldLabel}>Fragile item</Text>
                  <Text style={styles.switchCaption}>
                    Highlight for careful wrapping & loading
                  </Text>
                </View>
                <Switch
                  value={draftFragile}
                  onValueChange={setDraftFragile}
                  trackColor={{
                    false: colors.background.muted,
                    true: colors.status.error.border,
                  }}
                  thumbColor={
                    draftFragile
                      ? colors.status.error.main
                      : colors.background.surface
                  }
                />
              </View>

              <View style={styles.switchRow}>
                <View style={styles.switchCopy}>
                  <Text style={styles.fieldLabel}>Marked as packed</Text>
                  <Text style={styles.switchCaption}>
                    Updates your overall packing completion progress
                  </Text>
                </View>
                <Switch
                  value={draftPacked}
                  onValueChange={setDraftPacked}
                  trackColor={{
                    false: colors.background.muted,
                    true: colors.status.success.border,
                  }}
                  thumbColor={
                    draftPacked
                      ? colors.status.success.main
                      : colors.background.surface
                  }
                />
              </View>

              <View style={styles.modalActions}>
                <AppButton
                  title="Cancel"
                  variant="outline"
                  fullWidth={false}
                  onPress={() => setIsModalVisible(false)}
                  style={styles.modalActionFlex}
                />
                <AppButton
                  title={editingItem ? 'Save Changes' : 'Save Item'}
                  fullWidth={false}
                  onPress={handleSaveItem}
                  style={styles.modalActionFlex}
                />
              </View>

              {editingItem ? (
                <AppButton
                  title="Delete Item"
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
    marginBottom: spacing.sm,
  },
  storageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.status.warning.soft,
    borderColor: colors.status.warning.border,
    borderWidth: borderWidth.thin,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  storageBannerText: {
    ...typography.styles.caption,
    color: colors.status.warning.text,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  storageDismissText: {
    ...typography.styles.caption,
    color: colors.status.warning.text,
    fontWeight: typography.weights.bold,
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

  // Summary Stats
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
  statsStrip: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  miniStat: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: 1,
  },
  miniStatValue: {
    ...typography.styles.title,
    fontWeight: typography.weights.bold,
  },
  miniStatLabel: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.medium,
  },

  // Controls
  controlsRow: {
    ...components.rowBetween,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.background.subtle,
    borderRadius: radius.pill,
    padding: 3,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
  },
  segmentButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  segmentButtonActive: {
    backgroundColor: colors.background.surface,
    ...shadows.xs,
  },
  segmentText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  segmentTextActive: {
    color: colors.primary.dark,
  },
  fragileFilterChip: {
    ...components.row,
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  fragileFilterChipActive: {
    backgroundColor: colors.categories.fragile.bg,
    borderColor: colors.categories.fragile.dot,
  },
  fragileFilterDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.categories.fragile.dot,
  },
  fragileFilterText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  fragileFilterTextActive: {
    color: colors.categories.fragile.text,
  },

  // Room Filter Row
  filterRow: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs + 2,
  },
  roomFilterDot: {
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

  // Sections
  sectionHeader: {
    ...components.rowBetween,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  sectionTitleRow: {
    ...components.row,
    gap: spacing.sm,
  },
  sectionDot: {
    width: 9,
    height: 9,
    borderRadius: radius.pill,
  },
  sectionTitle: {
    ...typography.styles.h3,
    color: colors.text.primary,
  },
  sectionSubtitle: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.tertiary,
  },
  separator: {
    height: spacing.md,
  },
  sectionGap: {
    height: spacing.sm,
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
    marginTop: spacing.md,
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
  emptyResetButton: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
  },
  emptyResetText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },

  // Add/Edit Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    maxHeight: '88%',
    ...shadows.lg,
  },
  modalContent: {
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
    marginTop: -spacing.sm,
  },
  modalRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  quantityField: {
    flex: 1,
    gap: spacing.xs + 2,
  },
  boxField: {
    flex: 1.2,
  },
  fieldGroup: {
    gap: spacing.xs + 2,
  },
  fieldLabel: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.surface,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    minHeight: 48,
    paddingHorizontal: spacing.xs,
  },
  stepperButton: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperSymbol: {
    fontSize: 18,
    fontWeight: typography.weights.bold,
    color: colors.primary.dark,
  },
  stepperValue: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  roomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  roomOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  roomOptionText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  switchRow: {
    ...components.rowBetween,
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  switchCopy: {
    flex: 1,
    gap: 1,
  },
  switchCaption: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  errorText: {
    ...typography.styles.caption,
    color: colors.status.error.text,
    fontWeight: typography.weights.medium,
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
