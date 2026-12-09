// Pure validation helpers. Each returns an errors object: { fieldName: 'message' }.
// Empty object = valid. Pure functions are easy to reuse later inside a thunk or saga.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const required = (value) => String(value ?? '').trim() !== '';

export function validateSignIn({ username, password }) {
  const errors = {};
  if (!required(username)) errors.username = 'Username is required';
  if (!required(password)) errors.password = 'Password is required';
  return errors;
}

export function validateSignUp({ firstName, lastName, email, username, password, confirmPassword, acceptTerms }) {
  const errors = {};
  if (!required(firstName)) errors.firstName = 'First name is required';
  if (!required(lastName)) errors.lastName = 'Last name is required';
  if (!required(email)) errors.email = 'Email is required';
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email';
  if (!required(username)) errors.username = 'Username is required';
  else if (username.trim().length < 3) errors.username = 'At least 3 characters';
  if (!required(password)) errors.password = 'Password is required';
  else if (password.length < 6) errors.password = 'At least 6 characters';
  if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match';
  if (!acceptTerms) errors.acceptTerms = 'Please accept the terms';
  return errors;
}

export function validateShipping({ fullName, email, phone, address, city, postalCode }) {
  const errors = {};
  if (!required(fullName)) errors.fullName = 'Full name is required';
  if (!required(email)) errors.email = 'Email is required';
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email';
  if (!required(phone)) errors.phone = 'Phone is required';
  else if (!/^[+\d][\d\s-]{6,}$/.test(phone)) errors.phone = 'Enter a valid phone number';
  if (!required(address)) errors.address = 'Address is required';
  if (!required(city)) errors.city = 'City is required';
  if (!required(postalCode)) errors.postalCode = 'Postal code is required';
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
