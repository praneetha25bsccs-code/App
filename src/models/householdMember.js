import { colors } from '../theme/theme.js';
import { clampPercentage } from '../utils/dashboardHelpers.js';

export const MEMBER_ROLES = {
  OWNER: 'owner',
  FAMILY: 'family',
  FRIEND: 'friend',
  MOVER: 'mover',
  OTHER: 'other',
};

export const VALID_MEMBER_ROLES = Object.values(MEMBER_ROLES);

export const MEMBER_ROLE_META = {
  [MEMBER_ROLES.OWNER]: {
    id: MEMBER_ROLES.OWNER,
    label: 'Organizer',
    bg: colors.primary.soft,
    text: colors.primary.dark,
    dot: colors.primary.main,
  },
  [MEMBER_ROLES.FAMILY]: {
    id: MEMBER_ROLES.FAMILY,
    label: 'Family',
    bg: colors.secondary.soft,
    text: colors.secondary.dark,
    dot: colors.secondary.main,
  },
  [MEMBER_ROLES.FRIEND]: {
    id: MEMBER_ROLES.FRIEND,
    label: 'Friend / Helper',
    bg: colors.accent.slateSoft,
    text: colors.status.info.text,
    dot: colors.accent.slate,
  },
  [MEMBER_ROLES.MOVER]: {
    id: MEMBER_ROLES.MOVER,
    label: 'Moving Crew',
    bg: colors.accent.honeySoft,
    text: colors.status.warning.text,
    dot: colors.accent.honey,
  },
  [MEMBER_ROLES.OTHER]: {
    id: MEMBER_ROLES.OTHER,
    label: 'Other',
    bg: colors.background.subtle,
    text: colors.text.secondary,
    dot: colors.text.tertiary,
  },
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+]?[\d\s().-]{7,24}$/;

let memberIdCounter = 0;

