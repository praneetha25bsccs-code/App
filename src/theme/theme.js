/**
 * MovingMate Design System & Theme Tokens
 *
 * A modern, calming home-relocation palette built around serene sage-teal,
 * warm linen neutrals, and grounded terracotta accents. Zero external
 * dependencies so tokens work seamlessly in React Native, Expo, and web.
 */

export const colors = {
  // Brand Palette
  primary: {
    main: '#2F6F6D',      // Calming deep sage-teal (trust, clarity, fresh start)
    dark: '#225250',      // Pressed / active primary state
    light: '#4E8E8B',     // Lighter interactive tint
    soft: '#E6F0EF',      // Subtle sage surface tint
    muted: '#B5CECC',     // Muted border / track / disabled accent
    contrast: '#FFFFFF',  // Text/icon color on primary surfaces
  },

  secondary: {
    main: '#C97A57',      // Warm terracotta (home warmth, moving boxes, CTAs)
    dark: '#A85F40',      // Pressed / active secondary state
    light: '#DC9A7C',     // Lighter warm accent
    soft: '#F8ECE6',      // Soft clay tint background
    muted: '#E6C6B8',     // Soft terracotta border
    contrast: '#FFFFFF',  // Text/icon color on secondary surfaces
  },

  accent: {
    honey: '#D99B52',     // Optimistic warm amber (tips, moving-day highlights)
    honeySoft: '#FBF2E6',
    slate: '#5A7D9A',     // Calm logistics blue (routes, schedules, transit)
    slateSoft: '#EBF1F6',
    sage: '#6B9080',      // Soft botanical green (completed tasks, new home)
    sageSoft: '#ECF3F0',
  },

  // Warm Neutral Surfaces & Text
  background: {
    canvas: '#F7F5F2',    // Warm linen app background
    surface: '#FFFFFF',   // Primary card & sheet background
    elevated: '#FFFDFB',  // Slightly warmer elevated surface
    subtle: '#EFEBE5',    // Sand-tinted secondary containers / inputs
    muted: '#E6E1D9',     // Disabled / inactive surfaces
    inverse: '#22282B',   // Dark banner / toast surface
  },

  text: {
    primary: '#22282B',   // Deep charcoal-slate for high readability
    secondary: '#5E686D', // Calm stone grey for supporting copy
    tertiary: '#889296',  // Captions, timestamps, placeholders
    disabled: '#B4BCBF',  // Disabled labels
    inverse: '#FFFFFF',   // Text on dark or primary surfaces
    link: '#2F6F6D',      // Interactive inline links
  },

  border: {
    subtle: '#ECE8E1',    // Hairline dividers
    default: '#E0DAD1',   // Standard card & input borders
    strong: '#C9C1B6',    // Focused / emphasized neutral borders
    focus: '#2F6F6D',     // Active input / selection border
  },

  // Semantic Status Tokens
  status: {
    success: {
      main: '#3D8B6E',
      soft: '#E8F4EE',
      border: '#B9DEC9',
      text: '#26614B',
    },
    warning: {
      main: '#C98A2E',
      soft: '#FCF3E4',
      border: '#EBD1A7',
      text: '#875914',
    },
    error: {
      main: '#C4574F',
      soft: '#FAECEB',
      border: '#E7BDB9',
      text: '#8E3731',
    },
    info: {
      main: '#4A7C9B',
      soft: '#EBF2F7',
      border: '#BDD3E2',
      text: '#315770',
    },
  },

  // Relocation Category / Room Label Tokens
  categories: {
    livingRoom: { bg: '#E6F0EF', text: '#225250', dot: '#2F6F6D' },
    kitchen:    { bg: '#F8ECE6', text: '#8C4E33', dot: '#C97A57' },
    bedroom:    { bg: '#ECEEF5', text: '#3F4C70', dot: '#6172A0' },
    bathroom:   { bg: '#EBF2F7', text: '#315770', dot: '#4A7C9B' },
    office:     { bg: '#F0EFEA', text: '#4E4A3E', dot: '#7B7462' },
    fragile:    { bg: '#FAECEB', text: '#8E3731', dot: '#C4574F' },
    documents:  { bg: '#FCF3E4', text: '#875914', dot: '#C98A2E' },
    storage:    { bg: '#EFEBE5', text: '#575047', dot: '#8B8175' },
  },

  // Transparency & Overlays
  overlay: {
    backdrop: 'rgba(34, 40, 43, 0.45)',
    backdropLight: 'rgba(34, 40, 43, 0.18)',
    pressPrimary: 'rgba(47, 111, 109, 0.08)',
    pressNeutral: 'rgba(34, 40, 43, 0.05)',
    glass: 'rgba(255, 255, 255, 0.88)',
  },
};

