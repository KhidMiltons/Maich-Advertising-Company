import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import type { Campaign, LedScreen } from '../types/domain';

interface PlaylistPreviewModalProps {
  screen: LedScreen | null;
  campaigns: Campaign[];
  onClose: () => void;
}

export function PlaylistPreviewModal({
  screen,
  campaigns,
  onClose,
}: PlaylistPreviewModalProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);

  const activeQueue = screen
    ? campaigns.filter(
        (c) =>
          c.screenId === screen.id &&
          (c.status === 'Active' || c.status === 'Scheduled' || c.status === 'Pending'),
      )
    : [];

  useEffect(() => {
    setIndex(0);
    setPlaying(true);
  }, [screen?.id]);

  useEffect(() => {
    if (!screen || !playing || activeQueue.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeQueue.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [screen, playing, activeQueue.length]);

  useEffect(() => {
    if (!screen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [screen, onClose]);

  if (!screen) return null;

  const current = activeQueue[index] ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1018]/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="playlist-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-screen-fade w-full max-w-2xl overflow-hidden rounded-lg border border-[#232D3D] bg-[#0B1018] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#232D3D] px-5 py-4">
          <div>
            <p className="font-mono text-xs text-sky-400">
              {screen.code} · {screen.pixelPitch} · {screen.dimensionsMeters}
            </p>
            <h3 id="playlist-modal-title" className="font-display text-lg font-semibold text-white">
              Loop Preview — {screen.name}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close loop preview"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Simulated LED Cabinet Frame */}
        <div className="p-6">
          <div
            className="relative flex aspect-[16/9] w-full flex-col justify-between overflow-hidden rounded-md border-4 border-[#1F2937] p-6 sm:p-8"
            style={{
              background: current
                ? `radial-gradient(circle at 80% 20%, ${current.creativeAccent}55, #0B1018 72%)`
                : '#111827',
            }}
          >
            {current ? (
              <>
                <div className="flex items-center justify-between text-xs text-slate-200/90">
                  <span className="font-mono">{current.referenceCode}</span>
                  <span className="font-mono tabular-nums">
                    Brightness {screen.brightnessLevelPct}% · {screen.spotDurationSec}s spot
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                    {current.brandTitle}
                  </p>
                  <p className="balance-text mt-2 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                    {current.creativeHeadline}
                  </p>
                  <p className="mt-2 max-w-md text-sm text-slate-200">
                    {current.creativeSubline}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>{current.clientName}</span>
                  <span className="font-mono tabular-nums">
                    {current.slots} {current.slots === 1 ? 'slot' : 'slots'} · {current.status}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-display text-xl font-semibold text-white">
                  No campaigns queued on this screen
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  All {screen.maxSlots} loop slots are currently open for client bookings.
                </p>
              </div>
            )}
          </div>

          {activeQueue.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous campaign in loop"
                  onClick={() =>
                    setIndex((prev) => (prev - 1 + activeQueue.length) % activeQueue.length)
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#232D3D] text-slate-200 hover:bg-white/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#232D3D] px-3 text-xs font-medium text-white hover:bg-white/10"
                >
                  {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {playing ? 'Pause Loop' : 'Play Loop'}
                </button>
                <button
                  type="button"
                  aria-label="Next campaign in loop"
                  onClick={() => setIndex((prev) => (prev + 1) % activeQueue.length)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#232D3D] text-slate-200 hover:bg-white/10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <p className="font-mono text-xs text-slate-400 tabular-nums">
                Creative {index + 1} of {activeQueue.length}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
