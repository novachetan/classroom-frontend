import api from './api';

let enrollmentsMap = new Map();

/**
 * Fetch pending enrollment requests for a course (Owner only).
 * GET /api/enrollments/:courseId/requests
 * @param {string} courseId
 */
export const getEnrollmentRequests = async (courseId) => {
  const response = await api.get(`/enrollments/${courseId}/requests`);
  return response.data;
};

/**
 * Approve or reject a student enrollment request (Owner only).
 * PATCH /api/enrollments/:courseId/requests/:enrollmentId
 * @param {string} courseId
 * @param {string} enrollmentId
 * @param {'approved' | 'rejected'} status
 */
export const manageEnrollmentRequest = async (courseId, enrollmentId, status) => {
  enrollmentsMap.clear();
  const response = await api.patch(
    `/enrollments/${courseId}/requests/${enrollmentId}`,
    { status }
  );
  return response.data;
};

/**
 * Request to join a course using a code.
 * POST /api/enrollments/join
 * @param {string} code
 */
export const joinCourse = async (code) => {
  enrollmentsMap.clear();
  const response = await api.post('/enrollments/join', { code });
  return response.data;
};

/**
 * Fetch the current user's enrollments.
 * GET /api/enrollments/my?userId=...
 * @param {string} userId
 * @param {boolean} forceRefresh
 */
export const getMyEnrollments = async (userId, forceRefresh = false) => {
  if (!userId) return null;
  if (forceRefresh) {
    enrollmentsMap.delete(userId);
  }
  if (!enrollmentsMap.has(userId)) {
    const promise = api
      .get(`/enrollments/my?userId=${userId}`)
      .then((response) => response.data)
      .finally(() => {
        setTimeout(() => {
          enrollmentsMap.delete(userId);
        }, 250);
      });
    enrollmentsMap.set(userId, promise);
  }
  return enrollmentsMap.get(userId);
};