export const typography = {
  // Default system font family; swap values once custom fonts (e.g. Inter / Plus Jakarta Sans) are loaded
  fonts: {
    regular: undefined,
    medium: undefined,
    semibold: undefined,
    bold: undefined,
  },

  sizes: {
    xxs: 10,
    xs: 12,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    display: 36,
  },

  weights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },

  lineHeights: {
    tight: 1.2,
    snug: 1.32,
    normal: 1.48,
    relaxed: 1.62,
  },

  letterSpacing: {
    tight: -0.5,
    snug: -0.2,
    normal: 0,
    wide: 0.4,
    wider: 0.9,
  },

  // Pre-composed Text Styles
  styles: {
    display: {
      fontSize: 36,
      fontWeight: '700',
      lineHeight: 43,
      letterSpacing: -0.6,
      color: colors.text.primary,
    },
    h1: {
      fontSize: 28,
      fontWeight: '700',
      lineHeight: 35,
      letterSpacing: -0.4,
      color: colors.text.primary,
    },
    h2: {
      fontSize: 22,
      fontWeight: '700',
      lineHeight: 29,
      letterSpacing: -0.2,
      color: colors.text.primary,
    },
    h3: {
      fontSize: 18,
      fontWeight: '600',
      lineHeight: 25,
      letterSpacing: -0.1,
      color: colors.text.primary,
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
      color: colors.text.primary,
    },
    subtitle: {
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 22,
      color: colors.text.secondary,
    },
    body: {
      fontSize: 15,
      fontWeight: '400',
      lineHeight: 22,
      color: colors.text.primary,
    },
    bodyMedium: {
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 22,
      color: colors.text.primary,
    },
    bodySmall: {
      fontSize: 13,
      fontWeight: '400',
      lineHeight: 19,
      color: colors.text.secondary,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400',
      lineHeight: 16,
      color: colors.text.tertiary,
    },
    label: {
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
      letterSpacing: 0.1,
      color: colors.text.primary,
    },
    overline: {
      fontSize: 11,
      fontWeight: '600',
      lineHeight: 14,
      letterSpacing: 0.9,
      textTransform: 'uppercase',
      color: colors.text.tertiary,
    },
    button: {
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
      letterSpacing: 0.2,
    },
    buttonSmall: {
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
      letterSpacing: 0.2,
    },
    stat: {
      fontSize: 26,
      fontWeight: '700',
      lineHeight: 32,
      letterSpacing: -0.3,
      color: colors.text.primary,
    },
  },
};

// 4px Base Spacing Scale
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
};

export const layout = {
  screenPaddingHorizontal: spacing.base,
  screenPaddingTop: spacing.base,
  screenPaddingBottom: spacing.xxl,
  sectionGap: spacing.xl,
  cardGap: spacing.md,
  itemGap: spacing.sm,
  headerHeight: 56,
  tabBarHeight: 64,
  minTouchTarget: 44,
  maxContentWidth: 720,
};

export const radius = {
  none: 0,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
  full: 9999,
};

export const borderWidth = {
  none: 0,
  hairline: 0.5,
  thin: 1,
  medium: 1.5,
  thick: 2,
};

// Cross-platform soft shadows (iOS shadow* props + Android elevation)
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: {
    shadowColor: '#22282B',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  sm: {
    shadowColor: '#22282B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: '#22282B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#22282B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.11,
    shadowRadius: 20,
    elevation: 7,
  },
  floating: {
    shadowColor: '#225250',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
};

// Reusable Card Style Presets
export const cardStyles = {
  default: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    ...shadows.sm,
  },
  elevated: {
    backgroundColor: colors.background.elevated,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    ...shadows.md,
  },
  flat: {
    backgroundColor: colors.background.subtle,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: borderWidth.none,
    ...shadows.none,
  },
  outlined: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.default,
    ...shadows.none,
  },
  primary: {
    backgroundColor: colors.primary.soft,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: borderWidth.thin,
    borderColor: colors.primary.muted,
    ...shadows.none,
  },
  warm: {
    backgroundColor: colors.secondary.soft,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: borderWidth.thin,
    borderColor: colors.secondary.muted,
    ...shadows.none,
  },
  hero: {
    backgroundColor: colors.primary.main,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: borderWidth.none,
    ...shadows.floating,
  },
  compact: {
    backgroundColor: colors.background.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border.subtle,
    ...shadows.xs,
  },
  selected: {
    backgroundColor: colors.primary.soft,
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: borderWidth.medium,
    borderColor: colors.primary.main,
    ...shadows.xs,
  },
};

