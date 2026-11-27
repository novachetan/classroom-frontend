import { useState } from 'react';
import { addCoTeacher } from '../services/courseService';
import { getErrorMessage } from '../utils/errorUtils';

function AddTeacherModal({ isOpen, onClose, courseId, onTeacherAdded }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await addCoTeacher(courseId, cleanEmail);
      setEmail('');
      if (onTeacherAdded) {
        onTeacherAdded(res);
      }
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to send co-teacher invitation. Please check the email and try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f3033]/40 backdrop-blur-sm p-4 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-teacher-title"
    >
      <div className="w-full max-w-md bg-white rounded-3xl p-6 flex flex-col gap-4 shadow-2xl animate-in fade-in duration-150">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#9cf7a7] text-[#005320] flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">person_add</span>
            </div>
            <div>
              <h3 id="add-teacher-title" className="text-base font-semibold text-[#1a1b1e]">
                Invite co-teachers
              </h3>
              <p className="text-xs text-[#5f6368]">
                Invited co-teachers must accept before gaining teacher access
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-1">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="teacher-email" className="text-xs font-semibold text-[#3f493f]">
              Teacher email address
            </label>
            <input
              id="teacher-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="colleague@school.edu"
              required
              disabled={loading}
              autoFocus
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-2.5 text-sm text-[#1a1b1e] placeholder:text-[#5f6368] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20 disabled:opacity-50"
            />
            <p className="text-[11px] text-[#5f6368]">
              They will see the invitation on their dashboard and can accept or decline it.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#dadce0]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-full text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="px-5 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-all flex items-center gap-2 disabled:opacity-50 shadow-xs cursor-pointer"
            >
              {loading && (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              <span>{loading ? 'Sending...' : 'Send Invitation'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddTeacherModal;
