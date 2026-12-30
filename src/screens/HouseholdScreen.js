import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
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
  HouseholdMemberCard,
  ProgressBar,
} from '../components';
import { useTasks } from '../context/TasksContext';
import {
  createHouseholdMember,
  formatMemberShareText,
  getHouseholdSharingSummary,
  getMemberResponsibilities,
  MEMBER_ROLE_META,
  MEMBER_ROLES,
  SAMPLE_HOUSEHOLD_MEMBERS,
  TASK_CATEGORY_META,
  updateHouseholdMember,
  VALID_MEMBER_ROLES,
  validateHouseholdMemberInput,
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
 * HouseholdScreen
 *
 * Family and helper sharing screen connected to live TasksContext.
 * Manage household members & helpers by name and contact details,
 * assign/unassign moving tasks, track responsibilities, share checklists,
 * and display live assigned task completion status.
 */
export default function HouseholdScreen({
  navigation = null,
  initialMembers = SAMPLE_HOUSEHOLD_MEMBERS,
  onBack = null,
}) {
  const { tasks, sortedTasks, toggleComplete, updateTask } = useTasks();

  const [members, setMembers] = useState(initialMembers);

  // Add / Edit Member Modal
  const [isMemberModalVisible, setIsMemberModalVisible] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [draftName, setDraftName] = useState('');
  const [draftRole, setDraftRole] = useState(MEMBER_ROLES.FAMILY);
  const [draftPhone, setDraftPhone] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Assign Tasks Modal
  const [assigningMember, setAssigningMember] = useState(null);

  const sharingSummary = useMemo(
    () => getHouseholdSharingSummary(members, tasks),
    [members, tasks]
  );

  const unassignedTasks = useMemo(() => {
    const memberIds = new Set(members.map((m) => m.id));
    const memberNames = new Set(members.map((m) => m.name.trim().toLowerCase()));
    const memberFirstNames = new Set(
      members.map((m) => m.name.trim().toLowerCase().split(/\s+/)[0])
    );

    return sortedTasks.filter((task) => {
      if (task.assignedMemberId && memberIds.has(task.assignedMemberId)) {
        return false;
      }
      if (task.assignedTo) {
        const lower = task.assignedTo.trim().toLowerCase();
        if (memberNames.has(lower) || memberFirstNames.has(lower)) {
          return false;
        }
      }
      return true;
    });
  }, [members, sortedTasks]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const openAddMemberModal = () => {
    setEditingMember(null);
    setDraftName('');
    setDraftRole(MEMBER_ROLES.FAMILY);
    setDraftPhone('');
    setDraftEmail('');
    setDraftNotes('');
    setFormErrors({});
    setIsMemberModalVisible(true);
  };

  const openEditMemberModal = (member) => {
    setEditingMember(member);
    setDraftName(member.name);
    setDraftRole(member.role);
    setDraftPhone(member.phone || '');
    setDraftEmail(member.email || '');
    setDraftNotes(member.notes || '');
    setFormErrors({});
    setIsMemberModalVisible(true);
  };

  const handleSaveMember = () => {
    const payload = {
      name: draftName,
      role: draftRole,
      phone: draftPhone,
      email: draftEmail,
      notes: draftNotes,
    };

    const validation = validateHouseholdMemberInput(payload);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      return;
    }

    try {
      if (editingMember) {
        const nextMember = updateHouseholdMember(editingMember, payload);
        setMembers((prev) =>
          prev.map((m) => (m.id === editingMember.id ? nextMember : m))
        );
        // Keep assigned task display names synchronized if renamed
        if (nextMember.name !== editingMember.name) {
          for (const task of tasks) {
            if (task.assignedMemberId === editingMember.id) {
              updateTask(task.id, { assignedTo: nextMember.name });
            }
          }
        }
      } else {
        const newMember = createHouseholdMember(payload);
        setMembers((prev) => [...prev, newMember]);
      }
      setIsMemberModalVisible(false);
      setEditingMember(null);
    } catch (err) {
      setFormErrors({ name: err?.message || 'Unable to save member.' });
    }
  };

  const handleConfirmDeleteMember = (member) => {
    Alert.alert(
      `Remove ${member.name}?`,
      'Tasks assigned to this member will remain in your timeline as unassigned.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            for (const task of tasks) {
              if (task.assignedMemberId === member.id) {
                updateTask(task.id, {
                  assignedMemberId: null,
                  assignedTo: '',
                });
              }
            }
            setMembers((prev) => prev.filter((m) => m.id !== member.id));
            if (editingMember?.id === member.id) {
              setIsMemberModalVisible(false);
              setEditingMember(null);
            }
            if (assigningMember?.id === member.id) {
              setAssigningMember(null);
            }
          },
        },
      ]
    );
  };

  const handleToggleTaskAssignment = (member, task) => {
    const isCurrentlyAssigned =
      task.assignedMemberId === member.id ||
      (task.assignedTo &&
        task.assignedTo.trim().toLowerCase() === member.name.trim().toLowerCase());

    if (isCurrentlyAssigned) {
      updateTask(task.id, { assignedMemberId: null, assignedTo: '' });
    } else {
      updateTask(task.id, {
        assignedMemberId: member.id,
        assignedTo: member.name,
      });
    }
  };

  const handleShareMemberTasks = async (member) => {
    try {
      await Share.share({
        title: `MovingMate Responsibilities — ${member.name}`,
        message: formatMemberShareText(member, tasks),
      });
    } catch {
      Alert.alert(
        'Unable to share',
        'Please try sharing these responsibilities again.'
      );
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
          style={styles.addPill}
          onPress={openAddMemberModal}
          hitSlop={tokens.hitSlop.sm}
          activeOpacity={tokens.opacity.pressed}
          accessibilityRole="button"
          accessibilityLabel="Add household member or helper"
        >
          <Text style={styles.addPillText}>+ Add helper</Text>
        </TouchableOpacity>
      </View>

      {/* Heading */}
      <View style={styles.headingSection}>
        <Text style={styles.overline}>FAMILY & HELPER SHARING</Text>
        <Text style={styles.title}>Move team & duties</Text>
        <Text style={styles.subtitle}>
          Add family members, friends, or movers, assign moving tasks, and track
          every responsibility together.
        </Text>
      </View>

      {/* Sharing Overview Card */}
      <DashboardCard
        variant="elevated"
        overline="TEAM PROGRESS"
        title={`${sharingSummary.completedAssignedCount} of ${sharingSummary.assignedCount} assigned tasks done`}
        subtitle={`${sharingSummary.unassignedCount} ${
          sharingSummary.unassignedCount === 1 ? 'task' : 'tasks'
        } still unassigned`}
        rightElement={
          <View style={styles.percentPill}>
            <Text style={styles.percentPillText}>
              {sharingSummary.percentage}%
            </Text>
          </View>
        }
      >
        <ProgressBar
          progress={sharingSummary.percentage}
          height={10}
          fillColor={
            sharingSummary.percentage === 100
              ? colors.status.success.main
              : colors.primary.main
          }
          accessibilityLabel={`Assigned task completion ${sharingSummary.percentage} percent`}
        />

        <View style={styles.statsRow}>
          <View style={[styles.statTile, { backgroundColor: colors.primary.soft }]}>
            <Text style={[styles.statValue, { color: colors.primary.dark }]}>
              {sharingSummary.memberCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.primary.dark }]}>
              Members
            </Text>
          </View>

          <View style={[styles.statTile, { backgroundColor: colors.accent.slateSoft }]}>
            <Text style={[styles.statValue, { color: colors.status.info.text }]}>
              {sharingSummary.assignedCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.status.info.text }]}>
              Assigned
            </Text>
          </View>

          <View style={[styles.statTile, { backgroundColor: colors.secondary.soft }]}>
            <Text style={[styles.statValue, { color: colors.secondary.dark }]}>
              {sharingSummary.unassignedCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.secondary.dark }]}>
              Unassigned
            </Text>
          </View>
        </View>
      </DashboardCard>

      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>Household & helpers</Text>
        <Text style={styles.sectionCount}>
          {members.length} {members.length === 1 ? 'person' : 'people'}
        </Text>
      </View>
    </View>
  );

  const renderFooter = () => {
    if (unassignedTasks.length === 0) return null;
    return (
      <View style={styles.unassignedSection}>
        <View style={styles.sectionTitleRow}>
          <Text style={styles.sectionTitle}>Unassigned tasks</Text>
          <Text style={styles.sectionCount}>
            {unassignedTasks.length} waiting
          </Text>
        </View>

        <View style={styles.unassignedCard}>
          {unassignedTasks.slice(0, 5).map((task) => {
            const catMeta = TASK_CATEGORY_META[task.category];
            return (
              <View key={task.id} style={styles.unassignedRow}>
                <View style={styles.unassignedCopy}>
                  <Text style={styles.unassignedTitle} numberOfLines={1}>
                    {task.title}
                  </Text>
                  <Text style={styles.unassignedMeta}>
                    {catMeta?.label || task.category} · Due {task.dueDate}
                  </Text>
                </View>

                {members.length > 0 ? (
                  <TouchableOpacity
                    style={styles.quickAssignButton}
                    onPress={() => setAssigningMember(members[0])}
                  >
                    <Text style={styles.quickAssignText}>Assign</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            );
          })}
          {unassignedTasks.length > 5 ? (
            <Text style={styles.moreText}>
              +{unassignedTasks.length - 5} more unassigned tasks available when
              you tap &quot;Assign tasks&quot; on any member.
            </Text>
          ) : null}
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
        data={members}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <HouseholdMemberCard
            member={item}
            responsibilities={getMemberResponsibilities(item, tasks)}
            onToggleTask={toggleComplete}
            onAssignTasks={setAssigningMember}
            onShare={handleShareMemberTasks}
            onEdit={openEditMemberModal}
            onDelete={handleConfirmDeleteMember}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Add / Edit Helper Modal */}
      <Modal
        visible={isMemberModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsMemberModalVisible(false)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setIsMemberModalVisible(false)}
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
                {editingMember ? 'EDIT MEMBER' : 'ADD HELPER'}
              </Text>
              <Text style={styles.modalTitle}>
                {editingMember ? 'Update details' : 'Add household member'}
              </Text>

              {formErrors.contact ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>
                    {formErrors.contact}
                  </Text>
                </View>
              ) : null}

              <AppInput
                label="Full name *"
                value={draftName}
                onChangeText={(text) => {
                  setDraftName(text);
                  if (formErrors.name) {
                    setFormErrors((prev) => ({ ...prev, name: '' }));
                  }
                }}
                placeholder="e.g. Jamie Rivera"
                autoCapitalize="words"
                error={formErrors.name}
              />

              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Role *</Text>
                <View style={styles.chipWrap}>
                  {VALID_MEMBER_ROLES.map((roleKey) => {
                    const meta = MEMBER_ROLE_META[roleKey];
                    const isActive = draftRole === roleKey;
                    return (
                      <TouchableOpacity
                        key={roleKey}
                        style={[
                          styles.roleChip,
                          isActive && {
                            backgroundColor: meta.bg,
                            borderColor: meta.dot,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => setDraftRole(roleKey)}
                      >
                        <Text
                          style={[
                            styles.roleChipText,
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
                label="Phone number"
                value={draftPhone}
                onChangeText={(text) => {
                  setDraftPhone(text);
                  if (formErrors.phone || formErrors.contact) {
                    setFormErrors((prev) => ({
                      ...prev,
                      phone: '',
                      contact: '',
                    }));
                  }
                }}
                placeholder="+1 (555) 234-5678"
                keyboardType="phone-pad"
                error={formErrors.phone}
              />

              <AppInput
                label="Email address"
                value={draftEmail}
                onChangeText={(text) => {
                  setDraftEmail(text);
                  if (formErrors.email || formErrors.contact) {
                    setFormErrors((prev) => ({
                      ...prev,
                      email: '',
                      contact: '',
                    }));
                  }
                }}
                placeholder="helper@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                error={formErrors.email}
              />

              <AppInput
                label="Notes / availability (optional)"
                value={draftNotes}
                onChangeText={setDraftNotes}
                placeholder="e.g. Available Saturday morning with SUV"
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
                  onPress={() => setIsMemberModalVisible(false)}
                  style={styles.modalActionFlex}
                />
                <AppButton
                  title={editingMember ? 'Save Changes' : 'Add Member'}
                  fullWidth={false}
                  onPress={handleSaveMember}
                  style={styles.modalActionFlex}
                />
              </View>

              {editingMember ? (
                <AppButton
                  title="Remove Member"
                  variant="ghost"
                  onPress={() => handleConfirmDeleteMember(editingMember)}
                  textStyle={styles.deleteModalText}
                />
              ) : null}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Assign Tasks Modal */}
      <Modal
        visible={Boolean(assigningMember)}
        transparent
        animationType="slide"
        onRequestClose={() => setAssigningMember(null)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setAssigningMember(null)}
        >
          <Pressable
            style={styles.sheetCard}
            onPress={(event) => event.stopPropagation()}
          >
            {assigningMember ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.sheetContent}
              >
                <Text style={styles.modalOverline}>ASSIGN TASKS</Text>
                <Text style={styles.modalTitle}>{assigningMember.name}</Text>
                <Text style={styles.modalSubtitle}>
                  Tap any moving task below to assign or unassign it.
                </Text>

                <View style={styles.assignList}>
                  {sortedTasks.map((task) => {
                    const isAssigned =
                      task.assignedMemberId === assigningMember.id ||
                      (task.assignedTo &&
                        task.assignedTo.trim().toLowerCase() ===
                          assigningMember.name.trim().toLowerCase());
                    const assignedOther =
                      !isAssigned && task.assignedTo ? task.assignedTo : null;

                    return (
                      <TouchableOpacity
                        key={`pick-${task.id}`}
                        style={[
                          styles.assignRow,
                          isAssigned && styles.assignRowSelected,
                        ]}
                        onPress={() =>
                          handleToggleTaskAssignment(assigningMember, task)
                        }
                        activeOpacity={tokens.opacity.pressed}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: isAssigned }}
                      >
                        <View
                          style={[
                            styles.assignCheckbox,
                            isAssigned && styles.assignCheckboxSelected,
                          ]}
                        >
                          {isAssigned ? (
                            <Text style={styles.assignCheckmark}>✓</Text>
                          ) : null}
                        </View>

                        <View style={styles.assignCopy}>
                          <Text
                            style={[
                              styles.assignTitle,
                              task.isCompleted && styles.assignTitleDone,
                            ]}
                            numberOfLines={1}
                          >
                            {task.title}
                          </Text>
                          <Text style={styles.assignMeta}>
                            {task.isCompleted ? 'Completed' : 'Pending'} · Due{' '}
                            {task.dueDate}
                            {assignedOther ? ` · With ${assignedOther}` : ''}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <AppButton
                  title="Done"
                  onPress={() => setAssigningMember(null)}
                />
              </ScrollView>
            ) : null}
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
    fontSize: 11,
    fontWeight: typography.weights.medium,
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

  // Unassigned section
  unassignedSection: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  unassignedCard: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.lg,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    padding: spacing.base,
    gap: spacing.sm,
  },
  unassignedRow: {
    ...components.rowBetween,
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border.subtle,
  },
  unassignedCopy: {
    flex: 1,
    gap: 1,
  },
  unassignedTitle: {
    ...typography.styles.bodySmall,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  unassignedMeta: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
  quickAssignButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.primary.soft,
  },
  quickAssignText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
  moreText: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
    textAlign: 'center',
    paddingTop: spacing.xs,
  },

  // Modals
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
  errorBanner: {
    backgroundColor: colors.status.error.soft,
    borderColor: colors.status.error.border,
    borderWidth: borderWidth.thin,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  errorBannerText: {
    ...typography.styles.caption,
    color: colors.status.error.text,
    fontWeight: typography.weights.medium,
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
  roleChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  roleChipText: {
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

  // Assign Tasks List
  assignList: {
    gap: spacing.sm,
  },
  assignRow: {
    ...components.row,
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  assignRowSelected: {
    backgroundColor: colors.primary.soft,
    borderColor: colors.primary.main,
  },
  assignCheckbox: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
    borderWidth: borderWidth.medium,
    borderColor: colors.border.strong,
    backgroundColor: colors.background.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assignCheckboxSelected: {
    borderColor: colors.primary.main,
    backgroundColor: colors.primary.main,
  },
  assignCheckmark: {
    color: colors.text.inverse,
    fontSize: 13,
    fontWeight: typography.weights.bold,
  },
  assignCopy: {
    flex: 1,
    gap: 2,
  },
  assignTitle: {
    ...typography.styles.bodySmall,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  assignTitleDone: {
    textDecorationLine: 'line-through',
    color: colors.text.secondary,
  },
  assignMeta: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
  },
});
