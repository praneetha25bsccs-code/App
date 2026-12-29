import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AppButton } from '../components';
import { useAuth } from '../context/AuthContext';
import {
  cardStyles,
  colors,
  components,
  layout,
  radius,
  spacing,
  typography,
} from '../theme/theme';

const OVERVIEW_CARDS = [
  {
    key: 'rooms',
    label: 'Rooms planned',
    value: '0',
    caption: 'Add rooms to start packing',
    tone: colors.primary.soft,
    accent: colors.primary.main,
  },
  {
    key: 'boxes',
    label: 'Boxes labeled',
    value: '0',
    caption: 'Track fragile & priority items',
    tone: colors.secondary.soft,
    accent: colors.secondary.main,
  },
  {
    key: 'tasks',
    label: 'Tasks complete',
    value: '0%',
    caption: 'Checklist ready to set up',
    tone: colors.accent.slateSoft,
    accent: colors.accent.slate,
  },
];

/**
 * HomeScreen
 *
 * Initial authenticated landing screen inside AppStack. Displays a calm
 * move-readiness overview and a Log Out button to verify AuthStack switching.
 */
export default function HomeScreen() {
  const { user, signOut } = useAuth();

  return (
    <SafeAreaView style={components.screen}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background.canvas}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.overline}>DASHBOARD</Text>
          <Text style={styles.greeting}>
            Welcome, {user?.name || 'Mover'}
          </Text>
          <Text style={styles.subtitle}>
            {user?.email || 'Your calm relocation workspace is ready.'}
          </Text>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroOverline}>MOVINGMATE WORKSPACE</Text>
          <Text style={styles.heroTitle}>You are signed in</Text>
          <Text style={styles.heroBody}>
            Your authenticated AppStack is active. Upcoming screens for rooms,
            checklists, boxes, and move scheduling will plug in right here.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Move overview</Text>
          <View style={styles.statsGrid}>
            {OVERVIEW_CARDS.map((item) => (
              <View key={item.key} style={styles.statCard}>
                <View style={[styles.statDot, { backgroundColor: item.accent }]} />
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statLabel}>{item.label}</Text>
                <Text style={styles.statCaption}>{item.caption}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.actionsSection}>
          <AppButton
            title="Log Out"
            variant="outline"
            onPress={signOut}
            accessibilityLabel="Log out and return to welcome screen"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
    maxWidth: layout.maxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: spacing.xs,
  },
  overline: {
    ...typography.styles.overline,
    color: colors.secondary.dark,
  },
  greeting: {
    ...typography.styles.h1,
  },
  subtitle: {
    ...typography.styles.body,
    color: colors.text.secondary,
  },
  heroCard: {
    ...cardStyles.hero,
    gap: spacing.sm,
  },
  heroOverline: {
    ...typography.styles.overline,
    color: colors.primary.soft,
  },
  heroTitle: {
    ...typography.styles.h2,
    color: colors.primary.contrast,
  },
  heroBody: {
    ...typography.styles.body,
    color: colors.primary.soft,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.styles.h3,
  },
  statsGrid: {
    gap: spacing.md,
  },
  statCard: {
    ...cardStyles.default,
    gap: spacing.xs,
  },
  statDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    marginBottom: spacing.xxs,
  },
  statValue: {
    ...typography.styles.stat,
  },
  statLabel: {
    ...typography.styles.title,
  },
  statCaption: {
    ...typography.styles.bodySmall,
  },
  actionsSection: {
    marginTop: 'auto',
    paddingTop: spacing.base,
  },
});
