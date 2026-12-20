const EMAIL_RE = /^\S+@\S+\.\S+$/;

// turns anything into a trimmed string ('' if it isn't a string).
// This also blocks NoSQL-injection payloads like { "$gt": "" } sent as an email.
const str = (value) => (typeof value === 'string' ? value.trim() : '');

// returns an error message, or null if the password is OK
const passwordProblem = (password) => {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must contain at least one letter and one number';
  }
  return null;
};

module.exports = { EMAIL_RE, str, passwordProblem };
