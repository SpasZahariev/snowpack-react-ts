import { BookOpen, Code, Github, LucideIcon } from 'lucide-react';
import Flow from '../Flow/Flow';
import EmblaCarousel from '../common/EmblaCarousel/EmblaCarousel';
import { FeaturedProject, Project } from '../../content/projects';

/** Makes each card linkable, e.g. /#yearly-spend */
const toId = (name: string) => name.toLowerCase().replace(/ /g, '-');

function ProjectLink({
  icon: Icon,
  href,
  children,
  ...props
}: {
  icon: LucideIcon;
  href: string;
  children: string;
  'aria-label'?: string;
}) {
  const isExternal = href.startsWith('http');
  return (
    <a
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      className="inline-flex items-center gap-2 py-2.5 text-pink md:py-1 underline-offset-4 hover:underline"
      {...props}
    >
      <Icon size={16} aria-hidden />
      {children}
    </a>
  );
}

function Heading({ name, tagline }: { name: string; tagline: string }) {
  return (
    <>
      <h3 className="m-0 text-xl font-bold text-text">
        <a
          href={`#${toId(name)}`}
          className="text-inherit no-underline hover:text-pink"
        >
          {name}
        </a>
      </h3>
      <p className="mt-1 mb-0 font-mono text-sm text-mauve">{tagline}</p>
    </>
  );
}

export function Technologies({ names }: { names: string[] }) {
  return (
    <p className="m-0 font-mono text-[0.8rem] leading-relaxed text-subtext0">
      {names.join(' / ')}
    </p>
  );
}

export function FeaturedProjectCard({ project }: { project: FeaturedProject }) {
  const { name, code, relatedPost } = project;

  return (
    <article
      id={toId(name)}
      className="overflow-hidden rounded-xl border border-surface0 bg-mantle"
    >
      <div className="border-b border-surface0 bg-crust px-4 py-4 md:px-6">
        <Heading name={name} tagline={project.tagline} />
        <p className="mt-3 mb-0 max-w-3xl text-[1rem] leading-relaxed text-subtext1">
          {project.summary}
        </p>
        <div className="mt-4">
          <Flow steps={project.flow} />
        </div>
      </div>

      <div className="grid gap-6 p-4 md:p-6 lg:grid-cols-[3fr_2fr] lg:gap-8">
        <EmblaCarousel
          slides={project.slides}
          label={`${name} screenshots`}
          sizes="(min-width: 1024px) 640px, calc(100vw - 5rem)"
        />

        <div className="flex min-w-0 flex-col">
          <p className="m-0 mb-5 border-l-2 border-mauve/50 pl-4 text-[1rem] leading-relaxed text-subtext1">
            {project.detail}
          </p>
          <Technologies names={project.technologies} />
          <div className="mt-auto flex flex-wrap gap-x-6 gap-y-1 pt-3 text-sm font-semibold">
            <ProjectLink
              icon={Github}
              href={project.source}
              aria-label={`${name} repository on GitHub`}
            >
              Repository
            </ProjectLink>
            <ProjectLink icon={Code} href={code.url}>
              {code.label}
            </ProjectLink>
            {relatedPost && (
              <ProjectLink icon={BookOpen} href={`blog/${relatedPost.slug}/`}>
                {relatedPost.label}
              </ProjectLink>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** On phones this is a compact row, without the gallery. */
export function ProjectCard({ project }: { project: Project }) {
  const { name } = project;

  return (
    <article
      id={toId(name)}
      className="flex flex-col border-t border-surface0 py-4 md:rounded-xl md:border md:bg-mantle md:p-6"
    >
      <div className="mb-5 hidden md:block">
        <EmblaCarousel
          slides={project.slides}
          label={`${name} screenshots`}
          sizes="500px"
        />
      </div>
      <Heading name={name} tagline={project.tagline} />
      <p className="mt-3 mb-2 text-[1rem] leading-relaxed text-subtext1 md:mb-4">
        {project.summary}
      </p>
      <Technologies names={project.technologies} />
      <div className="mt-auto text-sm font-semibold md:pt-3">
        <ProjectLink
          icon={Github}
          href={project.source}
          aria-label={`${name} repository on GitHub`}
        >
          Repository
        </ProjectLink>
      </div>
    </article>
  );
}
