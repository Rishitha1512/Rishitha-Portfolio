import { PORTFOLIO_PROFILE, type StageId } from '../data/portfolio';
import { METAMORPHOSIS_STAGES } from '../scene/metamorphosisMath';

interface TopNavProps {
  activeStage: StageId;
  onSelectStage: (stageId: StageId) => void;
}

export default function TopNav({ activeStage, onSelectStage }: TopNavProps) {
  return (
    <header
      className="fixed top-0 inset-x-0 z-30 pointer-events-none"
      style={{
        background:
          'linear-gradient(180deg, rgba(216, 229, 242, 0.96) 0%, rgba(216, 229, 242, 0.78) 58%, rgba(216, 229, 242, 0) 100%)',
      }}
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-4 md:px-12 pointer-events-auto">
        {/* Zone 1: Single wordmark element */}
        <a
          href="#caterpillar"
          onClick={(e) => {
            e.preventDefault();
            onSelectStage('caterpillar');
          }}
          className="font-display text-2xl font-semibold tracking-tight text-[#132640] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2b6cb0]"
        >
          {PORTFOLIO_PROFILE.shortMark}
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Portfolio sections"
          className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#3e5b7e]"
        >
          {METAMORPHOSIS_STAGES.map((stage) => {
            const isActive = stage.id === activeStage;
            return (
              <a
                key={stage.id}
                href={`#${stage.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectStage(stage.id);
                }}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2b6cb0] ${
                  isActive
                    ? 'text-[#132640]'
                    : 'text-[#466284] hover:text-[#132640]'
                }`}
              >
                {stage.sectionLabel}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#2b6cb0] transition-all duration-300 ${
                    isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-50'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onSelectStage('flight')}
            className="text-[13px] font-semibold text-[#1f5590] underline decoration-[#2b6cb0]/40 underline-offset-[6px] transition-colors hover:text-[#132640] hover:decoration-[#132640] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2b6cb0] cursor-pointer"
          >
            Get in Touch
          </button>
        </div>
      </div>
    </header>
  );
}
