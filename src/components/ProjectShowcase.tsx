import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import ProjectModal from './ProjectModal';
import type { ProjectItem } from '../data/portfolio';

interface ProjectShowcaseProps {
  projects: ProjectItem[];
}

export default function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  if (projects.length === 0) return null;

  const project = projects[activeIndex % projects.length];
  const move = (direction: number) => {
    setActiveIndex((index) => (index + direction + projects.length) % projects.length);
  };

  return (
    <div className="mt-8 max-w-[920px]">
      <div
        className="relative"
        style={{ height: 420 }}
        role="group"
        aria-label="Project carousel"
        aria-roledescription="carousel"
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[67%] h-[64%] w-[76%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-dashed border-[#2b6cb0]/24"
        />
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[67%] h-[50%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-[#2b6cb0]/10"
        />

        {projects.map((item, index) => {
          const offset = (index - activeIndex + projects.length) % projects.length;
          const angle = -Math.PI / 2 + offset * ((Math.PI * 2) / projects.length);
          const left = 50 + Math.cos(angle) * 35;
          const top = 67 + Math.sin(angle) * 32;
          const selected = index === activeIndex;
          const size = selected ? 'min(58vw, 264px)' : 'min(30vw, 150px)';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveIndex(index);
                setSelectedProject(item);
              }}
              aria-label={`Open ${item.title} project details`}
              aria-haspopup="dialog"
              aria-pressed={selected}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[5px] bg-[#e6eff8] p-1 shadow-[0_20px_50px_-24px_rgba(19,38,64,0.5)] transition-all duration-500 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2b6cb0] ${
                selected
                  ? 'border-white'
                  : 'border-white/65 opacity-80 hover:opacity-100'
              }`}
              style={{
                left: `${left}%`,
                top: `${top}%`,
                width: size,
                height: size,
                zIndex: selected ? 20 : 10,
              }}
            >
              <span className="relative block h-full w-full overflow-hidden rounded-full">
                <img
                  src={item.previewImage}
                  alt=""
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
                    selected ? 'scale-100' : 'scale-110'
                  }`}
                />
                <span className="absolute inset-x-0 bottom-0 flex flex-col items-center bg-gradient-to-t from-[#132640]/85 via-[#132640]/25 to-transparent px-2 pb-[12%] pt-[28%] text-center text-white transition-opacity duration-200 group-hover:opacity-0 group-focus-visible:opacity-0">
                  <span className="text-[9px] font-medium uppercase tracking-[0.12em] sm:text-[10px]">
                    {item.category}
                  </span>
                  <span
                    className={`mt-0.5 font-display font-semibold leading-tight ${
                      selected ? 'text-lg sm:text-xl' : 'text-xs sm:text-sm'
                    }`}
                  >
                    {item.title}
                  </span>
                </span>
                <span className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-[#132640]/75 px-5 text-center text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="font-display text-lg font-semibold sm:text-xl">
                    {selected ? 'View project details' : `Open ${item.title}`}
                  </span>
                  <span className="mt-1 text-[11px] text-white/85">
                    {item.summary}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="-mt-1 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Rotate to previous project"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2b6cb0]/20 bg-white/55 text-[#1f5590] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b6cb0]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span aria-live="polite" className="min-w-16 text-center text-xs tabular-nums text-[#55708f]">
          {project.index} / {String(projects.length).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Rotate to next project"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2b6cb0]/20 bg-white/55 text-[#1f5590] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b6cb0]"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
