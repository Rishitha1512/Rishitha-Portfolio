import { ArrowUpRight, X } from 'lucide-react';
import { useEffect } from 'react';
import type { ProjectItem } from '../data/portfolio';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      style={{ backgroundColor: 'rgba(23, 42, 69, 0.34)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="airy-panel-strong relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl p-6 sm:p-9 text-[#172a45]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#2b6cb0]/16 text-[#3b5678] transition-colors hover:bg-[#e5eff9] hover:text-[#172a45] focus-visible:outline-2 focus-visible:outline-[#2b6cb0] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center gap-2 pr-12 text-xs text-[#4c6687]">
          <span className="tabular-nums">{project.index}</span>
          <span aria-hidden="true">·</span>
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.period}</span>
          <span aria-hidden="true">·</span>
          <span>{project.role}</span>
        </div>

        <h3
          id="project-modal-title"
          className="font-display mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#172a45]"
        >
          {project.title}
        </h3>

        <div className="mt-5 overflow-hidden rounded-xl border border-[#2b6cb0]/12 bg-[#e6eff8]">
          <img
            src={project.previewImage}
            alt={`${project.title} application preview`}
            className="max-h-64 w-full object-cover object-top"
          />
        </div>

        <p className="mt-5 text-sm font-medium leading-relaxed text-[#1f5590]">
          {project.summary}
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-[#334e6f]">
          {project.details}
        </p>

        <div className="mt-7 border-t border-[#2b6cb0]/14 pt-6">
          <h4 className="text-xs font-semibold tracking-wide text-[#4c6687]">
            Key Highlights
          </h4>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#2d4868]">
            {project.highlights.map((item, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="tabular-nums text-[#2b6cb0] shrink-0">0{idx + 1}.</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-7 border-t border-[#2b6cb0]/14 pt-6">
          <h4 className="text-xs font-semibold tracking-wide text-[#4c6687]">
            Technologies Used
          </h4>
          <p className="mt-2 text-sm text-[#334e6f]">
            {project.stack.join(' · ')}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2b6cb0] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1f5590] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b6cb0]"
            >
              Live Preview
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b6cb0]/24 px-5 py-2.5 text-sm font-medium text-[#172a45] transition-colors hover:bg-[#e5eff9] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2b6cb0]"
          >
            View Code
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
