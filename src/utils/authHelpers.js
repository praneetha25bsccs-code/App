/**
 * Pure JavaScript helpers for MovingMate local authentication.
 *
 * NOTE: The hashing helper below is intended strictly for local,
 * offline demo persistence in AsyncStorage — replace with a real backend
 * auth service (using bcrypt/Argon2 + secure tokens) for production apps.
 */

export const STORAGE_KEYS = {
  USERS: '@movingmate/users',
  SESSION: '@movingmate/session',
};

export function normalizeEmail(email = '') {
  return String(email).trim().toLowerCase();
}

export function createAuthError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

/**
 * Strips sensitive fields before storing in session or React state.
 */
export function sanitizeUser(record) {
  if (!record) return null;
  const { id, name, email, phone, createdAt } = record;
  return {
    id,
    name,
    email,
    phone: phone || '',
    createdAt,
  };
}

/**
 * Generates a lightweight per-user salt string.
 */
export function generateSalt() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Lightweight deterministic salted hash (pure JS, zero native dependencies)
 * so raw passwords are not persisted directly in AsyncStorage.
 */
export function hashPassword(password, salt) {
  const input = `${salt}:${String(password)}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }

  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  const part1 = (h2 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h1 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}`;
}

export function verifyPassword(password, userRecord) {
  if (!userRecord?.passwordHash || !userRecord?.salt) {
    return false;
  }
  return hashPassword(password, userRecord.salt) === userRecord.passwordHash;
}

export async function readJson(storage, key, fallback) {
  try {
    const raw = await storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export async function writeJson(storage, key, value) {
  await storage.setItem(key, JSON.stringify(value));
}

export async function readUsers(storage) {
  const data = await readJson(storage, STORAGE_KEYS.USERS, []);
  return Array.isArray(data) ? data : [];
}

/**
 * Registers a new local account in the provided AsyncStorage-compatible store.
 */
export async function registerLocalUser(storage, { name, email, phone, password }) {
  const normalized = normalizeEmail(email);
  const trimmedName = String(name || '').trim();
  const trimmedPhone = String(phone || '').trim();

  if (!trimmedName || !normalized || !password) {
    throw createAuthError(
      'INVALID_INPUT',
      'Name, email, and password are required to create an account.'
    );
  }

  const users = await readUsers(storage);
  const duplicate = users.find((item) => normalizeEmail(item.email) === normalized);
  if (duplicate) {
    throw createAuthError(
      'EMAIL_EXISTS',
      'An account with this email address already exists. Please log in instead.'
    );
  }

  const salt = generateSalt();
  const record = {
    id: `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmedName,
    email: normalized,
    phone: trimmedPhone,
    salt,
    passwordHash: hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };

  const nextUsers = [...users, record];
  await writeJson(storage, STORAGE_KEYS.USERS, nextUsers);

  const safeUser = sanitizeUser(record);
  await writeJson(storage, STORAGE_KEYS.SESSION, {
    userId: safeUser.id,
    email: safeUser.email,
    loggedInAt: new Date().toISOString(),
  });

  return safeUser;
}

/**
 * Authenticates an existing local account and persists a session.
 */
export async function loginLocalUser(storage, { email, password }) {
  const normalized = normalizeEmail(email);

  if (!normalized || !password) {
    throw createAuthError(
      'INVALID_INPUT',
      'Please enter both your email address and password.'
    );
  }

  const users = await readUsers(storage);
  const found = users.find((item) => normalizeEmail(item.email) === normalized);
  if (!found) {
    throw createAuthError(
      'USER_NOT_FOUND',
      'No account was found with this email address. Please register first.'
    );
  }

  if (!verifyPassword(password, found)) {
    throw createAuthError(
      'INVALID_PASSWORD',
      'Incorrect password. Please double-check and try again.'
    );
  }

  const safeUser = sanitizeUser(found);
  await writeJson(storage, STORAGE_KEYS.SESSION, {
    userId: safeUser.id,
    email: safeUser.email,
    loggedInAt: new Date().toISOString(),
  });

  return safeUser;
}

/**
 * Restores a previously saved session if the referenced local account still exists.
 */
export async function restoreLocalSession(storage) {
  const session = await readJson(storage, STORAGE_KEYS.SESSION, null);
  if (!session?.userId) {
    return null;
  }

  const users = await readUsers(storage);
  const found = users.find((item) => item.id === session.userId);
  if (!found) {
    await storage.removeItem(STORAGE_KEYS.SESSION);
    return null;
  }

  return sanitizeUser(found);
}

/**
 * Clears the persisted local session.
 */
export async function clearLocalSession(storage) {
  await storage.removeItem(STORAGE_KEYS.SESSION);
}
