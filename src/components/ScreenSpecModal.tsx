import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Campaign, LedScreen } from '../types/domain';
import { formatKes, getAvailableSlots } from '../utils/pricing';
import { SafeImage } from './SafeImage';

interface ScreenSpecModalProps {
  screen: LedScreen | null;
  campaigns: Campaign[];
  onClose: () => void;
  onBookScreen: (screenId: string) => void;
}

export function ScreenSpecModal({
  screen,
  campaigns,
  onClose,
  onBookScreen,
}: ScreenSpecModalProps) {
  useEffect(() => {
    if (!screen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [screen, onClose]);

  if (!screen) return null;

  const availableSlots = getAvailableSlots(screen, campaigns);
  const specRows = [
    { label: 'Site Code', value: screen.code },
    { label: 'Category', value: screen.category },
    { label: 'Corridor', value: screen.corridor },
    { label: 'Facing Direction', value: screen.facingDirection },
    { label: 'Pixel Pitch', value: screen.pixelPitch },
    { label: 'Dimensions', value: screen.dimensionsMeters },
    { label: 'Native Resolution', value: screen.resolutionPx },
    { label: 'Max Brightness', value: `${screen.brightnessNits.toLocaleString('en-KE')} nits` },
    { label: 'Refresh Rate', value: `${screen.refreshRateHz} Hz` },
    { label: 'Operating Hours', value: screen.operatingHours },
    { label: 'Daily Traffic Est.', value: `${screen.dailyImpressions.toLocaleString('en-KE')} views` },
    { label: 'Loop Capacity', value: `${availableSlots} open / ${screen.maxSlots} total (${screen.spotDurationSec}s spot)` },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1018]/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-screen-fade max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-[#E2E6EC] bg-white shadow-xl">
        <div className="relative h-56 w-full bg-[#0E1522] sm:h-64">
          <SafeImage
            src={screen.imageUrl}
            alt={screen.imageAlt}
            className="h-full w-full object-cover"
            fallbackTitle={screen.name}
            fallbackSubtitle={`${screen.pixelPitch} · ${screen.district}`}
            fallbackDimensions={`${screen.dimensionsMeters} · ${screen.resolutionPx}`}
          />
          <button
            type="button"
            aria-label="Close specification sheet"
            onClick={onClose}
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1018]/80 text-white hover:bg-[#0B1018] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-[#0369A1]">
            {screen.district} · {screen.status}
          </p>
          <h3
            id="spec-modal-title"
            className="mt-1 font-display text-2xl font-bold text-[#0B1018]"
          >
            {screen.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {screen.specNotes}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-[#E2E6EC] pt-5 sm:grid-cols-2">
            {specRows.map((row) => (
              <div key={row.label} className="border-b border-slate-100 pb-2.5">
                <dt className="text-xs text-slate-500">{row.label}</dt>
                <dd className="mt-0.5 font-mono text-xs font-medium text-[#0B1018] tabular-nums">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500">Rate per loop slot / week</p>
              <p className="font-mono text-xl font-bold text-[#0B1018] tabular-nums">
                {formatKes(screen.weeklyRateKes)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-md border border-[#E2E6EC] px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                disabled={availableSlots === 0}
                onClick={() => {
                  onClose();
                  onBookScreen(screen.id);
                }}
                className="h-10 rounded-md bg-[#0369A1] px-5 text-sm font-semibold text-white hover:bg-[#075985] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {availableSlots === 0 ? 'Fully Booked' : 'Book This Screen'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
