import React, { useRef, useState } from 'react';
import {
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
import { AppButton, AppInput } from '../components';
import {
  createMovingTask,
  TASK_CATEGORIES,
  TASK_CATEGORY_META,
  TASK_PRIORITIES,
  TASK_PRIORITY_META,
  VALID_TASK_CATEGORIES,
  VALID_TASK_PRIORITIES,
  validateMovingTaskInput,
} from '../models';
import { ROUTES } from '../navigation/routes';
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
  onCancel = null,
}) {
  const initialCategory =
    route?.params?.defaultCategory &&
    VALID_TASK_CATEGORIES.includes(route.params.defaultCategory)
      ? route.params.defaultCategory
      : TASK_CATEGORIES.PRE_MOVE;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState(TASK_PRIORITIES.MEDIUM);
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
  const dueDateRef = useRef(null);

  const formValues = { title, description, category, dueDate, priority };
  const validation = validateMovingTaskInput(formValues);

  const errors = {
    title: touched.title ? validation.errors.title || '' : '',
    description: touched.description ? validation.errors.description || '' : '',
    category: touched.category ? validation.errors.category || '' : '',
    dueDate: touched.dueDate ? validation.errors.dueDate || '' : '',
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

  const handleSelectDatePreset = (days) => {
    setDueDate(getDefaultMoveDate(days));
    markTouched('dueDate');
    clearFormError();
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
    if (!result.isValid) {
      setFormError('Please fill in all required fields correctly.');
      if (result.errors.title) {
        titleRef.current?.focus();
      } else if (result.errors.description) {
        descriptionRef.current?.focus();
      } else if (result.errors.dueDate) {
        dueDateRef.current?.focus();
      }
      return;
    }

    try {
      setIsSaving(true);
      const newTask = createMovingTask({
        title,
        description,
        category,
        dueDate,
        priority,
        isCompleted: false,
      });

      if (onSaveTask) {
        await onSaveTask(newTask);
        return;
      }

      if (navigation?.navigate) {
        navigation.navigate({
          name: ROUTES.TIMELINE,
          params: { newTask },
          merge: true,
        });
      }
    } catch (err) {
      setFormError(
        err?.message || 'Unable to save this task right now. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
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

              <Text style={styles.topBarLabel}>New Task</Text>

              <View style={styles.topBarSpacer} />
            </View>

            {/* Heading */}
            <View style={styles.headingSection}>
              <Text style={styles.overline}>ADD TO TIMELINE</Text>
              <Text style={styles.title}>Add moving task</Text>
              <Text style={styles.subtitle}>
                Capture a relocation task with its phase, due date, and priority
                so nothing slips through the cracks.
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

              {/* Due Date (Required) */}
              <View style={styles.fieldGroup}>
                <AppInput
                  ref={dueDateRef}
                  label="Due date *"
                  value={dueDate}
                  onChangeText={(text) => {
                    setDueDate(text);
                    clearFormError();
                  }}
                  onBlur={() => markTouched('dueDate')}
                  placeholder="YYYY-MM-DD"
                  helperText="Enter a date or pick a quick shortcut below."
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="numbers-and-punctuation"
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                  error={errors.dueDate}
                  editable={!isSaving}
                />

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.datePresetRow}
                >
                  {DUE_DATE_PRESETS.map((preset) => {
                    const presetValue = getDefaultMoveDate(preset.days);
                    const isActive = dueDate.trim() === presetValue;
                    return (
                      <TouchableOpacity
                        key={preset.label}
                        style={[
                          components.chip.base,
                          styles.presetChip,
                          isActive && components.chip.active,
                        ]}
                        onPress={() => handleSelectDatePreset(preset.days)}
                        disabled={isSaving}
                        activeOpacity={tokens.opacity.pressed}
                        accessibilityRole="button"
                        accessibilityLabel={`Set due date to ${preset.label}`}
                      >
                        <Text
                          style={[
                            styles.presetChipText,
                            isActive && styles.presetChipTextActive,
                          ]}
                        >
                          {preset.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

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

            {/* Save & Cancel Action Buttons */}
            <View style={styles.actionsSection}>
              <AppButton
                title="Save Task"
                onPress={handleSave}
                loading={isSaving}
                accessibilityLabel="Save moving task"
              />
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={handleCancel}
                disabled={isSaving}
                accessibilityLabel="Cancel adding task"
              />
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
});
