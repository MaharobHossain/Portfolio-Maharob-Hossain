import { ExternalLink, Github } from 'lucide-react';
import { Project } from '../types';
import { Modal } from './ui/Modal';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  return (
    <Modal
      isOpen={Boolean(project)}
      onClose={onClose}
      title={project?.title}
      maxWidthClass="max-w-3xl"
      dark
    >
      {project && (
        <div className="space-y-6">
          {project.cover_image && (
            <div className="overflow-hidden rounded-xl border border-[#26262C] bg-[#0e0e12]">
              <img
                src={project.cover_image}
                alt={project.title}
                className="max-h-80 w-full object-cover"
              />
            </div>
          )}

          <div className="space-y-3">
            <p className="text-base font-medium text-white">
              {project.short_description}
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-300 sm:text-base">
              {project.full_description}
            </p>
          </div>

          {project.technologies.length > 0 && (
            <div>
              <p className="mb-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#ff5a1f]">
                Technologies Used
              </p>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[#26262C] bg-[#0e0e12] px-3 py-1 font-mono text-xs text-neutral-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {project.gallery_images && project.gallery_images.length > 0 && (
            <div>
              <p className="mb-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#ff5a1f]">
                Gallery
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {project.gallery_images.map((img, index) => (
                  <figure
                    key={`${img.image_url}-${index}`}
                    className="overflow-hidden rounded-xl border border-[#26262C] bg-[#0e0e12]"
                  >
                    <img
                      src={img.image_url}
                      alt={img.caption || `${project.title} screenshot ${index + 1}`}
                      className="h-44 w-full object-cover"
                    />
                    {img.caption && (
                      <figcaption className="px-3 py-2 text-xs text-neutral-400">
                        {img.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-[#26262C] pt-5">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#2a2a33] px-5 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white hover:text-[#09090B]"
              >
                <Github className="h-4 w-4" />
                <span>View on GitHub</span>
              </a>
            )}
            {project.live_demo_url && (
              <a
                href={project.live_demo_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#ff5a1f] px-5 text-sm font-medium text-white transition-colors hover:bg-[#e14a12]"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Open Live Demo</span>
              </a>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
