import type { Project } from "@/content/projects";
import Image from "next/image";
import { Reveal } from "../reveal";

export function FeaturedProject({ project }: { project: Project }) {
  return (
    <Reveal
      as="article"
      className="grid max-w-full grid-cols-1 items-start gap-8 px-5 pt-5 pb-12 lg:grid-cols-[1fr_1.05fr] lg:gap-12 lg:px-10"
    >
      <div>
        <div className="font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-accent">
          Featured · {project.client ?? "Personal"}
        </div>
        <h3 className="mt-4 t-display-m text-text">{project.title}</h3>
        <p className="t-body-m mt-4 text-text-muted">{project.description}</p>

        <ul className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((s) => (
            <li key={s} className="tag-hard">
              {s}
            </li>
          ))}
        </ul>

        {project.metrics && (
          <dl className="rule-b mt-8 grid grid-cols-2 font-mono">
            {project.metrics.map((m) => (
              <div key={m.label} className="rule-t py-4 pr-4">
                <dt className="t-mono-label text-text-muted">{m.label}</dt>
                <dd className="mt-2 text-[min(1.5rem,7.5vw)] leading-none tabular-nums text-text">
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="relative aspect-[16/10] w-full border-[3px] border-border bg-surface-2">
        {project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 640px"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-xs text-text-muted">
            screenshot pending
          </div>
        )}
      </div>
    </Reveal>
  );
}
