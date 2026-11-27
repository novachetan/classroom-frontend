import { useState } from 'react';
import { getErrorMessage } from '../utils/errorUtils';

function CreateClassModal({ isOpen, onClose, onCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    section: '',
    subject: '',
    room: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setLoading(true);
    setError('');

    try {
      await onCreated(formData);
      setFormData({
        name: '',
        section: '',
        subject: '',
        room: '',
        description: '',
      });
      onClose();
    } catch (err) {
      setError(
        getErrorMessage(err, 'Failed to create class. Please check the inputs and try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2f3033]/40 backdrop-blur-sm p-0 sm:p-4 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-modal-title"
    >
      <div className="w-full max-w-lg bg-[#ffffff] rounded-t-3xl sm:rounded-3xl p-6 flex flex-col gap-4 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200 max-h-[90vh] overflow-y-auto">
        <div className="w-12 h-1.5 rounded-full bg-[#e3e2e6] mx-auto -mt-2 mb-1 sm:hidden" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#9cf7a7] flex items-center justify-center text-[#005320]">
              <span className="material-symbols-outlined text-[22px]">add_circle</span>
            </div>
            <div>
              <h3 id="create-modal-title" className="text-lg font-semibold text-[#1a1b1e]">
                Create class
              </h3>
              <p className="text-xs text-[#5f6368]">
                Set up a new space for your students
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#f4f3f7] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#ffdad6] bg-[#ffdad6]/40 p-3 text-xs text-[#ba1a1a] flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <label htmlFor="name" className="text-xs font-semibold text-[#3f493f]">
              Class name (required)
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. AP Biology - Period 3"
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3f7] text-[#1a1b1e] text-sm focus:outline-none focus:bg-[#efedf1] focus:ring-2 focus:ring-[#005823] transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="section" className="text-xs font-semibold text-[#3f493f]">
                Section
              </label>
              <input
                id="section"
                name="section"
                type="text"
                value={formData.section}
                onChange={handleChange}
                placeholder="e.g. Period 3"
                disabled={loading}
                className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3f7] text-[#1a1b1e] text-sm focus:outline-none focus:bg-[#efedf1] focus:ring-2 focus:ring-[#005823] transition-all"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="room" className="text-xs font-semibold text-[#3f493f]">
                Room
              </label>
              <input
                id="room"
                name="room"
                type="text"
                value={formData.room}
                onChange={handleChange}
                placeholder="e.g. Lab 204"
                disabled={loading}
                className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3f7] text-[#1a1b1e] text-sm focus:outline-none focus:bg-[#efedf1] focus:ring-2 focus:ring-[#005823] transition-all"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="subject" className="text-xs font-semibold text-[#3f493f]">
              Subject
            </label>
            <input
              id="subject"
              name="subject"
              type="text"
              value={formData.subject}
              onChange={handleChange}
              placeholder="e.g. Molecular Biology & Genetics"
              disabled={loading}
              className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3f7] text-[#1a1b1e] text-sm focus:outline-none focus:bg-[#efedf1] focus:ring-2 focus:ring-[#005823] transition-all"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="description" className="text-xs font-semibold text-[#3f493f]">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={2}
              value={formData.description}
              onChange={handleChange}
              placeholder="Course overview and syllabus..."
              disabled={loading}
              className="w-full px-4 py-2 rounded-xl bg-[#f4f3f7] text-[#1a1b1e] text-sm focus:outline-none focus:bg-[#efedf1] focus:ring-2 focus:ring-[#005823] transition-all resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-full text-[#005823] text-sm font-semibold hover:bg-[#efedf1] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.name.trim()}
              className="px-6 py-2.5 rounded-full bg-[#005823] text-white text-sm font-semibold shadow-sm hover:bg-[#137333] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading && <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>}
              <span>{loading ? 'Creating...' : 'Create'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateClassModal;