// General Reusable Design Tokens
export const tokens = {
  opacity: {
    disabled: 0.45,
    muted: 0.65,
    pressed: 0.85,
    solid: 1,
  },

  iconSizes: {
    xs: 14,
    sm: 18,
    md: 22,
    lg: 26,
    xl: 32,
    hero: 44,
  },

  avatarSizes: {
    sm: 32,
    md: 40,
    lg: 52,
    xl: 72,
  },

  zIndex: {
    base: 0,
    card: 1,
    sticky: 10,
    header: 20,
    overlay: 30,
    modal: 40,
    toast: 50,
  },

  animation: {
    fast: 150,
    normal: 250,
    slow: 400,
    spring: {
      damping: 18,
      stiffness: 180,
      mass: 0.8,
    },
  },

  hitSlop: {
    sm: { top: 8, bottom: 8, left: 8, right: 8 },
    md: { top: 12, bottom: 12, left: 12, right: 12 },
  },
};

// Reusable Component Style Primitives
export const components = {
  screen: {
    flex: 1,
    backgroundColor: colors.background.canvas,
  },

  screenContent: {
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: layout.screenPaddingTop,
    paddingBottom: layout.screenPaddingBottom,
  },

  button: {
    base: {
      minHeight: 48,
      borderRadius: radius.md,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: spacing.sm,
    },
    primary: {
      backgroundColor: colors.primary.main,
      ...shadows.xs,
    },
    secondary: {
      backgroundColor: colors.secondary.main,
      ...shadows.xs,
    },
    soft: {
      backgroundColor: colors.primary.soft,
    },
    outline: {
      backgroundColor: 'transparent',
      borderWidth: borderWidth.medium,
      borderColor: colors.primary.main,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    small: {
      minHeight: 36,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.sm,
    },
  },

  input: {
    container: {
      backgroundColor: colors.background.surface,
      borderRadius: radius.md,
      borderWidth: borderWidth.thin,
      borderColor: colors.border.default,
      paddingHorizontal: spacing.base,
      minHeight: 48,
      justifyContent: 'center',
    },
    focused: {
      borderColor: colors.border.focus,
      borderWidth: borderWidth.medium,
    },
    error: {
      borderColor: colors.status.error.main,
      borderWidth: borderWidth.medium,
    },
    text: {
      fontSize: typography.sizes.md,
      color: colors.text.primary,
    },
    placeholderColor: colors.text.tertiary,
  },

  chip: {
    base: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs + 2,
      borderRadius: radius.pill,
      borderWidth: borderWidth.thin,
      borderColor: colors.border.default,
      backgroundColor: colors.background.surface,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    active: {
      backgroundColor: colors.primary.soft,
      borderColor: colors.primary.main,
    },
  },

  badge: {
    base: {
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xxs + 1,
      borderRadius: radius.pill,
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
  },

  iconContainer: {
    sm: {
      width: 32,
      height: 32,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary.soft,
    },
    md: {
      width: 42,
      height: 42,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary.soft,
    },
    lg: {
      width: 52,
      height: 52,
      borderRadius: radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary.soft,
    },
  },

  progressBar: {
    track: {
      height: 8,
      borderRadius: radius.pill,
      backgroundColor: colors.background.muted,
      overflow: 'hidden',
    },
    fill: {
      height: '100%',
      borderRadius: radius.pill,
      backgroundColor: colors.primary.main,
    },
  },

  divider: {
    height: borderWidth.thin,
    backgroundColor: colors.border.subtle,
    width: '100%',
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
};

export const theme = {
  name: 'MovingMate',
  colors,
  typography,
  spacing,
  layout,
  radius,
  borderWidth,
  shadows,
  cardStyles,
  tokens,
  components,
};

export default theme;
