import { useState, ReactNode } from 'react';
import Footer from '../../components/Footer/Footer';
import NavBar from '../../components/navbar/navbar';
import FadeInSection from '../../components/common/FadeInSection/fadeInSection';
import ParticlesBackground from '../../components/ParticlesBackground/ParticlesBackground';
import {
  FeaturedProjectCard,
  ProjectCard,
  Technologies,
} from '../../components/ProjectCard/ProjectCard';
import SystemsPanel from '../../components/SystemsPanel/SystemsPanel';
import PostList from '../blog/PostList';
import { Button, IconLink } from '../../components/ui';
import { PostSummary } from '../../content/blog/parsePost';
import {
  CERTIFICATIONS,
  EDUCATION,
  Job,
  JOBS,
  LINKS,
  SKILLS,
} from '../../content/profile';
import { FEATURED_PROJECTS, MORE_PROJECTS } from '../../content/projects';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Download,
  ExternalLink,
  Github,
  GraduationCap,
  Linkedin,
  LucideIcon,
  Mail,
  MapPin,
  Phone,
  Star,
  Wrench,
} from 'lucide-react';

const inlineLinkClasses =
  'text-mauve underline decoration-mauve/50 underline-offset-4 hover:text-pink transition-colors duration-200';

function Section({
  id,
  icon: Icon,
  title,
  className = '',
  children,
}: {
  id?: string;
  icon: LucideIcon;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`py-12 ${className}`}>
      <FadeInSection>
        <h2 className="mt-0 mb-6 flex items-center gap-3 text-2xl font-bold text-text">
          <Icon size={24} className="text-pink" aria-hidden />
          {title}
        </h2>
        {children}
      </FadeInSection>
    </section>
  );
}

