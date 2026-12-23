import { ArrowDown } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import BottomDock, { type ScrubberHandle } from './components/BottomDock';
import ContactSection from './components/ContactSection';
import MetamorphosisCanvas from './components/MetamorphosisCanvas';
import ProjectShowcase from './components/ProjectShowcase';
import TopNav from './components/TopNav';
import {
  CO_CURRICULAR_DATA,
  EDUCATION_DATA,
  EXPERIENCE_DATA,
  PORTFOLIO_PROFILE,
  PROJECTS_DATA,
  SKILL_GROUPS,
  type StageId,
} from './data/portfolio';
import {
  clamp01,
  getStageAtProgress,
  getStageById,
} from './scene/metamorphosisMath';

export default function App() {
  const progressRef = useRef(0);
  const activeStageRef = useRef<StageId>('caterpillar');
  const scrubberHandleRef = useRef<ScrubberHandle | null>(null);

  const [activeStage, setActiveStage] = useState<StageId>('caterpillar');

  useEffect(() => {
    let rafId = 0;

    // Decoupled scroll sync: updates 3D ref & scrubber DOM directly with zero 60Hz React re-renders
    const syncFromScroll = () => {
      rafId = 0;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const p = docHeight > 0 ? clamp01(window.scrollY / docHeight) : 0;
      progressRef.current = p;
      scrubberHandleRef.current?.update(p);

      const nextStage = getStageAtProgress(p).id;
      if (nextStage !== activeStageRef.current) {
        activeStageRef.current = nextStage;
        setActiveStage(nextStage);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncFromScroll);
      }
    };

    syncFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToStage = useCallback((stageId: StageId) => {
    const el = document.getElementById(stageId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      const stage = getStageById(stageId);
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: stage.anchor * docHeight, behavior: 'smooth' });
    }
  }, []);

  const handleScrub = useCallback((nextProgress: number) => {
    const p = clamp01(nextProgress);
    progressRef.current = p;
    scrubberHandleRef.current?.update(p);
    const nextStage = getStageAtProgress(p).id;
    if (nextStage !== activeStageRef.current) {
      activeStageRef.current = nextStage;
      setActiveStage(nextStage);
    }
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: p * docHeight, behavior: 'auto' });
  }, []);

  return (
    <div className="relative min-h-screen text-[#132640]" data-stage={activeStage}>
      {/* Fixed Full-Viewport 3D Butterfly Metamorphosis Canvas */}
      <MetamorphosisCanvas
        progressRef={progressRef}
        stageLabel={activeStage}
      />

      {/* Frameless 3-Zone Floating Navigation */}
      <TopNav activeStage={activeStage} onSelectStage={scrollToStage} />

      <main className="relative z-10">
        {/* Stage 1: Caterpillar — Monumental Open-Sky Hero (No Boxes) */}
        <section
          id="caterpillar"
          aria-labelledby="heading-caterpillar"
          className="min-h-[100vh] flex items-center px-6 pt-20 pb-24 md:px-12"
        >
          <div className="mx-auto w-full max-w-[1540px]">
            <div className="max-w-[780px]">
              <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-[#466284]">
                <span className="tabular-nums">01</span>
                <span className="h-px w-10 bg-[#2b6cb0]/35" aria-hidden="true" />
                <span>Caterpillar</span>
              </div>

              <h1
                id="heading-caterpillar"
                className="font-display mt-5 text-6xl sm:text-7xl lg:text-[5.25rem] font-semibold leading-[0.98] tracking-tight text-[#132640] text-balance"
              >
                {PORTFOLIO_PROFILE.name}
              </h1>

              <p className="mt-4 text-sm font-medium text-[#1f5590]">
                {PORTFOLIO_PROFILE.title}
                <span className="mx-2 text-[#8ba5c4]" aria-hidden="true">·</span>
                <span className="text-[#466284] font-normal">{PORTFOLIO_PROFILE.location}</span>
              </p>

              <p className="font-display mt-6 text-2xl sm:text-[1.65rem] italic font-normal leading-snug text-[#284467] max-w-[48ch]">
                “{PORTFOLIO_PROFILE.tagline}”
              </p>

              <p className="mt-5 max-w-[68ch] text-[15px] leading-relaxed text-[#2d4868]">
                {PORTFOLIO_PROFILE.bio}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => scrollToStage('chrysalis')}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#1f5590] px-6 py-3 text-sm font-medium text-white transition-all hover:bg-[#174070] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b6cb0] cursor-pointer whitespace-nowrap"
                >
                  <span>Begin the journey</span>
                  <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToStage('emerging')}
                  className="text-sm font-medium text-[#2d4868] underline decoration-[#2b6cb0]/35 underline-offset-[6px] transition-colors hover:text-[#132640] hover:decoration-[#132640] cursor-pointer whitespace-nowrap"
                >
                  Explore projects
                </button>
              </div>

              <div className="mt-14 hidden sm:flex items-center gap-3 text-xs text-[#4f6d90]">
                <span className="scroll-cue-drift inline-block h-7 w-px bg-[#2b6cb0]/45" aria-hidden="true" />
                <span>Scroll gently to follow the metamorphosis</span>
              </div>
            </div>
          </div>
        </section>

        {/* Stage 2: Chrysalis — Experience Along a Delicate Silk Timeline Spine (No Boxes) */}
        <section
          id="chrysalis"
          aria-labelledby="heading-chrysalis"
          className="min-h-[100vh] flex items-center px-6 pt-20 pb-24 md:px-12"
        >
          <div className="mx-auto w-full max-w-[1540px]">
            <div className="max-w-[920px]">
              <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-[#466284]">
                <span className="tabular-nums">02</span>
                <span className="h-px w-10 bg-[#2b6cb0]/35" aria-hidden="true" />
                <span>Chrysalis</span>
              </div>

              <h2
                id="heading-chrysalis"
                className="font-display mt-4 text-5xl sm:text-[3.5rem] font-semibold leading-[1.03] tracking-tight text-[#132640] text-balance"
              >
                Experience & education
              </h2>

              <div className="relative mt-9 pl-7">
                {/* Delicate standalone silk thread spine connecting node down */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[4px] top-3 bottom-2 w-px bg-gradient-to-b from-[#2b6cb0]/50 via-[#2b6cb0]/25 to-transparent"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-2 h-[9px] w-[9px] rounded-full border border-[#2b6cb0] bg-[#f4f9ff]"
                />

                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-3xl sm:text-[2.1rem] font-semibold leading-tight text-[#132640]">
                    {EXPERIENCE_DATA.company}
                  </h3>
                  <span className="text-xs font-semibold text-[#1f5590] tabular-nums">
                    {EXPERIENCE_DATA.duration}
                  </span>
                </div>

                <p className="mt-1.5 text-sm text-[#466284]">
                  <span className="font-medium text-[#203958]">{EXPERIENCE_DATA.role}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="tabular-nums">{EXPERIENCE_DATA.period}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{EXPERIENCE_DATA.location}</span>
                </p>

                <p className="mt-5 text-[15px] leading-relaxed text-[#2d4868]">
                  {EXPERIENCE_DATA.overview}
                </p>

                <ol className="mt-6 space-y-4 border-t border-[#2b6cb0]/16 pt-6">
                  {EXPERIENCE_DATA.achievements.map((point, idx) => (
                    <li key={idx} className="flex gap-4 text-[14px] leading-relaxed text-[#223d5e]">
                      <span className="font-display text-lg font-semibold leading-none text-[#2b6cb0] tabular-nums pt-0.5 shrink-0">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ol>

                <p className="mt-7 pt-4 border-t border-[#2b6cb0]/14 text-xs tracking-wide text-[#466284]">
                  {EXPERIENCE_DATA.technologies.join(' · ')}
                </p>

                <div className="mt-7 border-t border-[#2b6cb0]/14 pt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl font-semibold text-[#132640]">
                      {EDUCATION_DATA.degree}
                    </h3>
                    <span className="text-xs font-semibold text-[#1f5590] tabular-nums">
                      {EDUCATION_DATA.period}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#466284]">
                    {EDUCATION_DATA.institution}
                    <span className="mx-2" aria-hidden="true">·</span>
                    {EDUCATION_DATA.location}
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#1f5590]">
                    {EDUCATION_DATA.result}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stage 3: Adult Emerging — Circular single-project showcase */}
        <section
          id="emerging"
          aria-labelledby="heading-emerging"
          className="min-h-[100vh] flex items-center px-6 pt-20 pb-24 md:px-12"
        >
          <div className="mx-auto w-full max-w-[1540px]">
            <div className="max-w-[920px]">
              <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-[#466284]">
                <span className="tabular-nums">03</span>
                <span className="h-px w-10 bg-[#2b6cb0]/35" aria-hidden="true" />
                <span>Adult Emerging</span>
              </div>

              <div className="mt-4">
                <h2
                  id="heading-emerging"
                  className="font-display text-5xl sm:text-[3.5rem] font-semibold leading-[1.03] tracking-tight text-[#132640]"
                >
                  Selected projects
                </h2>
                <p className="mt-2 text-sm text-[#466284]">
                  A closer look at what I’ve been building
                </p>
              </div>

              <ProjectShowcase
                projects={PROJECTS_DATA}
              />
            </div>
          </div>
        </section>

        {/* Stage 4: Full-Grown Butterfly — Asymmetric Open Skills & Life Beyond Code (No Boxes) */}
        <section
          id="butterfly"
          aria-labelledby="heading-butterfly"
          className="min-h-[100vh] flex items-center px-6 pt-20 pb-24 md:px-12"
        >
          <div className="mx-auto w-full max-w-[1540px]">
            <div className="max-w-[900px]">
              <div className="flex items-center gap-3 text-xs font-medium tracking-wide text-[#466284]">
                <span className="tabular-nums">04</span>
                <span className="h-px w-10 bg-[#2b6cb0]/35" aria-hidden="true" />
                <span>Full-Grown Butterfly</span>
              </div>

              <h2
                id="heading-butterfly"
                className="font-display mt-3 text-4xl sm:text-[3.25rem] font-semibold leading-[1.03] tracking-tight text-[#132640] text-balance"
              >
                Skills & life beyond code
              </h2>

              {/* Staggered asymmetric typographic columns drifting across open mist */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-9 gap-y-5 border-t border-[#2b6cb0]/18 pt-5">
                {SKILL_GROUPS.map((group, idx) => (
                  <div
                    key={group.category}
                    className={idx % 2 === 1 ? 'sm:pt-2' : ''}
                  >
                    <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1f5590]">
                      {group.category}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[#223d5e]">
                      {group.items.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>

              {/* Co-curricular chronicle anchored by whisper-thin hairlines */}
              <div className="mt-7 border-t border-[#2b6cb0]/18 pt-5">
                <h3 className="font-display text-2xl font-semibold text-[#132640]">
                  Achievements & beyond code
                </h3>
                <div className="mt-3.5 space-y-3.5">
                  {CO_CURRICULAR_DATA.map((item) => (
                    <div
                      key={item.title}
                      className="pb-3.5 border-b border-[#2b6cb0]/14 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="text-[14px] font-semibold text-[#132640]">
                          {item.title}
                        </h4>
                        <span className="text-xs text-[#466284] tabular-nums">
                          {item.period}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#1f5590] mt-0.5">
                        {item.organization}
                      </p>
                      <p className="mt-1 text-[13px] leading-snug text-[#2d4868]">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stage 5: Flight — Open-Sky Correspondence */}
        <ContactSection />
      </main>

      {/* Frameless Floating Silk Scroll Timeline */}
      <BottomDock
        activeStage={activeStage}
        onSelectStage={scrollToStage}
        onScrub={handleScrub}
        scrubberHandleRef={scrubberHandleRef}
      />

    </div>
  );
}
