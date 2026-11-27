/**
 * Utility to extract normalized error messages from Axios error responses.
 * Handles 400, 401, 403, 404, 409, 422, 429, 500, and network error objects.
 */
export const getErrorMessage = (error, fallback = 'An unexpected error occurred. Please try again.') => {
  if (!error) return fallback;

  if (error.response?.data) {
    const data = error.response.data;

    // Direct message
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }

    // Validation errors object (e.g. Mongoose validation errors)
    if (data.errors) {
      if (typeof data.errors === 'object') {
        const messages = Object.values(data.errors).filter(Boolean);
        if (messages.length > 0) {
          return messages.join('. ');
        }
      }
      if (typeof data.errors === 'string') {
        return data.errors;
      }
    }

    // Direct string body
    if (typeof data === 'string' && data.trim()) {
      return data;
    }
  }

  // Network / Axios error messages
  if (error.message) {
    if (error.message === 'Network Error') {
      return 'Network error: Cannot reach the server. Please check your connection.';
    }
    return error.message;
  }

  return fallback;
};
