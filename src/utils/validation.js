const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_REGEX = /^[+]?[\d\s().-]+$/;
const HAS_LETTER_REGEX = /[A-Za-z]/;
const HAS_NUMBER_REGEX = /\d/;

export const MIN_PASSWORD_LENGTH = 6;
export const MAX_NAME_LENGTH = 80;
export const MAX_EMAIL_LENGTH = 254;
export const MIN_PHONE_DIGITS = 7;
export const MAX_PHONE_DIGITS = 15;

/**
 * Validates that a value is present (and non-whitespace for strings).
 */
export function validateRequired(value, fieldLabel = 'This field', options = {}) {
  const { trim = true } = options;
  if (value === null || value === undefined) {
    return `${fieldLabel} is required.`;
  }
  if (typeof value === 'string') {
    const normalized = trim ? value.trim() : value;
    if (normalized.length === 0) {
      return `${fieldLabel} is required.`;
    }
  }
  return '';
}

/**
 * Validates a person's full name.
 */
export function validateName(value, fieldLabel = 'Full name') {
  const requiredError = validateRequired(value, fieldLabel);
  if (requiredError) return requiredError;

  const trimmed = value.trim();
  if (trimmed.length < 2) {
    return `${fieldLabel} must be at least 2 characters.`;
  }
  if (trimmed.length > MAX_NAME_LENGTH) {
    return `${fieldLabel} must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }
  if (!HAS_LETTER_REGEX.test(trimmed)) {
    return `Please enter a valid ${fieldLabel.toLowerCase()}.`;
  }
  return '';
}

/**
 * Validates an email address format and length.
 */
export function validateEmail(value) {
  const requiredError = validateRequired(value, 'Email address');
  if (requiredError) return requiredError;

  const trimmed = value.trim();
  if (trimmed.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g. you@example.com).';
  }
  return '';
}

/**
 * Validates a phone number containing 7 to 15 digits.
 */
export function validatePhone(value, options = {}) {
  const { required = true } = options;
  const trimmed = typeof value === 'string' ? value.trim() : '';

  if (!trimmed) {
    return required ? 'Phone number is required.' : '';
  }
  if (!PHONE_CHARS_REGEX.test(trimmed)) {
    return 'Phone number may only contain digits, spaces, +, -, and parentheses.';
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < MIN_PHONE_DIGITS || digitsOnly.length > MAX_PHONE_DIGITS) {
    return `Phone number must contain between ${MIN_PHONE_DIGITS} and ${MAX_PHONE_DIGITS} digits.`;
  }
  return '';
}

/**
 * Validates a password.
 * Set `requireLetterAndNumber: true` on registration to enforce stronger passwords.
 */
export function validatePassword(value, options = {}) {
  const {
    minLength = MIN_PASSWORD_LENGTH,
    requireLetterAndNumber = false,
  } = options;

  const requiredError = validateRequired(value, 'Password', { trim: false });
  if (requiredError) return requiredError;

  if (value.length < minLength) {
    return `Password must be at least ${minLength} characters.`;
  }
  if (
    requireLetterAndNumber &&
    (!HAS_LETTER_REGEX.test(value) || !HAS_NUMBER_REGEX.test(value))
  ) {
    return 'Password must include at least one letter and one number.';
  }
  return '';
}

/**
 * Validates that password confirmation matches the original password.
 */
export function validateConfirmPassword(value, password) {
  const requiredError = validateRequired(value, 'Password confirmation', {
    trim: false,
  });
  if (requiredError) return requiredError;

  if (value !== password) {
    return 'Passwords do not match.';
  }
  return '';
}

/**
 * Checks whether an errors map contains any active error messages.
 */
export function hasValidationErrors(errors = {}) {
  return Object.values(errors).some((message) => Boolean(message));
}

/**
 * Runs a map of field validators against form values and returns structured results.
 */
export function validateForm(values, rules) {
  const errors = {};
  let firstErrorField = null;

  for (const field of Object.keys(rules)) {
    const validator = rules[field];
    const message = validator(values[field], values);
    errors[field] = message || '';
    if (message && !firstErrorField) {
      firstErrorField = field;
    }
  }

  return {
    isValid: !firstErrorField,
    errors,
    firstErrorField,
  };
}

/**
 * Validates the LoginScreen form values.
 */
export function validateLoginForm(values) {
  return validateForm(values, {
    email: (value) => validateEmail(value),
    password: (value) => validatePassword(value),
  });
}

/**
 * Validates the RegisterScreen form values.
 */
export function validateRegisterForm(values) {
  return validateForm(values, {
    name: (value) => validateName(value),
    email: (value) => validateEmail(value),
    phone: (value) => validatePhone(value),
    password: (value) =>
      validatePassword(value, { requireLetterAndNumber: true }),
    confirmPassword: (value, allValues) =>
      validateConfirmPassword(value, allValues.password),
  });
}

/**
 * Returns a simple visual strength rating for a password input.
 */
export function getPasswordStrength(value = '') {
  if (!value) {
    return { score: 0, label: '' };
  }
  let score = 0;
  if (value.length >= MIN_PASSWORD_LENGTH) score += 1;
  if (value.length >= 10) score += 1;
  if (HAS_LETTER_REGEX.test(value) && HAS_NUMBER_REGEX.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 1) return { score, label: 'Weak' };
  if (score === 2) return { score, label: 'Fair' };
  if (score === 3) return { score, label: 'Good' };
  return { score, label: 'Strong' };
}
