const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_REGEX = /^[+]?[\d\s().-]+$/;

export const MIN_PASSWORD_LENGTH = 6;

export function validateName(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your full name.';
  }
  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters.';
  }
  return '';
}

export function validateEmail(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your email address.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validatePhone(value) {
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your phone number.';
  }
  if (!PHONE_CHARS_REGEX.test(trimmed)) {
    return 'Please enter a valid phone number.';
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    return 'Phone number should contain 7 to 15 digits.';
  }
  return '';
}

export function validatePassword(value) {
  if (!value) {
    return 'Please enter your password.';
  }
  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return '';
}

export function validateConfirmPassword(value, password) {
  if (!value) {
    return 'Please confirm your password.';
  }
  if (value !== password) {
    return 'Passwords do not match.';
  }
  return '';
}
