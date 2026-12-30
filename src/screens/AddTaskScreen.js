import React, { useRef, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { AppButton, AppInput, DatePickerField } from '../components';
import { useTasks } from '../context/TasksContext';
import {
  TASK_CATEGORIES,
  TASK_CATEGORY_META,
  TASK_PRIORITIES,
  TASK_PRIORITY_META,
  VALID_TASK_CATEGORIES,
  VALID_TASK_PRIORITIES,
  validateMovingTaskInput,
} from '../models';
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
import { getStartOfDay, validateISODate } from '../utils/dashboardHelpers';

const DUE_DATE_PRESETS = [
  { label: 'Today', days: 0 },
  { label: '+3 days', days: 3 },
  { label: '+7 days', days: 7 },
  { label: '+14 days', days: 14 },
  { label: '+30 days', days: 30 },
];

/**
 * AddTaskScreen
 *
 * Keyboard-friendly form screen for adding a new relocation task with
 * title, description, category, due date, and priority fields, plus
 * required-field validation and Save / Cancel actions.
 */
export default function AddTaskScreen({
  navigation = null,
  route = null,
  onSaveTask = null,
  onDeleteTask = null,
  onCancel = null,
}) {
  const { addTask, updateTask, deleteTask, getTaskById } = useTasks();

  const editingTaskId = route?.params?.taskId || route?.params?.task?.id || null;
  const existingTask = editingTaskId
    ? getTaskById(editingTaskId) || route?.params?.task || null
    : null;
  const isEditing = Boolean(existingTask);

  const initialCategory =
    existingTask?.category && VALID_TASK_CATEGORIES.includes(existingTask.category)
      ? existingTask.category
      : route?.params?.defaultCategory &&
          VALID_TASK_CATEGORIES.includes(route.params.defaultCategory)
        ? route.params.defaultCategory
        : TASK_CATEGORIES.PRE_MOVE;

  const initialPriority =
    existingTask?.priority && VALID_TASK_PRIORITIES.includes(existingTask.priority)
      ? existingTask.priority
      : TASK_PRIORITIES.MEDIUM;

  const [title, setTitle] = useState(existingTask?.title || '');
  const [description, setDescription] = useState(existingTask?.description || '');
  const [category, setCategory] = useState(initialCategory);
  const [dueDate, setDueDate] = useState(existingTask?.dueDate || '');
  const [priority, setPriority] = useState(initialPriority);
  const [touched, setTouched] = useState({
    title: false,
    description: false,
    category: false,
    dueDate: false,
    priority: false,
  });
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const titleRef = useRef(null);
  const descriptionRef = useRef(null);

  const formValues = { title, description, category, dueDate, priority };
  const validation = validateMovingTaskInput(formValues);
  const dueDateRangeError =
    dueDate && !isEditing
      ? validateISODate(dueDate, {
          required: true,
          fieldLabel: 'Due date',
          minimumDate: getStartOfDay(),
        })
      : '';

  const errors = {
    title: touched.title ? validation.errors.title || '' : '',
    description: touched.description ? validation.errors.description || '' : '',
    category: touched.category ? validation.errors.category || '' : '',
    dueDate: touched.dueDate
      ? validation.errors.dueDate || dueDateRangeError || ''
      : '',
    priority: touched.priority ? validation.errors.priority || '' : '',
  };

  const clearFormError = () => {
    if (formError) setFormError('');
  };

  const markTouched = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleCancel = () => {
    Keyboard.dismiss();
    if (onCancel) {
      onCancel();
      return;
    }
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const handleSave = async () => {
    Keyboard.dismiss();
    setFormError('');
    setTouched({
      title: true,
      description: true,
      category: true,
      dueDate: true,
      priority: true,
    });

    const result = validateMovingTaskInput(formValues);
    const rangeErr = isEditing
      ? ''
      : validateISODate(dueDate, {
          required: true,
          fieldLabel: 'Due date',
          minimumDate: getStartOfDay(),
        });
    if (!result.isValid || rangeErr) {
      setFormError('Please fill in all required fields correctly.');
      if (result.errors.title) {
        titleRef.current?.focus();
      } else if (result.errors.description) {
        descriptionRef.current?.focus();
      }
      return;
    }

    try {
      setIsSaving(true);

      if (isEditing && existingTask) {
        const updates = {
          title,
          description,
          category,
          dueDate,
          priority,
        };
        updateTask(existingTask.id, updates);

        if (onSaveTask) {
          await onSaveTask({ ...existingTask, ...updates });
          return;
        }
      } else {
        const savedTask = addTask({
          title,
          description,
          category,
          dueDate,
          priority,
          isCompleted: false,
        });

        if (onSaveTask) {
          await onSaveTask(savedTask);
          return;
        }
      }

      if (navigation?.canGoBack?.()) {
        navigation.goBack();
      }
    } catch (err) {
      setFormError(
        err?.message || 'Unable to save this task right now. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!existingTask) return;
    Alert.alert(
      'Delete task?',
      `Remove "${existingTask.title}" from your moving timeline?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteTask(existingTask.id);
            if (onDeleteTask) {
              onDeleteTask(existingTask.id);
              return;
            }
            if (navigation?.canGoBack?.()) {
              navigation.goBack();
            }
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

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 16}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Bar */}
            <View style={styles.topBar}>
              <TouchableOpacity
                style={styles.cancelTopButton}
                onPress={handleCancel}
                hitSlop={tokens.hitSlop.sm}
                activeOpacity={tokens.opacity.pressed}
                disabled={isSaving}
                accessibilityRole="button"
                accessibilityLabel="Cancel and return to timeline"
              >
                <Text style={styles.cancelTopText}>Cancel</Text>
              </TouchableOpacity>

              <Text style={styles.topBarLabel}>
                {isEditing ? 'Edit Task' : 'New Task'}
              </Text>

              <View style={styles.topBarSpacer} />
            </View>

            {/* Heading */}
            <View style={styles.headingSection}>
              <Text style={styles.overline}>
                {isEditing ? 'UPDATE TIMELINE TASK' : 'ADD TO TIMELINE'}
              </Text>
              <Text style={styles.title}>
                {isEditing ? 'Edit moving task' : 'Add moving task'}
              </Text>
              <Text style={styles.subtitle}>
                {isEditing
                  ? 'Adjust details, deadline, or priority for this task.'
                  : 'Capture a relocation task with its phase, due date, and priority so nothing slips through the cracks.'}
              </Text>
            </View>

            {/* Form Card */}
            <View style={styles.formCard}>
              {formError ? (
                <View
                  style={styles.errorBanner}
                  accessibilityLiveRegion="polite"
                >
                  <Text style={styles.errorBannerText}>{formError}</Text>
                </View>
              ) : null}

              {/* Task Title (Required) */}
              <AppInput
                ref={titleRef}
                label="Task title *"
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  clearFormError();
                }}
                onBlur={() => markTouched('title')}
                placeholder="e.g. Label bedroom boxes"
                maxLength={100}
                returnKeyType="next"
                blurOnSubmit={false}
                onSubmitEditing={() => descriptionRef.current?.focus()}
                error={errors.title}
                editable={!isSaving}
              />

              {/* Description (Optional) */}
              <AppInput
                ref={descriptionRef}
                label="Description"
                value={description}
                onChangeText={(text) => {
                  setDescription(text);
                  clearFormError();
                }}
                onBlur={() => markTouched('description')}
                placeholder="Add notes, room details, or reminders (optional)"
                helperText={`${description.length}/500 characters`}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                maxLength={500}
                error={errors.description}
                editable={!isSaving}
                style={styles.multilineInput}
              />

              {/* Category Selector (Required) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Category *</Text>
                <View style={styles.optionRow}>
                  {VALID_TASK_CATEGORIES.map((categoryKey) => {
                    const meta = TASK_CATEGORY_META[categoryKey];
                    const isSelected = category === categoryKey;
                    return (
                      <TouchableOpacity
                        key={categoryKey}
                        style={[
                          styles.optionChip,
                          isSelected && {
                            backgroundColor: meta.bg,
                            borderColor: meta.accent,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => {
                          setCategory(categoryKey);
                          markTouched('category');
                          clearFormError();
                        }}
                        disabled={isSaving}
                        activeOpacity={tokens.opacity.pressed}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`Category: ${meta.label}`}
                      >
                        <View
                          style={[
                            styles.optionDot,
                            { backgroundColor: meta.accent },
                          ]}
                        />
                        <Text
                          style={[
                            styles.optionChipText,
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
                {errors.category ? (
                  <Text
                    style={styles.errorText}
                    accessibilityLiveRegion="polite"
                  >
                    {errors.category}
                  </Text>
                ) : null}
              </View>

              {/* Due Date (Required, Expo-compatible Date Picker) */}
              <DatePickerField
                label="Due date *"
                value={dueDate}
                onChange={(iso) => {
                  setDueDate(iso);
                  clearFormError();
                }}
                onBlur={() => markTouched('dueDate')}
                placeholder="Choose a task deadline"
                helperText="Select today or a future date for this deadline."
                error={errors.dueDate}
                required
                preventPastDates={!isEditing}
                presets={DUE_DATE_PRESETS}
                disabled={isSaving}
                accessibilityLabel="Task due date"
              />

              {/* Priority Selector (Required) */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Priority *</Text>
                <View style={styles.optionRow}>
                  {VALID_TASK_PRIORITIES.map((priorityKey) => {
                    const meta = TASK_PRIORITY_META[priorityKey];
                    const isSelected = priority === priorityKey;
                    return (
                      <TouchableOpacity
                        key={priorityKey}
                        style={[
                          styles.optionChip,
                          styles.priorityChip,
                          isSelected && {
                            backgroundColor: meta.bg,
                            borderColor: meta.accent,
                            borderWidth: borderWidth.medium,
                          },
                        ]}
                        onPress={() => {
                          setPriority(priorityKey);
                          markTouched('priority');
                          clearFormError();
                        }}
                        disabled={isSaving}
                        activeOpacity={tokens.opacity.pressed}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={`Priority: ${meta.label}`}
                      >
                        <View
                          style={[
                            styles.optionDot,
                            { backgroundColor: meta.accent },
                          ]}
                        />
                        <Text
                          style={[
                            styles.optionChipText,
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
                {errors.priority ? (
                  <Text
                    style={styles.errorText}
                    accessibilityLiveRegion="polite"
                  >
                    {errors.priority}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Save, Cancel & Delete Action Buttons */}
            <View style={styles.actionsSection}>
              <AppButton
                title={isEditing ? 'Save Changes' : 'Save Task'}
                onPress={handleSave}
                loading={isSaving}
                accessibilityLabel={isEditing ? 'Save task changes' : 'Save moving task'}
              />
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={handleCancel}
                disabled={isSaving}
                accessibilityLabel={isEditing ? 'Cancel editing task' : 'Cancel adding task'}
              />
              {isEditing ? (
                <AppButton
                  title="Delete Task"
                  variant="ghost"
                  onPress={handleConfirmDelete}
                  disabled={isSaving}
                  textStyle={styles.deleteButtonText}
                  accessibilityLabel="Delete this moving task"
                />
              ) : null}
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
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

  // Top Bar
  topBar: {
    ...components.rowBetween,
  },
  cancelTopButton: {
    paddingVertical: spacing.xs,
    paddingRight: spacing.sm,
    minHeight: layout.minTouchTarget,
    justifyContent: 'center',
  },
  cancelTopText: {
    ...typography.styles.bodyMedium,
    color: colors.primary.main,
  },
  topBarLabel: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  topBarSpacer: {
    width: 56,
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

  // Form Card
  formCard: {
    ...cardStyles.elevated,
    gap: spacing.base,
  },
  errorBanner: {
    backgroundColor: colors.status.error.soft,
    borderColor: colors.status.error.border,
    borderWidth: borderWidth.thin,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  errorBannerText: {
    ...typography.styles.bodySmall,
    color: colors.status.error.text,
    fontWeight: typography.weights.medium,
  },
  fieldGroup: {
    gap: spacing.xs + 2,
  },
  label: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  multilineInput: {
    minHeight: 88,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },

  // Selectors
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: 2,
  },
  optionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    backgroundColor: colors.background.surface,
  },
  priorityChip: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 88,
  },
  optionDot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
  optionChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },

  // Date presets
  datePresetRow: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  presetChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  presetChipText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
  },
  presetChipTextActive: {
    color: colors.primary.dark,
    fontWeight: typography.weights.semibold,
  },

  errorText: {
    ...typography.styles.caption,
    color: colors.status.error.text,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },

  // Actions
  actionsSection: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  deleteButtonText: {
    color: colors.status.error.text,
  },
});
