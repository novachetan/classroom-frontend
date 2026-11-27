import { useState, useEffect, useRef } from 'react';
import { createAssignment, updateAssignment } from '../services/assignmentService';
import { getErrorMessage } from '../utils/errorUtils';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = [
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.txt',
  '.csv',
  '.doc',
  '.docx',
];

const ACCEPT_STRING = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'text/plain',
  'text/csv',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ...ALLOWED_EXTENSIONS,
].join(',');

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

function AssignmentModal({
  isOpen,
  onClose,
  courseId,
  assignment = null, // If provided, edit mode
  onSaved,
}) {
  const isEdit = Boolean(assignment);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    instructions: '',
    dueDate: '',
    totalMarks: 100,
  });

  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill form when editing
  useEffect(() => {
    if (assignment) {
      let formattedDate = '';
      if (assignment.dueDate) {
        try {
          const d = new Date(assignment.dueDate);
          if (!Number.isNaN(d.getTime())) {
            // Format to YYYY-MM-DDThh:mm for datetime-local input
            const pad = (n) => String(n).padStart(2, '0');
            formattedDate = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
          }
        } catch {
          formattedDate = '';
        }
      }

      setFormData({
        title: assignment.title || '',
        instructions: assignment.instructions || '',
        dueDate: formattedDate,
        totalMarks: assignment.totalMarks ?? 100,
      });
      setFile(null);
      setFileError('');
    } else {
      setFormData({
        title: '',
        instructions: '',
        dueDate: '',
        totalMarks: 100,
      });
      setFile(null);
      setFileError('');
    }
    setError('');
  }, [assignment, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : Number(value)) : value,
    }));
    if (error) setError('');
  };

  const handleFileSelect = (selectedFile) => {
    setFileError('');
    if (!selectedFile) return;

    // Check size limit (5 MB)
    if (selectedFile.size > MAX_FILE_SIZE) {
      setFileError('File size exceeds the 5 MB limit. Please select a smaller file.');
      return;
    }

    // Check extension
    const extension = `.${selectedFile.name.split('.').pop().toLowerCase()}`;
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setFileError(
        'Unsupported file type. Allowed: PDF, Images (JPG, PNG, WEBP, GIF), TXT, CSV, DOC, DOCX.'
      );
      return;
    }

    setFile(selectedFile);
  };

  const handleFileInputChange = (e) => {
    const selected = e.target.files?.[0];
    handleFileSelect(selected);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setFileError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      setError('Assignment title is required');
      return;
    }

    if (formData.title.trim().length > 200) {
      setError('Title cannot exceed 200 characters');
      return;
    }

    if (formData.instructions && formData.instructions.length > 10000) {
      setError('Instructions cannot exceed 10000 characters');
      return;
    }

    const marksNum = Number(formData.totalMarks);
    if (Number.isNaN(marksNum) || marksNum < 0) {
      setError('Total marks must be a non-negative number');
      return;
    }

    if (fileError) {
      setError(fileError);
      return;
    }

    setLoading(true);
    setError('');

    try {
      let res;
      if (isEdit) {
        // Edit mode (PATCH): JSON payload
        const payload = {
          title: formData.title.trim(),
          instructions: formData.instructions?.trim() || '',
          totalMarks: marksNum,
          dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        };
        res = await updateAssignment(courseId, assignment._id, payload);
      } else {
        // Create mode (POST): FormData with optional file attachment
        const formPayload = new FormData();
        formPayload.append('title', formData.title.trim());
        formPayload.append('instructions', formData.instructions?.trim() || '');
        formPayload.append('totalMarks', String(marksNum));
        if (formData.dueDate) {
          formPayload.append('dueDate', new Date(formData.dueDate).toISOString());
        }
        if (file) {
          formPayload.append('file', file);
        }
        res = await createAssignment(courseId, formPayload);
      }

      if (onSaved) {
        onSaved(res.assignment || res);
      }
      onClose();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          `Failed to ${isEdit ? 'update' : 'create'} assignment. Please check your inputs.`
        )
      );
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
      aria-labelledby="assignment-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-3xl p-6 flex flex-col gap-4 shadow-2xl animate-in fade-in duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#9cf7a7] text-[#005320] flex items-center justify-center">
              <span className="material-symbols-outlined text-[22px]">
                {isEdit ? 'edit_note' : 'assignment'}
              </span>
            </div>
            <div>
              <h3 id="assignment-modal-title" className="text-base sm:text-lg font-semibold text-[#1a1b1e]">
                {isEdit ? 'Edit assignment' : 'Create assignment'}
              </h3>
              <p className="text-xs text-[#5f6368]">
                {isEdit ? 'Update instructions or deadline' : 'Add instructions, deadline and attachment'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={loading}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] transition-colors cursor-pointer"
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
          {/* Title */}
          <div className="flex flex-col gap-1">
            <label htmlFor="assign-title" className="text-xs font-semibold text-[#3f493f]">
              Title <span className="text-[#ba1a1a]">*</span>
            </label>
            <input
              id="assign-title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. History Essay: World War II"
              maxLength={200}
              required
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-4 py-2.5 text-sm text-[#1a1b1e] placeholder:text-[#5f6368] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
            />
          </div>

          {/* Instructions */}
          <div className="flex flex-col gap-1">
            <label htmlFor="assign-instructions" className="text-xs font-semibold text-[#3f493f]">
              Instructions (optional)
            </label>
            <textarea
              id="assign-instructions"
              name="instructions"
              rows={4}
              value={formData.instructions}
              onChange={handleChange}
              placeholder="Provide instructions, rubric criteria, or reference topics..."
              maxLength={10000}
              disabled={loading}
              className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] p-3 text-xs sm:text-sm text-[#1a1b1e] placeholder:text-[#5f6368] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20 resize-y"
            />
          </div>

          {/* Due date & Total marks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="assign-due" className="text-xs font-semibold text-[#3f493f]">
                Due date & time
              </label>
              <input
                id="assign-due"
                name="dueDate"
                type="datetime-local"
                value={formData.dueDate}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-3 py-2 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="assign-marks" className="text-xs font-semibold text-[#3f493f]">
                Total marks / points
              </label>
              <input
                id="assign-marks"
                name="totalMarks"
                type="number"
                min="0"
                step="1"
                value={formData.totalMarks}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-2xl border border-[#dadce0] bg-[#f4f3f7] px-3 py-2 text-xs text-[#1a1b1e] outline-none transition focus:border-[#005823] focus:bg-white focus:ring-2 focus:ring-[#005823]/20"
              />
            </div>
          </div>

          {/* File Attachment Upload (Create mode) */}
          {!isEdit && (
            <div className="flex flex-col gap-1.5 pt-1">
              <label className="text-xs font-semibold text-[#3f493f] flex items-center justify-between">
                <span>File Attachment (optional)</span>
                <span className="text-[11px] font-normal text-[#5f6368]">Max 5 MB</span>
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPT_STRING}
                onChange={handleFileInputChange}
                disabled={loading}
                className="hidden"
                id="assignment-file-input"
              />

              {!file ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.[0]) {
                      handleFileSelect(e.dataTransfer.files[0]);
                    }
                  }}
                  className="rounded-2xl border-2 border-dashed border-[#dadce0] hover:border-[#005823] bg-[#f4f3f7]/50 p-4 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[24px] text-[#005823]">
                    upload_file
                  </span>
                  <div className="text-xs text-[#1a1b1e]">
                    <span className="font-semibold text-[#005823]">Click to upload</span> or drag and drop
                  </div>
                  <p className="text-[11px] text-[#5f6368]">
                    PDF, JPG, PNG, WEBP, GIF, TXT, CSV, DOC, DOCX
                  </p>
                </div>
              ) : (
                <div className="rounded-2xl border border-[#dadce0] bg-[#f4f3f7] p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#e3e2e6] text-[#005823] flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-[18px]">description</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#1a1b1e] truncate">{file.name}</p>
                      <p className="text-[11px] text-[#5f6368]">{formatFileSize(file.size)}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    disabled={loading}
                    className="w-7 h-7 rounded-full text-[#5f6368] hover:bg-[#efedf1] hover:text-[#ba1a1a] transition-colors flex items-center justify-center flex-shrink-0 cursor-pointer"
                    title="Remove file"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                </div>
              )}

              {fileError && (
                <p className="text-xs text-[#ba1a1a] flex items-center gap-1 mt-0.5">
                  <span className="material-symbols-outlined text-[16px]">error</span>
                  <span>{fileError}</span>
                </p>
              )}
            </div>
          )}

          {/* Existing Attachment Information in Edit mode */}
          {isEdit && assignment?.attachment?.url && (
            <div className="rounded-2xl border border-[#dadce0] bg-[#f4f3f7] p-3 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="material-symbols-outlined text-[20px] text-[#005823]">
                  attachment
                </span>
                <div className="min-w-0">
                  <span className="font-medium text-[#1a1b1e] block truncate">
                    {assignment.attachment.originalName || 'Existing Attachment'}
                  </span>
                  <span className="text-[11px] text-[#5f6368]">
                    {formatFileSize(assignment.attachment.size)}
                  </span>
                </div>
              </div>
              <a
                href={assignment.attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#005823] hover:underline flex items-center gap-1 flex-shrink-0"
              >
                <span>View</span>
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
              </a>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#dadce0]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-full text-xs font-semibold text-[#1a1b1e] hover:bg-[#f4f3f7] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !formData.title.trim()}
              className="px-5 py-2.5 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-all flex items-center gap-2 disabled:opacity-50 shadow-xs cursor-pointer"
            >
              {loading && (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              <span>
                {loading
                  ? isEdit
                    ? 'Saving...'
                    : 'Uploading & Creating...'
                  : isEdit
                    ? 'Save Changes'
                    : 'Assign'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AssignmentModal;
