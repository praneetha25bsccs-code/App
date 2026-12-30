import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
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
  clampDateToRange,
  formatMoveDate,
  getDefaultMoveDate,
  getStartOfDay,
  isValidDateObject,
  parseISODate,
  toISODate,
  validateISODate,
} from '../utils/dashboardHelpers';
import AppInput from './AppInput';

/**
 * DatePickerField
 *
 * Expo-compatible cross-platform date picker built on
 * `@react-native-community/datetimepicker` with consistent date formatting
 * across Android, iOS, and Web. Prevents invalid or out-of-range dates and
 * supports optional quick preset chips.
 *
 * Value & onChange contract uses local ISO `YYYY-MM-DD` strings.
 */
export default function DatePickerField({
  label = 'Date',
  value = '',
  onChange,
  onBlur = null,
  placeholder = 'Select a date',
  helperText = '',
  error = '',
  required = true,
  preventPastDates = true,
  minimumDate = null,
  maximumDate = null,
  presets = null,
  disabled = false,
  containerStyle,
  accessibilityLabel,
}) {
  const [showPicker, setShowPicker] = useState(false);
  const [iosDraftDate, setIosDraftDate] = useState(null);
  const [webDraft, setWebDraft] = useState(value || '');

  const effectiveMinDate = useMemo(() => {
    if (minimumDate && isValidDateObject(minimumDate)) {
      return getStartOfDay(minimumDate);
    }
    return preventPastDates ? getStartOfDay() : null;
  }, [minimumDate, preventPastDates]);

  const effectiveMaxDate = useMemo(() => {
    if (maximumDate && isValidDateObject(maximumDate)) {
      return getStartOfDay(maximumDate);
    }
    const max = getStartOfDay();
    max.setFullYear(max.getFullYear() + 5);
    return max;
  }, [maximumDate]);

  const parsedValue = useMemo(() => parseISODate(value), [value]);
  const displayValue = parsedValue ? formatMoveDate(value) : '';

  const internalError = useMemo(() => {
    if (error) return error;
    if (!value) return '';
    return validateISODate(value, {
      required,
      fieldLabel: label.replace(/\s*\*$/, ''),
      minimumDate: effectiveMinDate,
      maximumDate: effectiveMaxDate,
    });
  }, [error, value, required, label, effectiveMinDate, effectiveMaxDate]);

  const initialPickerDate = useMemo(
    () => clampDateToRange(parsedValue || new Date(), effectiveMinDate, effectiveMaxDate),
    [parsedValue, effectiveMinDate, effectiveMaxDate]
  );

  const commitDate = (dateObj) => {
    if (!isValidDateObject(dateObj)) return;
    const safeDate = clampDateToRange(dateObj, effectiveMinDate, effectiveMaxDate);
    const iso = toISODate(safeDate);
    setWebDraft(iso);
    onChange?.(iso);
    onBlur?.();
  };

  const handleOpenPicker = () => {
    if (disabled) return;
    setIosDraftDate(initialPickerDate);
    setShowPicker(true);
  };

  const handleAndroidChange = (event, selectedDate) => {
    setShowPicker(false);
    if (event?.type === 'set' && selectedDate) {
      commitDate(selectedDate);
    } else {
      onBlur?.();
    }
  };

  const handleIosChange = (_event, selectedDate) => {
    if (selectedDate && isValidDateObject(selectedDate)) {
      setIosDraftDate(
        clampDateToRange(selectedDate, effectiveMinDate, effectiveMaxDate)
      );
    }
  };

  const handleIosCancel = () => {
    setShowPicker(false);
    setIosDraftDate(null);
    onBlur?.();
  };

  const handleIosConfirm = () => {
    const chosen = iosDraftDate || initialPickerDate;
    setShowPicker(false);
    setIosDraftDate(null);
    commitDate(chosen);
  };

  const handlePresetPress = (days) => {
    if (disabled) return;
    const iso = getDefaultMoveDate(days);
    const parsed = parseISODate(iso);
    if (parsed) {
      commitDate(parsed);
    }
  };

  const handleWebChange = (text) => {
    setWebDraft(text);
    const trimmed = text.trim();
    if (!trimmed) {
      onChange?.('');
      return;
    }
    if (parseISODate(trimmed)) {
      onChange?.(trimmed);
    }
  };

  // Expo Web fallback using validated ISO input
  if (Platform.OS === 'web') {
    return (
      <View style={[styles.wrapper, containerStyle]}>
        <AppInput
          label={label}
          value={webDraft}
          onChangeText={handleWebChange}
          onBlur={onBlur}
          placeholder="YYYY-MM-DD"
          helperText={
            displayValue ? `Selected: ${displayValue}` : helperText || 'Use YYYY-MM-DD format.'
          }
          error={internalError}
          editable={!disabled}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={accessibilityLabel || label}
        />

        {Array.isArray(presets) && presets.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetRow}
          >
            {presets.map((preset) => {
              const presetISO = getDefaultMoveDate(preset.days);
              const isActive = value.trim() === presetISO;
              return (
                <TouchableOpacity
                  key={preset.label}
                  style={[
                    components.chip.base,
                    styles.presetChip,
                    isActive && components.chip.active,
                  ]}
                  onPress={() => handlePresetPress(preset.days)}
                  disabled={disabled}
                  activeOpacity={tokens.opacity.pressed}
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
        ) : null}
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableOpacity
        style={[
          components.input.container,
          styles.pickerTrigger,
          showPicker && components.input.focused,
          Boolean(internalError) && components.input.error,
          disabled && styles.pickerDisabled,
        ]}
        onPress={handleOpenPicker}
        disabled={disabled}
        activeOpacity={tokens.opacity.pressed}
        accessibilityRole="button"
        accessibilityLabel={
          accessibilityLabel ||
          `${label}: ${displayValue || placeholder}. Tap to choose a date.`
        }
      >
        <View style={styles.calendarIconBox}>
          <Text style={styles.calendarIconText}>CAL</Text>
        </View>

        <View style={styles.valueCopy}>
          <Text
            style={[
              styles.valueText,
              !displayValue && styles.placeholderText,
            ]}
            numberOfLines={1}
          >
            {displayValue || placeholder}
          </Text>
          {parsedValue ? (
            <Text style={styles.isoSubtext}>{value}</Text>
          ) : null}
        </View>

        <Text style={styles.actionCue}>
          {displayValue ? 'Change' : 'Pick'}
        </Text>
      </TouchableOpacity>

      {internalError ? (
        <Text style={styles.errorText} accessibilityLiveRegion="polite">
          {internalError}
        </Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}

      {/* Quick Date Presets */}
      {Array.isArray(presets) && presets.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetRow}
        >
          {presets.map((preset) => {
            const presetISO = getDefaultMoveDate(preset.days);
            const isActive = value.trim() === presetISO;
            return (
              <TouchableOpacity
                key={preset.label}
                style={[
                  components.chip.base,
                  styles.presetChip,
                  isActive && components.chip.active,
                ]}
                onPress={() => handlePresetPress(preset.days)}
                disabled={disabled}
                activeOpacity={tokens.opacity.pressed}
                accessibilityRole="button"
                accessibilityLabel={`Set date to ${preset.label}`}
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
      ) : null}

      {/* Android Native Dialog */}
      {Platform.OS === 'android' && showPicker ? (
        <DateTimePicker
          value={initialPickerDate}
          mode="date"
          display="default"
          minimumDate={effectiveMinDate || undefined}
          maximumDate={effectiveMaxDate || undefined}
          onChange={handleAndroidChange}
        />
      ) : null}

      {/* iOS Bottom Sheet Spinner Modal */}
      {Platform.OS === 'ios' ? (
        <Modal
          visible={showPicker}
          transparent
          animationType="slide"
          onRequestClose={handleIosCancel}
        >
          <Pressable style={styles.modalBackdrop} onPress={handleIosCancel}>
            <Pressable
              style={styles.iosSheet}
              onPress={(event) => event.stopPropagation()}
            >
              <View style={styles.iosSheetHeader}>
                <TouchableOpacity
                  onPress={handleIosCancel}
                  hitSlop={tokens.hitSlop.sm}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel date selection"
                >
                  <Text style={styles.iosCancelText}>Cancel</Text>
                </TouchableOpacity>

                <Text style={styles.iosSheetTitle}>
                  {label.replace(/\s*\*$/, '')}
                </Text>

                <TouchableOpacity
                  onPress={handleIosConfirm}
                  hitSlop={tokens.hitSlop.sm}
                  accessibilityRole="button"
                  accessibilityLabel="Confirm selected date"
                >
                  <Text style={styles.iosDoneText}>Done</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.iosPreviewText}>
                {formatMoveDate(toISODate(iosDraftDate || initialPickerDate))}
              </Text>

              <DateTimePicker
                value={iosDraftDate || initialPickerDate}
                mode="date"
                display="spinner"
                minimumDate={effectiveMinDate || undefined}
                maximumDate={effectiveMaxDate || undefined}
                onChange={handleIosChange}
                textColor={colors.text.primary}
                themeVariant="light"
                style={styles.iosPicker}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.xs + 2,
  },
  label: {
    ...typography.styles.label,
    color: colors.text.primary,
  },
  pickerTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    minHeight: 54,
  },
  pickerDisabled: {
    backgroundColor: colors.background.subtle,
    opacity: tokens.opacity.muted,
  },
  calendarIconBox: {
    width: 38,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary.soft,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarIconText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.primary.dark,
    letterSpacing: 0.5,
  },
  valueCopy: {
    flex: 1,
    gap: 1,
  },
  valueText: {
    ...typography.styles.bodyMedium,
    color: colors.text.primary,
  },
  placeholderText: {
    color: components.input.placeholderColor,
    fontWeight: typography.weights.regular,
  },
  isoSubtext: {
    ...typography.styles.caption,
    fontSize: 11,
    color: colors.text.tertiary,
  },
  actionCue: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.main,
  },
  errorText: {
    ...typography.styles.caption,
    color: colors.status.error.text,
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  helperText: {
    ...typography.styles.caption,
    color: colors.text.tertiary,
    marginTop: 2,
  },

  // Presets
  presetRow: {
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

  // iOS Modal Sheet
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay.backdrop,
    justifyContent: 'flex-end',
  },
  iosSheet: {
    backgroundColor: colors.background.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.base,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
    ...shadows.lg,
  },
  iosSheetHeader: {
    ...components.rowBetween,
    paddingBottom: spacing.sm,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border.subtle,
  },
  iosSheetTitle: {
    ...typography.styles.title,
    color: colors.text.primary,
  },
  iosCancelText: {
    ...typography.styles.bodyMedium,
    color: colors.text.secondary,
  },
  iosDoneText: {
    ...typography.styles.bodyMedium,
    color: colors.primary.main,
    fontWeight: typography.weights.semibold,
  },
  iosPreviewText: {
    ...typography.styles.label,
    color: colors.primary.dark,
    textAlign: 'center',
    paddingTop: spacing.xs,
  },
  iosPicker: {
    width: '100%',
    alignSelf: 'center',
  },
});
