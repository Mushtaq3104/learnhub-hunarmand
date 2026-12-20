// turns any Axios error into a message a normal person can understand
export const getErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.request && !err?.response) {
    return 'Cannot reach the server. Check your internet connection and try again.';
  }
  return fallback;
};
