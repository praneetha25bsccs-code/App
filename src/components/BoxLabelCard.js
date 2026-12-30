import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { PACKING_ROOM_META } from '../models';
import {
  borderWidth,
  cardStyles,
  colors,
  components,
  radius,
  spacing,
  tokens,
  typography,
} from '../theme/theme';

/**
 * Reusable physical-label styled card for a moving box.
 * Shows unique Box ID, origin -> destination rooms, contents list,
 * fragile stamp, notes, and Print / Delete actions.
 */
export default function BoxLabelCard({
  box,
  onPrintLabel,
  onTogglePacked = null,
  onEdit = null,
  onDelete = null,
}) {
  const originMeta =
    PACKING_ROOM_META[box.originRoom] || PACKING_ROOM_META['living-room'];
  const destMeta =
    PACKING_ROOM_META[box.destinationRoom] || PACKING_ROOM_META['living-room'];

  return (
    <View
      style={[
        cardStyles.default,
        styles.card,
        box.isFragile && styles.cardFragile,
      ]}
      accessibilityLabel={`Box ${box.id}, from ${originMeta.label} to ${destMeta.label}${
        box.isFragile ? ', fragile' : ''
      }`}
    >
      {/* Top Label Header */}
      <View
        style={[
          styles.labelHeader,
          box.isFragile ? styles.headerFragile : styles.headerDefault,
        ]}
      >
        <View style={styles.headerIdGroup}>
          <Text style={styles.boxId}>{box.id}</Text>
          {box.isPacked ? (
            <View style={styles.packedHeaderStamp}>
              <Text style={styles.packedHeaderStampText}>✓ PACKED</Text>
            </View>
          ) : null}
        </View>
        {box.isFragile ? (
          <View style={styles.fragileStamp}>
            <Text style={styles.fragileStampText}>FRAGILE</Text>
          </View>
        ) : (
          <View style={styles.standardStamp}>
            <Text style={styles.standardStampText}>STANDARD</Text>
          </View>
        )}
      </View>

      {/* Room Routing Strip */}
      <View style={styles.routingRow}>
        <View style={styles.roomBlock}>
          <Text style={styles.microLabel}>FROM ROOM</Text>
          <View style={styles.roomNameRow}>
            <View
              style={[styles.roomDot, { backgroundColor: originMeta.dot }]}
            />
            <Text style={styles.roomName} numberOfLines={1}>
              {originMeta.label}
            </Text>
          </View>
        </View>

        <Text style={styles.arrow}>→</Text>

        <View style={[styles.roomBlock, styles.destBlock]}>
          <Text style={styles.microLabel}>DESTINATION</Text>
          <View style={styles.roomNameRow}>
            <View
              style={[styles.roomDot, { backgroundColor: destMeta.dot }]}
            />
            <Text style={[styles.roomName, styles.destRoomName]} numberOfLines={1}>
              {destMeta.label}
            </Text>
          </View>
        </View>
      </View>

      {/* Contents */}
      <View style={styles.contentsSection}>
        <Text style={styles.microLabel}>
          CONTENTS ({box.contents.length})
        </Text>
        <View style={styles.contentsGrid}>
          {box.contents.map((item, idx) => (
            <View key={`${box.id}-item-${idx}`} style={styles.contentChip}>
              <Text style={styles.contentChipText}>{item}</Text>
            </View>
          ))}
        </View>

        {box.notes ? (
          <Text style={styles.notesText}>Note: {box.notes}</Text>
        ) : null}
      </View>

      {/* Footer Actions */}
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <TouchableOpacity
            style={styles.printButton}
            onPress={() => onPrintLabel?.(box)}
            activeOpacity={tokens.opacity.pressed}
            accessibilityRole="button"
            accessibilityLabel={`Preview printable label for ${box.id}`}
          >
            <Text style={styles.printButtonText}>Label</Text>
          </TouchableOpacity>

          {onTogglePacked ? (
            <TouchableOpacity
              style={[
                styles.packToggleButton,
                box.isPacked && styles.packToggleButtonActive,
              ]}
              onPress={() => onTogglePacked(box.id)}
              activeOpacity={tokens.opacity.pressed}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: Boolean(box.isPacked) }}
              accessibilityLabel={`Mark ${box.id} as ${
                box.isPacked ? 'unpacked' : 'packed'
              }`}
            >
              <Text
                style={[
                  styles.packToggleText,
                  box.isPacked && styles.packToggleTextActive,
                ]}
              >
                {box.isPacked ? '✓ Packed' : 'Mark packed'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.footerRight}>
          {onEdit ? (
            <TouchableOpacity
              style={styles.inlineActionButton}
              onPress={() => onEdit(box)}
              hitSlop={tokens.hitSlop.sm}
              activeOpacity={tokens.opacity.pressed}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${box.id}`}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          ) : null}

          {onDelete ? (
            <TouchableOpacity
              style={styles.inlineActionButton}
              onPress={() => onDelete(box)}
              hitSlop={tokens.hitSlop.sm}
              activeOpacity={tokens.opacity.pressed}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${box.id}`}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
  },
  cardFragile: {
    borderColor: colors.status.error.border,
  },

  // Header
  labelHeader: {
    ...components.rowBetween,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  headerDefault: {
    backgroundColor: colors.primary.main,
  },
  headerFragile: {
    backgroundColor: colors.status.error.main,
  },
  boxId: {
    ...typography.styles.h3,
    fontWeight: typography.weights.extrabold,
    color: colors.text.inverse,
    letterSpacing: 0.8,
  },
  headerIdGroup: {
    ...components.row,
    gap: spacing.sm,
  },
  packedHeaderStamp: {
    backgroundColor: colors.status.success.soft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },
  packedHeaderStampText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.extrabold,
    color: colors.status.success.text,
    letterSpacing: 0.6,
  },
  fragileStamp: {
    backgroundColor: colors.text.inverse,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.xs,
  },
  fragileStampText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.extrabold,
    color: colors.status.error.text,
    letterSpacing: 0.8,
  },
  standardStamp: {
    backgroundColor: colors.primary.light,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.xs,
  },
  standardStampText: {
    ...typography.styles.caption,
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.text.inverse,
    letterSpacing: 0.8,
  },

  // Routing
  routingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.canvas,
    borderBottomWidth: borderWidth.thin,
    borderBottomColor: colors.border.subtle,
    gap: spacing.sm,
  },
  roomBlock: {
    flex: 1,
    gap: 2,
  },
  destBlock: {
    alignItems: 'flex-end',
  },
  microLabel: {
    ...typography.styles.overline,
    fontSize: 10,
    letterSpacing: 0.8,
    color: colors.text.tertiary,
  },
  roomNameRow: {
    ...components.row,
    gap: spacing.xs + 2,
  },
  roomDot: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
  },
  roomName: {
    ...typography.styles.label,
    color: colors.text.secondary,
  },
  destRoomName: {
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
  },
  arrow: {
    fontSize: 16,
    fontWeight: typography.weights.bold,
    color: colors.text.tertiary,
  },

  // Contents
  contentsSection: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  contentsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  contentChip: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.background.subtle,
  },
  contentChipText: {
    ...typography.styles.caption,
    color: colors.text.primary,
    fontWeight: typography.weights.medium,
  },
  notesText: {
    ...typography.styles.caption,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },

  // Footer
  footer: {
    ...components.rowBetween,
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border.subtle,
    backgroundColor: colors.background.elevated,
  },
  footerLeft: {
    ...components.row,
    gap: spacing.sm,
  },
  footerRight: {
    ...components.row,
    gap: spacing.md,
  },
  printButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary.soft,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
  },
  printButtonText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.dark,
  },
  packToggleButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background.surface,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
  },
  packToggleButtonActive: {
    backgroundColor: colors.status.success.soft,
    borderColor: colors.status.success.main,
  },
  packToggleText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  packToggleTextActive: {
    color: colors.status.success.text,
  },
  inlineActionButton: {
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  editButtonText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.main,
  },
  deleteButtonText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.status.error.text,
  },
});
