import api from './api';

let coursesPromise = null;
let enrollmentsMap = new Map();

export const clearCourseCache = () => {
  coursesPromise = null;
  enrollmentsMap.clear();
};

export const getCourses = async (forceRefresh = false) => {
  if (forceRefresh) {
    coursesPromise = null;
  }
  if (!coursesPromise) {
    coursesPromise = api
      .get('/courses')
      .then((response) => response.data)
      .finally(() => {
        setTimeout(() => {
          coursesPromise = null;
        }, 250);
      });
  }
  return coursesPromise;
};

export const getCourseById = async (courseId) => {
  const response = await api.get(`/courses/${courseId}`);
  return response.data;
};

export const createCourse = async (courseData) => {
  clearCourseCache();
  const response = await api.post('/courses', courseData);
  return response.data;
};

export const updateCourse = async (courseId, courseData) => {
  clearCourseCache();
  const response = await api.patch(`/courses/${courseId}`, courseData);
  return response.data;
};

export const deleteCourse = async (courseId) => {
  clearCourseCache();
  const response = await api.delete(`/courses/${courseId}`);
  return response.data;
};

export const joinCourse = async (code) => {
  clearCourseCache();
  const response = await api.post('/enrollments/join', { code });
  return response.data;
};

export const getMyEnrollments = async (userId, forceRefresh = false) => {
  if (!userId) return null;

  if (forceRefresh) {
    enrollmentsMap.delete(userId);
  }

  if (!enrollmentsMap.has(userId)) {
    const promise = api
      .get('/enrollments/my')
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
  
export const addCoTeacher = async (courseId, email) => {
  const response = await api.post(`/courses/${courseId}/teachers`, { email });
  return response.data;
};

export const getCourseTeacherInvitations = async (courseId) => {
  const response = await api.get(`/courses/${courseId}/teachers/invitations`);
  return response.data;
};

export const cancelTeacherInvitation = async (courseId, invitationId) => {
  const response = await api.delete(
    `/courses/${courseId}/teachers/invitations/${invitationId}`
  );
  return response.data;
};

export const getMyTeacherInvitations = async () => {
  const response = await api.get('/enrollments/teacher-invitations');
  return response.data;
};

export const respondToTeacherInvitation = async (invitationId, status) => {
  clearCourseCache();
  const response = await api.patch(
    `/enrollments/teacher-invitations/${invitationId}`,
    { status }
  );
  return response.data;
};

export const removeCoTeacher = async (courseId, teacherId) => {
  const response = await api.delete(`/courses/${courseId}/teachers/${teacherId}`);
  return response.data;
};
