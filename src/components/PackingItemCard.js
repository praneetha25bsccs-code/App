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
 * Reusable card for a single packing inventory item.
 * Displays item name, quantity, room label, box number, fragile badge,
 * and interactive packed status toggle.
 */
export default function PackingItemCard({
  item,
  onTogglePacked,
  onPress = null,
  onEdit = null,
  onDelete = null,
}) {
  const roomMeta =
    PACKING_ROOM_META[item.room] || PACKING_ROOM_META['living-room'];

  return (
    <TouchableOpacity
      style={[
        cardStyles.default,
        styles.card,
        item.isPacked && styles.cardPacked,
        item.isFragile && !item.isPacked && styles.cardFragile,
      ]}
      onPress={() => (onPress ? onPress(item) : onTogglePacked?.(item.id))}
      activeOpacity={tokens.opacity.pressed}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, quantity ${item.quantity}, ${roomMeta.label}, ${
        item.boxNumber ? `box ${item.boxNumber}` : 'no box assigned'
      }${item.isFragile ? ', fragile' : ''}, ${item.isPacked ? 'packed' : 'not packed'}`}
    >
      {/* Packed Checkbox */}
      <TouchableOpacity
        style={[
          styles.checkbox,
          item.isPacked && styles.checkboxPacked,
        ]}
        onPress={() => onTogglePacked?.(item.id)}
        hitSlop={tokens.hitSlop.md}
        activeOpacity={tokens.opacity.pressed}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.isPacked }}
        accessibilityLabel={`Mark ${item.name} as ${
          item.isPacked ? 'not packed' : 'packed'
        }`}
      >
        {item.isPacked ? <Text style={styles.checkmark}>✓</Text> : null}
      </TouchableOpacity>

      {/* Main Content */}
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text
            style={[
              styles.itemName,
              item.isPacked && styles.itemNamePacked,
            ]}
            numberOfLines={2}
          >
            {item.name}
          </Text>

          <View style={styles.quantityPill}>
            <Text style={styles.quantityText}>×{item.quantity}</Text>
          </View>
        </View>

        {/* Metadata Badges: Room, Box Number, Fragile, Packed Status */}
        <View style={styles.badgesRow}>
          {/* Room */}
          <View
            style={[
              styles.badge,
              { backgroundColor: roomMeta.bg },
            ]}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: roomMeta.dot },
              ]}
            />
            <Text style={[styles.badgeText, { color: roomMeta.text }]}>
              {roomMeta.label}
            </Text>
          </View>

          {/* Box Number */}
          <View style={styles.boxBadge}>
            <Text style={styles.boxBadgeText}>
              {item.boxNumber ? `Box ${item.boxNumber}` : 'No box'}
            </Text>
          </View>

          {/* Fragile Status */}
          {item.isFragile ? (
            <View style={styles.fragileBadge}>
              <View style={styles.fragileDot} />
              <Text style={styles.fragileText}>Fragile</Text>
            </View>
          ) : null}

          {/* Packed Status */}
          <View
            style={[
              styles.statusBadge,
              item.isPacked ? styles.packedBadge : styles.pendingBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.isPacked ? styles.packedText : styles.pendingText,
              ]}
            >
              {item.isPacked ? 'Packed' : 'To pack'}
            </Text>
          </View>
        </View>

        {/* Edit / Delete Actions */}
        {(onEdit || onDelete) ? (
          <View style={styles.actionsRow}>
            {onEdit ? (
              <TouchableOpacity
                onPress={() => onEdit(item)}
                hitSlop={tokens.hitSlop.sm}
                activeOpacity={tokens.opacity.pressed}
                accessibilityRole="button"
                accessibilityLabel={`Edit ${item.name}`}
              >
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
            ) : null}

            {onDelete ? (
              <TouchableOpacity
                onPress={() => onDelete(item)}
                hitSlop={tokens.hitSlop.sm}
                activeOpacity={tokens.opacity.pressed}
                accessibilityRole="button"
                accessibilityLabel={`Delete ${item.name}`}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.base,
  },
  cardPacked: {
    backgroundColor: colors.background.elevated,
    borderColor: colors.status.success.border,
    opacity: 0.92,
  },
  cardFragile: {
    borderColor: colors.status.error.border,
  },

  // Checkbox
  checkbox: {
    width: 24,
    height: 24,
    marginTop: 2,
    borderRadius: radius.xs,
    borderWidth: borderWidth.medium,
    borderColor: colors.border.strong,
    backgroundColor: colors.background.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxPacked: {
    borderColor: colors.status.success.main,
    backgroundColor: colors.status.success.main,
  },
  checkmark: {
    color: colors.text.inverse,
    fontSize: 14,
    fontWeight: typography.weights.bold,
    lineHeight: 16,
  },

  // Body
  content: {
    flex: 1,
    gap: spacing.sm,
  },
  titleRow: {
    ...components.rowBetween,
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  itemName: {
    ...typography.styles.title,
    color: colors.text.primary,
    flex: 1,
  },
  itemNamePacked: {
    color: colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  quantityPill: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radius.pill,
    backgroundColor: colors.background.subtle,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
  },
  quantityText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },

  // Badges
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  badge: {
    ...components.badge.base,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },
  badgeText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
  },
  boxBadge: {
    ...components.badge.base,
    backgroundColor: colors.background.canvas,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
  },
  boxBadgeText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  fragileBadge: {
    ...components.badge.base,
    backgroundColor: colors.categories.fragile.bg,
    borderWidth: borderWidth.thin,
    borderColor: colors.status.error.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
  },
  fragileDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.categories.fragile.dot,
  },
  fragileText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.categories.fragile.text,
  },
  statusBadge: {
    ...components.badge.base,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs + 1,
  },
  packedBadge: {
    backgroundColor: colors.status.success.soft,
  },
  pendingBadge: {
    backgroundColor: colors.secondary.soft,
  },
  statusText: {
    ...typography.styles.caption,
    fontSize: 11,
    fontWeight: typography.weights.semibold,
  },
  packedText: {
    color: colors.status.success.text,
  },
  pendingText: {
    color: colors.secondary.dark,
  },
  actionsRow: {
    ...components.row,
    justifyContent: 'flex-end',
    gap: spacing.base,
    paddingTop: spacing.xs,
    borderTopWidth: borderWidth.thin,
    borderTopColor: colors.border.subtle,
  },
  editText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary.main,
  },
  deleteText: {
    ...typography.styles.caption,
    fontWeight: typography.weights.semibold,
    color: colors.status.error.text,
  },
});
