import { useState, useEffect } from 'react';
import { updateCourse } from '../services/courseService';
import { getErrorMessage } from '../utils/errorUtils';

function EditCourseModal({ isOpen, onClose, course, onUpdated }) {
  const [formData, setFormData] = useState({
    name: '',
    section: '',
    subject: '',
    room: '',
    description: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (course) {
      setFormData({
        name: course.name || '',
        section: course.section || '',
        subject: course.subject || '',
        room: course.room || '',
        description: course.description || '',
      });
    }
    setError('');
  }, [course, isOpen]);

  if (!isOpen || !course) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError('Course name is required');
      return;
    }

    if (formData.name.trim().length > 100) {
      setError('Course name cannot exceed 100 characters');
      return;
    }

    if (formData.description && formData.description.length > 2000) {
      setError('Description cannot exceed 2000 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Build clean payload with only allowed fields
      const payload = {
        name: formData.name.trim(),
        section: formData.section?.trim() || '',
        subject: formData.subject?.trim() || '',
        room: formData.room?.trim() || '',
        description: formData.description?.trim() || '',
      };

      const res = await updateCourse(course._id, payload);
      if (onUpdated) {
        onUpdated(res.course || { ...course, ...payload });
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update course. Please check your inputs.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f3033]/40 backdrop-blur-sm p-3 sm:p-4 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-course-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-3xl p-6 flex flex-col gap-4 shadow-2xl animate-in fade-in duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#9cf7a7] text-[#005320] flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">settings</span>
            </div>
            <div>
              <h3 id="edit-course-modal-title" className="text-base sm:text-lg font-semibold text-[#1a1b1e]">
                Edit class details
              </h3>
              <p className="text-xs text-[#5f6368]">
                Update class title, section, or description
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-[#ffdad6] bg-[#ffdad6]/40 p-3 text-xs text-[#ba1a1a] flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 pt-1">
          <div className="flex flex-col gap-1">
            <label htmlFor="course-name" className="text-xs font-semibold text-[#3f493f]">
              Class name (required)
            </label>
            <input
              id="course-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              maxLength={100}
              required
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-2.5 text-sm text-[#1a1b1e] placeholder:text-[#5f6368] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="course-section" className="text-xs font-semibold text-[#3f493f]">
                Section
              </label>
              <input
                id="course-section"
                name="section"
                type="text"
                value={formData.section}
                onChange={handleChange}
                placeholder="e.g. Period 2"
                disabled={loading}
                className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-3.5 py-2 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="course-subject" className="text-xs font-semibold text-[#3f493f]">
                Subject
              </label>
              <input
                id="course-subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                placeholder="e.g. History"
                disabled={loading}
                className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-3.5 py-2 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="course-room" className="text-xs font-semibold text-[#3f493f]">
              Room
            </label>
            <input
              id="course-room"
              name="room"
              type="text"
              value={formData.room}
              onChange={handleChange}
              placeholder="e.g. Room 104"
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-3.5 py-2 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="course-description" className="text-xs font-semibold text-[#3f493f]">
              Description
            </label>
            <textarea
              id="course-description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Class description or syllabus overview..."
              maxLength={2000}
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] p-3 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20 resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#dadce0]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-full text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !formData.name.trim()}
              className="px-5 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-all flex items-center gap-2 disabled:opacity-50 shadow-xs"
            >
              {loading && (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditCourseModal;