export function generateMemberId(prefix = 'mem') {
  memberIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${memberIdCounter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Returns 1–2 uppercase initials for a household member avatar.
 */
export function getMemberInitials(name = '') {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

/**
 * Validates household member / helper input fields.
 */
export function validateHouseholdMemberInput(input = {}) {
  const errors = {};
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const role = input.role ?? MEMBER_ROLES.FAMILY;

  if (!name) {
    errors.name = 'Member name is required.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!email && !phone) {
    errors.contact = 'Add at least a phone number or email address.';
  }

  if (email && !EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (phone && !PHONE_REGEX.test(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!VALID_MEMBER_ROLES.includes(role)) {
    errors.role = 'Please choose a valid role.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a normalized HouseholdMember record.
 */
export function createHouseholdMember(input = {}) {
  const validation = validateHouseholdMemberInput(input);
  if (!validation.isValid) {
    const error = new Error(Object.values(validation.errors)[0]);
    error.code = 'INVALID_MEMBER';
    error.errors = validation.errors;
    throw error;
  }

  const nowISO = new Date().toISOString();
  return {
    id:
      typeof input.id === 'string' && input.id.trim()
        ? input.id.trim()
        : generateMemberId(),
    name: input.name.trim(),
    role: input.role ?? MEMBER_ROLES.FAMILY,
    phone: typeof input.phone === 'string' ? input.phone.trim() : '',
    email:
      typeof input.email === 'string' ? input.email.trim().toLowerCase() : '',
    notes: typeof input.notes === 'string' ? input.notes.trim() : '',
    createdAt: input.createdAt || nowISO,
    updatedAt: input.updatedAt || nowISO,
  };
}

/**
 * Updates a HouseholdMember immutably while preserving id & createdAt.
 */
export function updateHouseholdMember(member, updates = {}) {
  return createHouseholdMember({
    ...member,
    ...updates,
    id: member.id,
    createdAt: member.createdAt,
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Runtime schema guard for HouseholdMember objects.
 */
export function isValidHouseholdMember(member) {
  if (!member || typeof member !== 'object') return false;
  if (typeof member.id !== 'string' || !member.id.trim()) return false;
  if (typeof member.name !== 'string' || !member.name.trim()) return false;
  if (!VALID_MEMBER_ROLES.includes(member.role)) return false;
  return true;
}

/**
 * Matches tasks assigned to a specific household member by ID or display name.
 */
export function getMemberAssignedTasks(member, tasks = []) {
  if (!member) return [];
  const memberNameLower = member.name.trim().toLowerCase();
  const firstNameLower = memberNameLower.split(/\s+/)[0];

  return tasks.filter((task) => {
    if (task.assignedMemberId && task.assignedMemberId === member.id) {
      return true;
    }
    if (typeof task.assignedTo === 'string' && task.assignedTo.trim()) {
      const target = task.assignedTo.trim().toLowerCase();
      return target === memberNameLower || target === firstNameLower;
    }
    return false;
  });
}

/**
 * Computes assigned task progress & responsibility status for a member.
 */
export function getMemberResponsibilities(member, tasks = []) {
  const assignedTasks = getMemberAssignedTasks(member, tasks);
  const total = assignedTasks.length;
  const completed = assignedTasks.filter((t) => Boolean(t.isCompleted)).length;
  const pending = total - completed;
  const percentage = total > 0 ? clampPercentage((completed / total) * 100) : 0;

  return {
    assignedTasks,
    total,
    completed,
    pending,
    percentage,
  };
}

/**
 * Computes aggregate household sharing stats across members and tasks.
 */
export function getHouseholdSharingSummary(members = [], tasks = []) {
  const assignedIds = new Set();
  for (const member of members) {
    for (const task of getMemberAssignedTasks(member, tasks)) {
      assignedIds.add(task.id);
    }
  }

  const assignedCount = assignedIds.size;
  const completedAssignedCount = tasks.filter(
    (t) => assignedIds.has(t.id) && t.isCompleted
  ).length;
  const unassignedCount = tasks.length - assignedCount;

  return {
    memberCount: members.length,
    totalTasks: tasks.length,
    assignedCount,
    completedAssignedCount,
    unassignedCount,
    percentage:
      assignedCount > 0
        ? clampPercentage((completedAssignedCount / assignedCount) * 100)
        : 0,
  };
}

/**
 * Formats a clean plain-text responsibility list for sharing with a helper.
 */
export function formatMemberShareText(member, tasks = []) {
  const { assignedTasks, completed, total } = getMemberResponsibilities(
    member,
    tasks
  );
  const roleLabel = MEMBER_ROLE_META[member.role]?.label || 'Helper';

  const lines = [
    `MovingMate — Tasks for ${member.name} (${roleLabel})`,
    `Progress: ${completed}/${total} completed`,
    '----------------------------------',
  ];

  if (assignedTasks.length === 0) {
    lines.push('No tasks assigned yet.');
  } else {
    for (const task of assignedTasks) {
      const status = task.isCompleted ? '[✓]' : '[ ]';
      const due = task.dueDate ? ` (Due ${task.dueDate})` : '';
      lines.push(`${status} ${task.title}${due}`);
    }
  }

  return lines.join('\n');
}

/**
 * Starter household members and helpers.
 */
export const SAMPLE_HOUSEHOLD_MEMBERS = [
  {
    id: 'mem-alex',
    name: 'Alex Morgan',
    role: MEMBER_ROLES.OWNER,
    phone: '+1 (555) 201-4410',
    email: 'alex@movingmate.app',
    notes: 'Primary move coordinator and key holder.',
  },
  {
    id: 'mem-jordan',
    name: 'Jordan Lee',
    role: MEMBER_ROLES.FAMILY,
    phone: '+1 (555) 318-8821',
    email: 'jordan.lee@example.com',
    notes: 'Handles kitchen packing, utilities & new home arrival.',
  },
  {
    id: 'mem-sam',
    name: 'Sam Patel',
    role: MEMBER_ROLES.FRIEND,
    phone: '+1 (555) 742-1904',
    email: 'sam.patel@example.com',
    notes: 'Helping with transport, cleaning & final walkthrough.',
  },
  {
    id: 'mem-crew',
    name: 'CityMove Crew',
    role: MEMBER_ROLES.MOVER,
    phone: '+1 (800) 555-0199',
    email: 'dispatch@citymove.example',
    notes: 'Loading truck arrival window: 8:00 AM – 8:30 AM.',
  },
].map((seed) => createHouseholdMember(seed));
