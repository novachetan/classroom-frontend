function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'danger', // 'danger' | 'primary'
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f3033]/40 backdrop-blur-sm p-4 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-3xl p-6 flex flex-col gap-4 shadow-2xl animate-in fade-in duration-150">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
              confirmVariant === 'danger'
                ? 'bg-[#ffdad6] text-[#ba1a1a]'
                : 'bg-[#9cf7a7] text-[#005320]'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">
              {confirmVariant === 'danger' ? 'warning' : 'help'}
            </span>
          </div>
          <h3 id="confirm-modal-title" className="text-lg font-semibold text-[#1a1b1e]">
            {title}
          </h3>
        </div>

        <p className="text-xs sm:text-sm text-[#5f6368] leading-relaxed">
          {message}
        </p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#dadce0]">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-full text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] transition-colors disabled:opacity-50"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2.5 rounded-full text-xs font-semibold text-white flex items-center gap-2 transition-all shadow-xs disabled:opacity-50 ${
              confirmVariant === 'danger'
                ? 'bg-[#ba1a1a] hover:bg-[#93000a]'
                : 'bg-[#005823] hover:bg-[#137333]'
            }`}
          >
            {loading && (
              <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            <span>{loading ? 'Processing...' : confirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationModal;
