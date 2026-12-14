"use client";
import type { Project } from "@/content/projects";
import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";

export const STATUS_LABEL: Record<Project["status"], string> = {
  shipped: "Shipped",
  deployed: "Deployed",
  "in-progress": "In progress",
  "early-stage": "Early stage",
};

export function ProjectOverlay({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  // A native modal: the browser moves focus in, keeps it there, closes on
  // Escape, hands focus back, and draws it above the floating burger.
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const close = () => ref.current?.close();

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click only; Escape is native
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-labelledby="project-title"
      className="dialog-in fixed inset-2 m-0 hidden h-auto max-h-none w-auto max-w-none flex-col border-[3px] border-border bg-background text-text backdrop:bg-background/85 open:flex sm:inset-6"
    >
      {/* Close button row — never scrolls, always tappable */}
      <div className="rule-b flex shrink-0 justify-end p-2">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="inline-flex h-11 w-11 items-center justify-center border-[3px] border-border text-text hover:bg-surface-2"
        >
          <X size={18} />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        <article className="mx-auto max-w-4xl space-y-8 p-5 sm:p-8 md:p-12">
          <div className="relative aspect-[16/9] w-full overflow-hidden border-[3px] border-border bg-surface-2">
            {project.image && (
              <Image
                src={project.image}
                alt={project.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 900px"
              />
            )}
          </div>
          <header className="space-y-3">
            <div className="t-mono-label text-text-muted">
              {STATUS_LABEL[project.status]}
              {project.client ? ` · ${project.client}` : ""}
            </div>
            <h3 id="project-title" className="t-display-m text-text">
              {project.title}
            </h3>
            <p className="t-body-l text-text-muted">{project.description}</p>
          </header>
          <section className="space-y-3">
            <div className="t-mono-label text-text-muted">Stack</div>
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <li key={s} className="tag-hard">
                  {s}
                </li>
              ))}
            </ul>
          </section>
          {project.metrics && (
            <section className="grid grid-cols-2 rule-t gap-4 pt-6 md:grid-cols-4 font-mono">
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <div className="t-mono-label text-text-muted">{m.label}</div>
                  <div className="mt-2 text-xl text-text tabular-nums">{m.value}</div>
                </div>
              ))}
            </section>
          )}
          {(project.links?.live || project.links?.github) && (
            <section className="flex flex-wrap gap-3 pb-2">
              {project.links?.live && (
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-hard is-primary"
                >
                  Visit live
                </a>
              )}
              {project.links?.github && (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-hard"
                >
                  GitHub
                </a>
              )}
            </section>
          )}
        </article>
      </div>
    </dialog>
  );
}
