import React from 'react';
import { PortfolioTemplateProps, parseTechStack } from './types';

export default function PortfolioCreative({
  name,
  title,
  bio,
  techStack,
  projects,
  subdomain,
  avatarUrl,
  contact,
  experience,
  appearance,
}: PortfolioTemplateProps) {
  const stack = parseTechStack(techStack);
  const visibleProjects = (projects ?? []).filter((project) => project.title);
  const visibleExperience = (experience ?? []).filter(
    (item) => item.company || item.role
  );

  const isDark = appearance?.themeMode === 'dark';
  const accent = appearance?.accentColor || '#ff4d00';
  const isMulti = appearance?.layout === 'multi';

  const animation = appearance?.animation || 'none';
  const gradientEnabled = appearance?.gradientEnabled === true;
  const gradientStart = appearance?.gradientStart || '#1e293b';
  const gradientEnd = appearance?.gradientEnd || '#0f172a';
  const rawGlass = Number(appearance?.glassIntensity ?? 0);
  const glassIntensity = Number.isFinite(rawGlass)
    ? Math.min(100, Math.max(0, rawGlass))
    : 0;

  const animationStyle =
    animation === 'fade'
      ? { animation: 'portfolio-fade-in 0.9s ease-out both' }
      : animation === 'slide-up'
        ? { animation: 'portfolio-slide-up 0.9s ease-out both' }
        : animation === 'glow-pulse'
          ? { animation: 'portfolio-glow-pulse 2.4s ease-in-out infinite' }
          : undefined;

  const rootStyle = {
    ...(gradientEnabled
      ? { backgroundImage: `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})` }
      : {}),
    ...animationStyle,
  };

  const glassStyle =
    glassIntensity > 0
      ? {
          backdropFilter: `blur(${glassIntensity / 5}px)`,
          WebkitBackdropFilter: `blur(${glassIntensity / 5}px)`,
          backgroundColor: isDark
            ? `rgba(23, 20, 18, ${0.15 + (glassIntensity / 100) * 0.45})`
            : `rgba(255, 247, 237, ${0.15 + (glassIntensity / 100) * 0.6})`,
        }
      : undefined;

  const foreground = isDark ? '#fff7ed' : '#171412';
  const mutedColor = isDark ? 'rgba(255,247,237,0.5)' : 'rgba(23,20,18,0.5)';
  const bodyColor = isDark ? 'rgba(255,247,237,0.75)' : 'rgba(23,20,18,0.75)';

  const contactLinks: { label: string; href: string }[] = [
    ...(contact?.email ? [{ label: 'Email', href: `mailto:${contact.email}` }] : []),
    ...(contact?.linkedin ? [{ label: 'LinkedIn', href: contact.linkedin }] : []),
    ...(contact?.github ? [{ label: 'GitHub', href: contact.github }] : []),
    ...(contact?.twitter ? [{ label: 'Twitter', href: contact.twitter }] : []),
  ];

  return (
    <div
      className={`min-h-screen w-full ${isDark ? 'bg-[#171412] text-[#fff7ed]' : 'bg-[#fff7ed] text-[#171412]'}`}
      style={rootStyle}
    >
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: accent }}
        />
        <div className="pointer-events-none absolute -left-32 top-1/2 h-96 w-96 rounded-full bg-[#7c3aed] opacity-10 blur-3xl" />

        <div
          className={`relative mx-auto px-6 py-16 sm:px-10 md:py-24 ${
            isMulti ? 'max-w-6xl' : 'max-w-5xl'
          }`}
          style={glassStyle}
        >
          <header className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white"
                style={{ backgroundColor: accent }}
              >
                Portfolio
              </span>
              {subdomain && (
                <span
                  className="rounded-full border px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ borderColor: `${foreground}33`, color: mutedColor }}
                >
                  {subdomain}.devcraft.com
                </span>
              )}
            </div>

            <div className="flex items-center gap-5">
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt={`${name} avatar`}
                  className="w-20 h-20 rounded-full object-cover border-2 shrink-0"
                  style={{ borderColor: accent }}
                />
              )}
              <div>
                <h1 className="text-5xl font-black uppercase leading-[0.9] tracking-tight sm:text-7xl md:text-8xl">
                  {name || 'Your Name'}
                </h1>
                {title && (
                  <p className="mt-3 max-w-2xl text-xl font-semibold sm:text-2xl" style={{ color: accent }}>
                    {title}
                  </p>
                )}
              </div>
            </div>

            {contactLinks.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {contactLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] transition-opacity hover:opacity-70"
                    style={{ borderColor: `${foreground}33`, color: foreground }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </header>

          {bio && (
            <section
              className="mt-14 grid gap-6 border-t-2 pt-8 md:grid-cols-[180px_1fr]"
              style={{ borderColor: foreground }}
            >
              <h2
                className="text-xs font-black uppercase tracking-[0.3em]"
                style={{ color: mutedColor }}
              >
                About Me
              </h2>
              <p
                className="max-w-3xl whitespace-pre-line text-lg font-medium leading-8 sm:text-xl"
                style={{ color: bodyColor }}
              >
                {bio}
              </p>
            </section>
          )}

          {stack.length > 0 && (
            <section
              className="mt-12 grid gap-6 border-t-2 pt-8 md:grid-cols-[180px_1fr]"
              style={{ borderColor: foreground }}
            >
              <h2
                className="text-xs font-black uppercase tracking-[0.3em]"
                style={{ color: mutedColor }}
              >
                Toolkit
              </h2>
              <div className="flex flex-wrap gap-2">
                {stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full px-4 py-2 text-sm font-bold"
                    style={{ backgroundColor: foreground, color: isDark ? '#171412' : '#fff7ed' }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}

          {visibleExperience.length > 0 && (
            <section
              className="mt-12 grid gap-6 border-t-2 pt-8 md:grid-cols-[180px_1fr]"
              style={{ borderColor: foreground }}
            >
              <h2
                className="text-xs font-black uppercase tracking-[0.3em]"
                style={{ color: mutedColor }}
              >
                Experience
              </h2>
              <div className="space-y-6">
                {visibleExperience.map((item, index) => (
                  <article key={item.id || index}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-xl font-black uppercase tracking-tight sm:text-2xl">
                        {item.role || 'Role'}
                      </h3>
                      {item.dates && (
                        <span
                          className="text-xs font-bold uppercase tracking-[0.2em]"
                          style={{ color: mutedColor }}
                        >
                          {item.dates}
                        </span>
                      )}
                    </div>
                    {item.company && (
                      <p className="mt-1 text-sm font-bold uppercase tracking-[0.15em]" style={{ color: accent }}>
                        {item.company}
                      </p>
                    )}
                    {item.bullets && (
                      <p className="mt-3 max-w-2xl text-base leading-7" style={{ color: bodyColor }}>
                        {item.bullets}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {visibleProjects.length > 0 && (
            <section className="mt-16">
              <div
                className="flex items-end justify-between border-b-2 pb-4"
                style={{ borderColor: foreground }}
              >
                <h2
                  className="text-xs font-black uppercase tracking-[0.3em]"
                  style={{ color: mutedColor }}
                >
                  Featured Work
                </h2>
                <span
                  className="text-xs font-bold uppercase tracking-[0.2em]"
                  style={{ color: mutedColor }}
                >
                  {String(visibleProjects.length).padStart(2, '0')} Projects
                </span>
              </div>

              <div
                className={
                  isMulti
                    ? 'mt-2 grid gap-x-8 sm:grid-cols-2'
                    : 'divide-y-2'
                }
                style={isMulti ? undefined : { borderColor: `${foreground}1a` }}
              >
                {visibleProjects.map((project, index) => (
                  <article
                    key={project.id || project.title || index}
                    className={`group grid gap-4 py-8 ${
                      isMulti ? '' : 'md:grid-cols-[80px_1fr_auto] md:items-start'
                    }`}
                  >
                    <span className="text-3xl font-black" style={{ color: accent }}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div>
                      {project.imageUrl && (
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          className="mb-4 h-40 w-full rounded-xl object-cover border"
                          style={{ borderColor: `${foreground}33` }}
                        />
                      )}
                      <h3 className="text-2xl font-black uppercase tracking-tight sm:text-3xl">
                        {project.title}
                      </h3>
                      {(project.techStack || project.languages) && (
                        <p className="mt-1 text-xs font-bold uppercase tracking-[0.2em]" style={{ color: accent }}>
                          {project.techStack || project.languages}
                        </p>
                      )}
                      {project.description && (
                        <p className="mt-3 max-w-2xl text-base leading-7" style={{ color: bodyColor }}>
                          {project.description}
                        </p>
                      )}
                    </div>
                    {(project.liveUrl || project.repoUrl) && (
                      <div className="flex gap-3 md:flex-col md:items-end">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full px-5 py-2 text-xs font-black uppercase tracking-[0.15em] text-white transition-transform hover:-translate-y-0.5"
                            style={{ backgroundColor: accent }}
                          >
                            Visit
                          </a>
                        )}
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full border-2 px-5 py-2 text-xs font-black uppercase tracking-[0.15em] transition-opacity hover:opacity-70"
                            style={{ borderColor: foreground }}
                          >
                            Code
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          <footer
            className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t-2 pt-6 text-xs font-bold uppercase tracking-[0.2em]"
            style={{ borderColor: foreground, color: mutedColor }}
          >
            <span>Built with DevCraft</span>
            {subdomain && <span>{subdomain}.devcraft.com</span>}
          </footer>
        </div>
      </div>
    </div>
  );
}
