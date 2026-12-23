import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState, type MutableRefObject } from 'react';
import type { StageId } from '../data/portfolio';
import { METAMORPHOSIS_STAGES } from '../scene/metamorphosisMath';

export interface ScrubberHandle {
  update: (progress: number) => void;
}

interface BottomDockProps {
  activeStage: StageId;
  onSelectStage: (stageId: StageId) => void;
  onScrub: (progress: number) => void;
  scrubberHandleRef: MutableRefObject<ScrubberHandle | null>;
}

export default function BottomDock({
  activeStage,
  onSelectStage,
  onScrub,
  scrubberHandleRef,
}: BottomDockProps) {
  const [collapsed, setCollapsed] = useState(false);

  const assignRange = (el: HTMLInputElement | null) => {
    if (!el) return;
    scrubberHandleRef.current = {
      update: (p: number) => {
        el.value = String(Math.round(p * 1000));
        const pctEl = el.closest('[data-testid="metamorphosis-dock"]')?.querySelector('[data-scrubber-pct]');
        if (pctEl) pctEl.textContent = `${Math.round(p * 100)}%`;
        const fillEl = el.parentElement?.querySelector<HTMLElement>('[data-scrubber-fill]');
        if (fillEl) fillEl.style.transform = `scaleX(${Math.max(0, Math.min(1, p))})`;
      },
    };
  };

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-30 flex flex-col items-center pointer-events-none px-4 pb-3 pt-6"
      style={{
        background: collapsed
          ? 'none'
          : 'linear-gradient(0deg, rgba(212, 226, 240, 0.9) 0%, rgba(212, 226, 240, 0.45) 58%, rgba(212, 226, 240, 0) 100%)',
      }}
      data-testid="metamorphosis-dock"
    >
      <div className="w-[min(600px,94vw)] flex flex-col items-center">
        {!collapsed && (
          <div className="pointer-events-auto w-full">
            <div className="hidden items-center justify-between gap-2 sm:flex">
              {METAMORPHOSIS_STAGES.map((stage) => {
                const active = stage.id === activeStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => onSelectStage(stage.id)}
                    className={`group relative flex flex-col items-center gap-1 py-0.5 text-[11px] sm:text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#2b6cb0] cursor-pointer ${
                      active
                        ? 'font-semibold text-[#132640]'
                        : 'font-normal text-[#4b6789] hover:text-[#132640]'
                    }`}
                  >
                    <span>{stage.label}</span>
                    <span
                      aria-hidden="true"
                      className={`h-[3px] w-[3px] rounded-full transition-all duration-300 ${
                        active
                          ? 'bg-[#2b6cb0] scale-150'
                          : 'bg-[#2b6cb0]/30 group-hover:bg-[#2b6cb0]/60'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="relative mt-0.5 flex items-center gap-3">
              <div className="relative flex-1 flex items-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 h-[1.5px] rounded-full bg-[#2b6cb0]/16 overflow-hidden"
                >
                  <div
                    data-scrubber-fill
                    className="h-full w-full origin-left bg-[#2b6cb0]/75"
                    style={{ transform: 'scaleX(0)' }}
                  />
                </div>
                <label htmlFor="metamorphosis-range" className="sr-only">
                  Scroll through metamorphosis stages
                </label>
                <input
                  ref={assignRange}
                  id="metamorphosis-range"
                  type="range"
                  min={0}
                  max={1000}
                  defaultValue={0}
                  onChange={(e) => onScrub(Number(e.target.value) / 1000)}
                  className="meta-scrubber relative z-10"
                />
              </div>
              <span
                data-scrubber-pct
                className="tabular-nums text-[11px] font-medium text-[#466284] w-8 text-right shrink-0"
              >
                0%
              </span>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-expanded={!collapsed}
                aria-label="Hide stage controls"
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#466284] transition-colors hover:bg-[#dceaf8] hover:text-[#132640] focus-visible:outline-2 focus-visible:outline-[#2b6cb0] cursor-pointer shrink-0"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-expanded={!collapsed}
            aria-label="Show stage controls"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#3b5678] transition-colors hover:text-[#132640] focus-visible:outline-2 focus-visible:outline-[#2b6cb0] cursor-pointer whitespace-nowrap"
            style={{ backgroundColor: 'rgba(244, 249, 255, 0.88)' }}
          >
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Show Controls</span>
          </button>
        )}
      </div>
    </div>
  );
}