function ExperienceList({ jobs }: { jobs: Job[] }) {
  return (
    <ol className="m-0 list-none p-0">
      {jobs.map(({ company, role, period, stack, achievements }) => (
        <li
          key={`${company}-${role}`}
          className="grid gap-x-8 gap-y-1 border-t border-surface0 py-6 md:grid-cols-[12rem_1fr]"
        >
          <p className="m-0 pt-1 font-mono text-sm text-subtext0">{period}</p>
          <div>
            <h3 className="m-0 text-lg font-semibold text-text">{role}</h3>
            <p className="m-0 text-[1rem] text-mauve">{company}</p>
            <ul className="mt-3 mb-0 max-w-3xl list-disc space-y-2 pl-5 text-[1rem] leading-relaxed text-subtext1 marker:text-surface2">
              {achievements.map(({ result, how }) => (
                <li key={result}>
                  <strong className="font-semibold text-text">{result}</strong>{' '}
                  {how}
                </li>
              ))}
            </ul>
            <div className="mt-3">
              <Technologies names={stack} />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Portrait({ isWinking }: { isWinking: boolean }) {
  return (
    <div className="relative shrink-0 select-none">
      <img
        src="images/me/head-320.webp"
        alt="Spas Zahariev"
        width={128}
        height={128}
        fetchPriority="high"
        className={`h-20 w-20 rounded-full object-cover shadow-lg transition-all duration-300 md:h-32 md:w-32 ${
          isWinking
            ? 'border-[4px] border-pink shadow-[0_0_30px_rgba(245,189,230,0.6)] motion-safe:animate-glitch'
            : 'border-[3px] border-mauve'
        }`}
      />
      <svg
        viewBox="0 0 100 30"
        className={`absolute -top-0.5 left-1/2 w-16 -translate-x-1/2 pointer-events-none ${
          isWinking ? 'animate-crown-flash' : 'opacity-0'
        }`}
        fill="none"
        aria-hidden
      >
        <path
          d="M15 28 L25 8 L38 20 L50 2 L62 20 L75 8 L85 28"
          stroke="#f5bde6"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="15"
          y1="28"
          x2="85"
          y2="28"
          stroke="#f5bde6"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function Hero() {
  const [isWinking, setIsWinking] = useState(false);
  const highlight = `transition-all duration-500 rounded-sm ${
    isWinking ? 'bg-pink/25 text-pink' : ''
  }`;

  return (
    <section
      id="about"
      className="grid items-center gap-8 pt-18 pb-12 lg:grid-cols-[1fr_24rem] lg:gap-14 lg:pt-32"
    >
      <div>
        <div
          className="mb-4 flex w-fit items-center gap-5 md:mb-6"
          onMouseEnter={() => setIsWinking(true)}
          onMouseLeave={() => setIsWinking(false)}
        >
          <Portrait isWinking={isWinking} />
          <p className="m-0 flex items-center gap-1.5 text-[1rem] text-subtext0">
            <MapPin size={18} className="text-pink" aria-hidden />
            Zurich, Switzerland
          </p>
        </div>

        <h1 className="m-0 text-4xl font-bold tracking-tight text-text md:text-5xl">
          Spas Zahariev
        </h1>
        <p className="mt-2 mb-4 font-mono text-[1.05rem] text-pink md:text-xl">
          Software Engineer Lead,{' '}
          <span className="whitespace-nowrap">Java & Python</span>
        </p>
        <p className="m-0 max-w-2xl leading-relaxed text-subtext1">
          I build and lead backend and data systems, with{' '}
          <span className={highlight}>7+ years</span> across fintech and
          large-scale consulting. Currently at{' '}
          <a
            href="https://www.epam.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={inlineLinkClasses}
          >
            EPAM Systems
          </a>
          .
        </p>
        <p className="mt-4 mb-0 max-w-2xl leading-relaxed text-subtext1">
          Backend developer by day (
          <a
            href="https://grugbrain.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className={inlineLinkClasses}
          >
            the grug-brained kind
          </a>
          ), <span className={highlight}>fullstack</span> tinkerer by night
          <span className="hidden sm:inline">
            , usually halfway through building something I thought of in the
            shower
          </span>
          .
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            href="resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="gap-2"
          >
            <Download size={18} aria-hidden />
            Resume
          </Button>
          <Button variant="outline" href="#projects">
            See my work
          </Button>
          <div className="flex">
            <IconLink href={LINKS.github} target="_blank" label="GitHub">
              <Github size={22} aria-hidden />
            </IconLink>
            <IconLink href={LINKS.linkedin} target="_blank" label="LinkedIn">
              <Linkedin size={22} aria-hidden />
            </IconLink>
            <IconLink href={LINKS.email} label="Email">
              <Mail size={22} aria-hidden />
            </IconLink>
            <IconLink href={LINKS.phone} label="Phone">
              <Phone size={22} aria-hidden />
            </IconLink>
          </div>
        </div>
      </div>

      <SystemsPanel />
    </section>
  );
}

function App({ posts }: { posts: PostSummary[] }) {
  return (
    <div>
      <NavBar />
      <ParticlesBackground />

      <main id="main" className="mx-auto max-w-5xl px-5 md:px-10 xl:px-0">
        <Hero />

        <Section id="experience" icon={Briefcase} title="Experience">
          <ExperienceList jobs={JOBS} />
        </Section>

        <Section
          id="projects"
          icon={Star}
          title="Featured Projects"
          className="band"
        >
          <p className="-mt-2 mb-6 max-w-2xl text-[1rem] text-subtext1">
            Java and Python are the day job. Side projects are where I try other
            stacks.
          </p>
          <div className="grid gap-6">
            {FEATURED_PROJECTS.map((project) => (
              <FeaturedProjectCard key={project.name} project={project} />
            ))}
          </div>

          <h2 className="mt-14 mb-6 text-xl font-bold text-text">
            Earlier projects
          </h2>
          <div className="grid md:grid-cols-2 md:gap-6">
            {MORE_PROJECTS.map((project) => (
              <ProjectCard key={project.name} project={project} />
            ))}
          </div>
          <a
            href={`${LINKS.github}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 py-1 font-semibold text-pink underline-offset-4 hover:underline"
          >
            All repositories on GitHub
            <ArrowRight size={18} aria-hidden />
          </a>
        </Section>

        <Section id="writing" icon={BookOpen} title="Latest Posts">
          <PostList root="" posts={posts} headingLevel="h3" />
          <a
            href="blog/"
            className="mt-4 inline-flex items-center gap-2 py-1 font-semibold text-pink underline-offset-4 hover:underline"
          >
            All posts
            <ArrowRight size={18} aria-hidden />
          </a>
        </Section>

        <Section id="skills" icon={Wrench} title="Skills">
          <dl className="m-0">
            {SKILLS.map(({ area, core, also, proof }) => (
              <div
                key={area}
                className="grid gap-x-8 gap-y-2 border-t border-surface0 py-5 md:grid-cols-[12rem_1fr]"
              >
                <dt className="font-mono text-sm text-mauve md:pt-1">{area}</dt>
                <dd className="m-0">
                  <p className="m-0 text-lg font-semibold text-text">
                    {core.join(', ')}
                  </p>
                  <p className="mt-1 mb-0 text-[1rem] text-subtext0">
                    Also: {also}
                  </p>
                  {proof && (
                    <p className="mt-1 mb-0 text-[1rem] text-subtext1">
                      {proof}
                    </p>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Section>

        <div className="grid lg:grid-cols-2 lg:gap-14">
          <Section icon={Award} title="Certifications">
            <ul className="m-0 list-none p-0">
              {CERTIFICATIONS.map(({ name, date, url }) => (
                <li key={name} className="border-t border-surface0">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-baseline justify-between gap-4 py-3 text-[1rem] no-underline"
                  >
                    <span className="font-semibold text-text transition-colors duration-200 group-hover:text-pink">
                      {name}
                    </span>
                    <span className="flex shrink-0 items-center gap-2 font-mono text-sm text-subtext0">
                      {date}
                      <ExternalLink
                        size={14}
                        className="text-pink"
                        role="img"
                        aria-label="Verify"
                      />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Section>

          <Section icon={GraduationCap} title="Education">
            <ul className="m-0 list-none p-0">
              {EDUCATION.map(({ school, award, period, note }) => (
                <li key={school} className="border-t border-surface0 py-4">
                  <h3 className="m-0 text-[1rem] font-semibold text-text">
                    {award}
                  </h3>
                  <p className="m-0 text-[1rem] text-mauve">{school}</p>
                  <p className="m-0 font-mono text-sm text-subtext0">
                    {period}
                  </p>
                  {note && (
                    <p className="mt-2 mb-0 text-[1rem] text-subtext1">
                      {note}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <section
          id="contact"
          className="my-12 rounded-xl border border-surface0 bg-mantle px-6 py-12 text-center"
        >
          <h2 className="mt-0 mb-4 text-3xl font-bold text-text">
            Let's Connect
          </h2>
          <p className="mx-auto mt-0 mb-8 max-w-xl leading-relaxed text-subtext1">
            I'm based in Zurich (CET/CEST). Whether you have a question, an
            opportunity, or just want to say hi, my inbox is always open!
          </p>
          <p className="-mt-4 mb-8 font-mono text-[1rem] text-text select-all">
            {LINKS.email.replace('mailto:', '')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="primary" href={LINKS.email} className="gap-2">
              <Mail size={18} aria-hidden />
              Say Hello
            </Button>
            <Button
              variant="outline"
              href={LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="gap-2"
            >
              <Linkedin size={18} aria-hidden />
              LinkedIn Profile
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default App;
