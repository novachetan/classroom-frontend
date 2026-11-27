import api from './api';

/**
 * Create an assignment for a course with optional file attachment.
 * POST /api/assignments/course/:courseId/assignment
 * @param {string} courseId
 * @param {FormData | object} data
 */
export const createAssignment = async (courseId, data) => {
  const isFormData = typeof FormData !== 'undefined' && data instanceof FormData;
  const config = isFormData
    ? {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    : {};
  const response = await api.post(
    `/assignments/course/${courseId}/assignment`,
    data,
    config
  );
  return response.data;
};

/**
 * Retrieve all assignments belonging to a course.
 * GET /api/assignments/course/:courseId
 * @param {string} courseId
 */
export const getCourseAssignments = async (courseId) => {
  const response = await api.get(`/assignments/course/${courseId}`);
  return response.data;
};

// Backwards compatibility alias
export const getAssignments = getCourseAssignments;

/**
 * Retrieve the details of one assignment.
 * GET /api/assignments/course/:courseId/assignment/:assignmentId
 * @param {string} courseId
 * @param {string} assignmentId
 */
export const getAssignmentById = async (courseId, assignmentId) => {
  const response = await api.get(
    `/assignments/course/${courseId}/assignment/${assignmentId}`
  );
  return response.data;
};

/**
 * Update an existing assignment.
 * PATCH /api/assignments/course/:courseId/assignment/:assignmentId
 * @param {string} courseId
 * @param {string} assignmentId
 * @param {{ title?: string, instructions?: string, dueDate?: string | null, totalMarks?: number }} data
 */
export const updateAssignment = async (courseId, assignmentId, data) => {
  const response = await api.patch(
    `/assignments/course/${courseId}/assignment/${assignmentId}`,
    data
  );
  return response.data;
};

/**
 * Delete an assignment.
 * DELETE /api/assignments/course/:courseId/assignment/:assignmentId
 * @param {string} courseId
 * @param {string} assignmentId
 */
export const deleteAssignment = async (courseId, assignmentId) => {
  const response = await api.delete(
    `/assignments/course/${courseId}/assignment/${assignmentId}`
  );
  return response.data;
};
