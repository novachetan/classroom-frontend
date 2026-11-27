import { useState, useEffect, useCallback } from 'react';
import { checkHealth } from '../services/systemService';
import { getErrorMessage } from '../utils/errorUtils';

function HealthStatusModal({ isOpen, onClose }) {
  const [loading, setLoading] = useState(false);
  const [statusData, setStatusData] = useState(null);
  const [error, setError] = useState('');
  const [latency, setLatency] = useState(null);

  const runHealthCheck = useCallback(async () => {
    setLoading(true);
    setError('');
    const startTime = performance.now();
    try {
      const data = await checkHealth();
      const endTime = performance.now();
      setLatency(Math.round(endTime - startTime));
      setStatusData(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Backend API is unreachable.'));
      setStatusData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      runHealthCheck();
    }
  }, [isOpen, runHealthCheck]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2f3033]/40 backdrop-blur-sm p-4 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="health-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-3xl p-6 flex flex-col gap-4 shadow-2xl animate-in fade-in duration-150">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                error
                  ? 'bg-[#ffdad6] text-[#ba1a1a]'
                  : statusData
                  ? 'bg-[#9cf7a7] text-[#005320]'
                  : 'bg-[#f4f3f7] text-[#5f6368]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">
                {error ? 'cloud_off' : 'cloud_done'}
              </span>
            </div>
            <div>
              <h3 id="health-modal-title" className="text-base font-semibold text-[#1a1b1e]">
                System Status
              </h3>
              <p className="text-xs text-[#5f6368]">
                Backend API connectivity check
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#efedf1] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="space-y-3 pt-2">
          {loading ? (
            <div className="py-8 text-center flex flex-col items-center gap-2">
              <div className="w-8 h-8 rounded-full border-3 border-[#005823]/20 border-t-[#005823] animate-spin" />
              <p className="text-xs text-[#5f6368]">Pinging API service...</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-[#ffdad6]/50 border border-[#ffdad6] p-4 text-xs text-[#ba1a1a] flex flex-col gap-1.5">
              <div className="flex items-center gap-2 font-semibold">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>Connection failed</span>
              </div>
              <p className="text-[#93000a]">{error}</p>
            </div>
          ) : statusData ? (
            <div className="rounded-2xl bg-[#f4f3f7] border border-[#dadce0] p-4 flex flex-col gap-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#5f6368]">Service Status:</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#005823] bg-[#9cf7a7]/40 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#005823]" />
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#5f6368]">Message:</span>
                <span className="font-medium text-[#1a1b1e]">{statusData.message || 'Running'}</span>
              </div>
              {latency !== null && (
                <div className="flex items-center justify-between">
                  <span className="text-[#5f6368]">Response Latency:</span>
                  <span className="font-mono text-[#1a1b1e]">{latency} ms</span>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-[#dadce0]">
          <button
            type="button"
            onClick={runHealthCheck}
            disabled={loading}
            className="px-4 py-2 rounded-full text-xs font-semibold text-[#005823] hover:bg-[#efedf1] transition-colors flex items-center gap-1.5 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">refresh</span>
            <span>Check again</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#005823] text-white text-xs font-semibold hover:bg-[#137333] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default HealthStatusModal;
