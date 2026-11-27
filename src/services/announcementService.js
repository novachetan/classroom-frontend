import api from './api';

/**
 * Retrieve all announcements for a classroom.
 * GET /api/announcements/course/:courseId
 */
export const getAnnouncements = async (courseId) => {
  const response = await api.get(`/announcements/course/${courseId}`);
  return response.data;
};

/**
 * Create a classroom announcement.
 * POST /api/announcements/course/:courseId
 * @param {string} courseId
 * @param {string} content
 */
export const createAnnouncement = async (courseId, content) => {
  const response = await api.post(`/announcements/course/${courseId}`, {
    content,
  });
  return response.data;
};
