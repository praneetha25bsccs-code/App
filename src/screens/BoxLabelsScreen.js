import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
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
  BoxLabelCard,
  DashboardCard,
  ProgressBar,
} from '../components';
import { usePacking } from '../context/PackingContext';
import {
  buildPrintableLabelHtml,
  formatPrintableLabelText,
  generateBoxId,
  PACKING_ROOM_META,
  PACKING_ROOMS,
  searchBoxes,
  VALID_PACKING_ROOMS,
  validateMovingBoxInput,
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

/**
 * BoxLabelsScreen
 *
 * Persisted box management screen connected to PackingContext with add, edit,
 * delete, and mark-packed actions, live search, packing progress, and
 * printable label preview/export.
 */
export default function BoxLabelsScreen({
  navigation = null,
  onBack = null,
}) {
  const {
    boxes,
    boxSummary,
    overallProgress,
    isLoading,
    storageError,
    clearStorageError,
    addBox,
    updateBox,
    deleteBox,
    toggleBoxPacked,
  } = usePacking();

  const [searchQuery, setSearchQuery] = useState('');
  const [fragileOnly, setFragileOnly] = useState(false);

  // Add / Edit Box Modal State
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingBox, setEditingBox] = useState(null);
  const [draftBoxId, setDraftBoxId] = useState('');
  const [draftOriginRoom, setDraftOriginRoom] = useState(PACKING_ROOMS.KITCHEN);
  const [draftDestRoom, setDraftDestRoom] = useState(PACKING_ROOMS.KITCHEN);
  const [draftContents, setDraftContents] = useState('');
  const [draftFragile, setDraftFragile] = useState(false);
  const [draftPacked, setDraftPacked] = useState(false);
  const [draftNotes, setDraftNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Printable Label Preview Modal State
  const [previewBox, setPreviewBox] = useState(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const visibleBoxes = useMemo(() => {
    const searched = searchBoxes(boxes, searchQuery);
    return fragileOnly ? searched.filter((box) => box.isFragile) : searched;
  }, [boxes, searchQuery, fragileOnly]);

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
    const defaultRoom = PACKING_ROOMS.KITCHEN;
    setEditingBox(null);
    setDraftOriginRoom(defaultRoom);
    setDraftDestRoom(defaultRoom);
    setDraftBoxId(generateBoxId(defaultRoom, boxes));
    setDraftContents('');
    setDraftFragile(false);
    setDraftPacked(false);
    setDraftNotes('');
    setFormErrors({});
    setIsModalVisible(true);
  };

  const openEditModal = (box) => {
    setEditingBox(box);
    setDraftBoxId(box.id);
    setDraftOriginRoom(box.originRoom);
    setDraftDestRoom(box.destinationRoom);
    setDraftContents((box.contents || []).join(', '));
    setDraftFragile(Boolean(box.isFragile));
    setDraftPacked(Boolean(box.isPacked));
    setDraftNotes(box.notes || '');
    setFormErrors({});
    setIsModalVisible(true);
  };

  const handleOriginRoomSelect = (roomKey) => {
    setDraftOriginRoom(roomKey);
    if (!editingBox) {
      setDraftBoxId(generateBoxId(roomKey, boxes));
    }
    if (formErrors.id) setFormErrors((prev) => ({ ...prev, id: '' }));
  };

  const handleSaveBox = () => {
    const comparisonBoxes = editingBox
      ? boxes.filter((item) => item.id !== editingBox.id)
      : boxes;

    const validation = validateMovingBoxInput(
      {
        id: draftBoxId,
        originRoom: draftOriginRoom,
        destinationRoom: draftDestRoom,
        contents: draftContents,
      },
      comparisonBoxes
    );

    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    const payload = {
      id: draftBoxId,
      originRoom: draftOriginRoom,
      destinationRoom: draftDestRoom,
      contents: draftContents,
      isFragile: draftFragile,
      isPacked: draftPacked,
      notes: draftNotes,
    };

    try {
      if (editingBox) {
        updateBox(editingBox.id, payload);
      } else {
        addBox(payload);
      }
      setIsModalVisible(false);
      setEditingBox(null);
    } catch (err) {
      setFormErrors({ id: err?.message || 'Unable to save box.' });
    }
  };

  const handleConfirmDelete = (box) => {
    Alert.alert(
      `Delete ${box.id}?`,
      'Remove this box and its printable label from your list?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteBox(box.id);
            if (previewBox?.id === box.id) setPreviewBox(null);
            if (editingBox?.id === box.id) {
              setIsModalVisible(false);
              setEditingBox(null);
            }
          },
        },
      ]
    );
  };

  const handleShareLabel = async (box) => {
    if (!box) return;
    try {
      await Share.share({
        title: `MovingMate Label — ${box.id}`,
        message: formatPrintableLabelText(box),
      });
    } catch {
      Alert.alert('Unable to share', 'Please try sharing this label again.');
    }
  };

  const handlePrintLabel = async (box) => {
    if (!box) return;
    setIsPrinting(true);
    try {
      const Print = require('expo-print');
      if (Print?.printAsync) {
        await Print.printAsync({ html: buildPrintableLabelHtml(box) });
        return;
      }
      await handleShareLabel(box);
    } catch {
      Alert.alert(
        'Print unavailable',
        'To print directly to PDF or AirPrint, install expo-print (`npx expo install expo-print`). Would you like to share the formatted label text instead?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Share Label', onPress: () => handleShareLabel(box) },
        ]
      );
    } finally {
      setIsPrinting(false);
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
          <Text style={styles.loadingText}>Loading your moving boxes…</Text>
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
          accessibilityLabel="Add new moving box"
        >
          <Text style={styles.addPillText}>+ New box</Text>
        </TouchableOpacity>
      </View>

      {/* Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>BOX LABELS</Text>
        <Text style={styles.title}>Box management</Text>
        <Text style={styles.subtitle}>
          Create, edit, search, pack, and print labels for every box.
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

      {/* Box Packing Completion Progress Card */}
      <DashboardCard
        variant="elevated"
        overline="BOX PACKING PROGRESS"
        title={`${boxSummary.packedBoxes} of ${boxSummary.totalBoxes} boxes packed`}
        subtitle={`${boxSummary.totalContents} listed items · ${overallProgress.percentage}% overall packing complete`}
        rightElement={
          <View style={styles.percentPill}>
            <Text style={styles.percentPillText}>
              {boxSummary.percentage}%
            </Text>
          </View>
        }
      >
        <ProgressBar
          progress={boxSummary.percentage}
          height={10}
          fillColor={
            boxSummary.percentage === 100
              ? colors.status.success.main
              : colors.primary.main
          }
          accessibilityLabel={`Box packing progress ${boxSummary.percentage} percent`}
        />

        <View style={styles.statsRow}>
          <View style={[styles.statPill, { backgroundColor: colors.primary.soft }]}>
            <Text style={[styles.statValue, { color: colors.primary.dark }]}>
              {boxSummary.totalBoxes}
            </Text>
            <Text style={[styles.statLabel, { color: colors.primary.dark }]}>
              Total
            </Text>
          </View>
          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.status.success.soft },
            ]}
          >
            <Text
              style={[styles.statValue, { color: colors.status.success.text }]}
            >
              {boxSummary.packedBoxes}
            </Text>
            <Text
              style={[styles.statLabel, { color: colors.status.success.text }]}
            >
              Packed
            </Text>
          </View>
          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.categories.fragile.bg },
            ]}
          >
            <Text
              style={[styles.statValue, { color: colors.categories.fragile.text }]}
            >
              {boxSummary.fragileCount}
            </Text>
            <Text
              style={[styles.statLabel, { color: colors.categories.fragile.text }]}
            >
              Fragile
            </Text>
          </View>
        </View>
      </DashboardCard>

      {/* Search Bar & Fragile Filter */}
      <View style={styles.searchSection}>
        <AppInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by Box ID, room, item, or fragile…"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Search moving boxes"
          rightAccessory={
            searchQuery ? (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                hitSlop={tokens.hitSlop.sm}
                style={styles.clearButton}
              >
                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>
            ) : null
          }
        />

        <View style={styles.filterMetaRow}>
          <Text style={styles.resultsText}>
            {visibleBoxes.length}{' '}
            {visibleBoxes.length === 1 ? 'box' : 'boxes'} found
          </Text>

          <TouchableOpacity
            style={[
              styles.fragileToggle,
              fragileOnly && styles.fragileToggleActive,
            ]}
            onPress={() => setFragileOnly((prev) => !prev)}
            activeOpacity={tokens.opacity.pressed}
          >
            <View style={styles.fragileDot} />
            <Text
              style={[
                styles.fragileToggleText,
                fragileOnly && styles.fragileToggleTextActive,
              ]}
            >
              Fragile only
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>No matching boxes</Text>
      <Text style={styles.emptySubtitle}>
        {searchQuery || fragileOnly
          ? 'Try searching a different box ID, room name, or item.'
          : 'Tap "+ New box" to create your first printable box label.'}
      </Text>
      {searchQuery || fragileOnly ? (
        <TouchableOpacity
          style={styles.emptyResetButton}
          onPress={() => {
            setSearchQuery('');
            setFragileOnly(false);
          }}
        >
          <Text style={styles.emptyResetText}>Reset search</Text>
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

      <FlatList
        data={visibleBoxes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <BoxLabelCard
            box={item}
            onPrintLabel={setPreviewBox}
            onTogglePacked={toggleBoxPacked}
            onEdit={openEditModal}
            onDelete={handleConfirmDelete}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />

      {/* Add / Edit Box Modal */}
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
                {editingBox ? 'EDIT BOX LABEL' : 'CREATE BOX LABEL'}
              </Text>
              <Text style={styles.modalTitle}>
                {editingBox ? `Edit ${editingBox.id}` : 'New moving box'}
              </Text>

              <AppInput
                label="Unique Box ID *"
                value={draftBoxId}
                onChangeText={(text) => {
                  setDraftBoxId(text.toUpperCase());
                  if (formErrors.id) setFormErrors((prev) => ({ ...prev, id: '' }));
                }}
                placeholder="e.g. BOX-KT-03"
                autoCapitalize="characters"
                autoCorrect={false}
                error={formErrors.id}
              />

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Origin room *</Text>
                <View style={styles.roomGrid}>
                  {VALID_PACKING_ROOMS.map((roomKey) => {
                    const meta = PACKING_ROOM_META[roomKey];
                    const isSelected = draftOriginRoom === roomKey;
                    return (
                      <TouchableOpacity
                        key={`origin-${roomKey}`}
                        style={[
                          styles.roomChip,
                          isSelected && {
                            backgroundColor: meta.bg,
                            borderColor: meta.dot,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => handleOriginRoomSelect(roomKey)}
                      >
                        <Text
                          style={[
                            styles.roomChipText,
                            isSelected && {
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

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Destination room *</Text>
                <View style={styles.roomGrid}>
                  {VALID_PACKING_ROOMS.map((roomKey) => {
                    const meta = PACKING_ROOM_META[roomKey];
                    const isSelected = draftDestRoom === roomKey;
                    return (
                      <TouchableOpacity
                        key={`dest-${roomKey}`}
                        style={[
                          styles.roomChip,
                          isSelected && {
                            backgroundColor: meta.bg,
                            borderColor: meta.dot,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => setDraftDestRoom(roomKey)}
                      >
                        <Text
                          style={[
                            styles.roomChipText,
                            isSelected && {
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
                label="Contents * (comma or newline separated)"
                value={draftContents}
                onChangeText={(text) => {
                  setDraftContents(text);
                  if (formErrors.contents) {
                    setFormErrors((prev) => ({ ...prev, contents: '' }));
                  }
                }}
                placeholder="e.g. Plates, Bowls, Wine glasses"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                style={styles.multilineInput}
                error={formErrors.contents}
              />

              <AppInput
                label="Handling notes (optional)"
                value={draftNotes}
                onChangeText={setDraftNotes}
                placeholder="e.g. This side up — open first"
              />

              <View style={styles.switchRow}>
                <View style={styles.switchCopy}>
                  <Text style={styles.fieldLabel}>Fragile label</Text>
                  <Text style={styles.switchCaption}>
                    Adds a high-visibility warning banner to the printable label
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
                    Counts toward box and overall packing completion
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
                  title={editingBox ? 'Save Changes' : 'Create Box'}
                  fullWidth={false}
                  onPress={handleSaveBox}
                  style={styles.modalActionFlex}
                />
              </View>

              {editingBox ? (
                <AppButton
                  title="Delete Box"
                  variant="ghost"
                  onPress={() => handleConfirmDelete(editingBox)}
                  textStyle={styles.deleteModalText}
                />
              ) : null}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Printable Label Preview Modal */}
      <Modal
        visible={Boolean(previewBox)}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewBox(null)}
      >
        <Pressable
          style={styles.previewBackdrop}
          onPress={() => setPreviewBox(null)}
        >
          <Pressable
            style={styles.previewModalCard}
            onPress={(event) => event.stopPropagation()}
          >
            {previewBox ? (
              <>
                <Text style={styles.previewHeading}>Printable label preview</Text>

                <View style={styles.printableLabelFrame}>
                  <View style={styles.printTopBar}>
                    <Text style={styles.printBrand}>MOVINGMATE</Text>
                    <Text style={styles.printBoxId}>{previewBox.id}</Text>
                  </View>

                  {previewBox.isFragile ? (
                    <View style={styles.printFragileStrip}>
                      <Text style={styles.printFragileText}>
                        FRAGILE • HANDLE WITH CARE
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.printRoomsRow}>
                    <View style={styles.printRoomCell}>
                      <Text style={styles.printMicro}>FROM</Text>
                      <Text style={styles.printRoomValue}>
                        {PACKING_ROOM_META[previewBox.originRoom]?.label}
                      </Text>
                    </View>
                    <View style={[styles.printRoomCell, styles.printDestCell]}>
                      <Text style={styles.printMicro}>TO DESTINATION</Text>
                      <Text style={styles.printDestValue}>
                        {(
                          PACKING_ROOM_META[previewBox.destinationRoom]?.label ||
                          ''
                        ).toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.printContentsBox}>
                    <Text style={styles.printMicro}>
                      CONTENTS ({previewBox.contents.length})
                    </Text>
                    {previewBox.contents.map((item, idx) => (
                      <Text
                        key={`print-${previewBox.id}-${idx}`}
                        style={styles.printBulletItem}
                      >
                        • {item}
                      </Text>
                    ))}
                  </View>

                  {previewBox.notes ? (
                    <View style={styles.printNotesBox}>
                      <Text style={styles.printNotesText}>
                        Note: {previewBox.notes}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.previewActions}>
                  <AppButton
                    title="Print / Save PDF"
                    loading={isPrinting}
                    onPress={() => handlePrintLabel(previewBox)}
                  />
                  <AppButton
                    title="Share Label Text"
                    variant="soft"
                    onPress={() => handleShareLabel(previewBox)}
                  />
                  <AppButton
                    title="Close"
                    variant="ghost"
                    onPress={() => setPreviewBox(null)}
                  />
                </View>
              </>
            ) : null}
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
    marginBottom: spacing.md,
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

  // Progress & Stats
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

  // Search
  searchSection: {
    gap: spacing.sm,
  },
  clearButton: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.background.subtle,
  },
  clearButtonText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  filterMetaRow: {
    ...components.rowBetween,
  },
  resultsText: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  fragileToggle: {
    ...components.row,
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  fragileToggleActive: {
    backgroundColor: colors.categories.fragile.bg,
    borderColor: colors.categories.fragile.dot,
  },
  fragileDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.categories.fragile.dot,
  },
  fragileToggleText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  fragileToggleTextActive: {
    color: colors.categories.fragile.text,
  },

  separator: {
    height: spacing.md,
  },

  // Empty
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

  // Add / Edit Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.background.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    maxHeight: '90%',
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
  fieldGroup: {
    gap: spacing.xs + 2,
  },
  fieldLabel: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  roomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  roomChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  roomChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  multilineInput: {
    minHeight: 80,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  switchRow: {
    ...components.rowBetween,
    gap: spacing.md,
  },
  switchCopy: {
    flex: 1,
    gap: 1,
  },
  switchCaption: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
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

  // Preview Modal
  previewBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
  },
  previewModalCard: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
    ...shadows.lg,
  },
  previewHeading: {
    ...typography.styles.h3,
    textAlign: 'center',
  },
  printableLabelFrame: {
    borderWidth: 2,
    borderColor: colors.text.primary,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.background.surface,
  },
  printTopBar: {
    ...components.rowBetween,
    backgroundColor: colors.primary.main,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  printBrand: {
    ...typography.styles.caption,
    fontWeight: typography.weights.extrabold,
    color: colors.primary.soft,
    letterSpacing: 1.4,
  },
  printBoxId: {
    ...typography.styles.h3,
    fontWeight: typography.weights.extrabold,
    color: colors.text.inverse,
    letterSpacing: 0.8,
  },
  printFragileStrip: {
    backgroundColor: colors.status.error.main,
    paddingVertical: spacing.xs + 2,
    alignItems: 'center',
  },
  printFragileText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.extrabold,
    color: colors.text.inverse,
    letterSpacing: 1,
  },
  printRoomsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1.5,
    borderBottomColor: colors.text.primary,
  },
  printRoomCell: {
    flex: 1,
    padding: spacing.md,
    gap: 2,
  },
  printDestCell: {
    backgroundColor: colors.background.canvas,
    borderLeftWidth: 1.5,
    borderLeftColor: colors.text.primary,
  },
  printMicro: {
    ...typography.styles.overline,
    fontSize: 10,
    color: colors.text.secondary,
  },
  printRoomValue: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  printDestValue: {
    ...typography.styles.title,
    fontWeight: typography.weights.extrabold,
    color: colors.text.primary,
  },
  printContentsBox: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  printBulletItem: {
    ...typography.styles.bodySmall,
    color: colors.text.primary,
  },
  printNotesBox: {
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border.strong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.canvas,
  },
  printNotesText: {
    ...typography.styles.caption,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  previewActions: {
    gap: spacing.sm,
  },
});
