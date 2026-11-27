import { useState } from 'react';
import { getErrorMessage } from '../utils/errorUtils';

function JoinClassModal({ isOpen, onClose, onJoined }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await onJoined(cleanCode);
      setSuccess('Enrolled successfully!');
      setTimeout(() => {
        setCode('');
        setSuccess('');
        onClose();
      }, 700);
    } catch (err) {
      setError(
        getErrorMessage(err, 'Failed to join class. Please check the code and try again.')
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
      aria-labelledby="join-modal-title"
    >
      <div className="w-full max-w-lg bg-[#ffffff] rounded-t-3xl sm:rounded-3xl p-6 flex flex-col gap-4 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
        <div className="w-12 h-1.5 rounded-full bg-[#e3e2e6] mx-auto -mt-2 mb-1 sm:hidden" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#9cf7a7] flex items-center justify-center text-[#005320]">
              <span className="material-symbols-outlined text-[22px]">vpn_key</span>
            </div>
            <div>
              <h3 id="join-modal-title" className="text-lg font-semibold text-[#1a1b1e]">
                Join class
              </h3>
              <p className="text-xs text-[#5f6368]">
                Ask your teacher for the course join code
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

        {success && (
          <div
            role="status"
            className="rounded-xl border border-[#9cf7a7] bg-[#9cf7a7]/30 p-3 text-xs text-[#005823] flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">check_circle</span>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="class-code-input"
              className="text-xs font-semibold text-[#3f493f]"
            >
              Class Code
            </label>
            <input
              id="class-code-input"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. G7D4KX"
              maxLength={12}
              required
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl bg-[#f4f3f7] text-[#1a1b1e] font-mono text-base uppercase tracking-wider focus:outline-none focus:bg-[#efedf1] focus:ring-2 focus:ring-[#005823] placeholder:normal-case placeholder:font-sans placeholder:tracking-normal placeholder:text-[#6f7a6e] transition-all"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#f4f3f7] flex items-start gap-2.5 text-[#5f6368]">
            <span className="material-symbols-outlined text-[18px] text-[#005823] mt-0.5 flex-shrink-0">
              info
            </span>
            <p className="text-xs leading-relaxed">
              To join with a class code, use an authorized account without spaces or symbols.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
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
              disabled={loading || code.trim().length < 3}
              className="px-6 py-2.5 rounded-full bg-[#005823] text-white text-sm font-semibold shadow-sm hover:bg-[#137333] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading && <span className="material-symbols-outlined animate-spin text-[16px]">progress_activity</span>}
              <span>{loading ? 'Joining...' : 'Join'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default JoinClassModal;
