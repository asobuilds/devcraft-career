import React from 'react';
import { PortfolioTemplateProps, parseTechStack } from './types';

export default function PortfolioMinimal({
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
  const accent = appearance?.accentColor || '#f97316';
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
            ? `rgba(15, 23, 42, ${0.15 + (glassIntensity / 100) * 0.35})`
            : `rgba(255, 255, 255, ${0.15 + (glassIntensity / 100) * 0.5})`,
        }
      : undefined;

  const contactLinks: { label: string; href: string }[] = [
    ...(contact?.email ? [{ label: 'Email', href: `mailto:${contact.email}` }] : []),
    ...(contact?.linkedin ? [{ label: 'LinkedIn', href: contact.linkedin }] : []),
    ...(contact?.github ? [{ label: 'GitHub', href: contact.github }] : []),
    ...(contact?.twitter ? [{ label: 'Twitter', href: contact.twitter }] : []),
  ];

  const borderClass = isDark ? 'border-neutral-800' : 'border-neutral-200';
  const mutedClass = isDark ? 'text-neutral-500' : 'text-neutral-400';
  const bodyClass = isDark ? 'text-neutral-400' : 'text-neutral-600';
  const strongClass = isDark ? 'text-neutral-100' : 'text-neutral-900';

  return (
    <div
      className={`min-h-screen w-full ${
        isDark ? 'bg-neutral-950 text-neutral-100' : 'bg-white text-neutral-900'
      }`}
      style={rootStyle}
    >
      <div
        className={`mx-auto px-6 py-16 sm:px-10 md:py-24 ${
          isMulti ? 'max-w-5xl' : 'max-w-3xl'
        }`}
        style={glassStyle}
      >
        <header className={`border-b pb-10 ${borderClass}`}>
          <div className="flex items-center gap-4 mb-6">
            {avatarUrl && (
              <img
                src={avatarUrl}
                alt={`${name} avatar`}
                className="w-16 h-16 rounded-full object-cover border-2"
                style={{ borderColor: accent }}
              />
            )}
            <div>
              <p className={`text-[11px] font-medium uppercase tracking-[0.3em] ${mutedClass}`}>
                {subdomain ? `${subdomain}.devcraft.com` : 'Portfolio'}
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
                {name || 'Your Name'}
              </h1>
              {title && (
                <p className={`mt-3 text-base ${mutedClass}`}>{title}</p>
              )}
            </div>
          </div>

          {contactLinks.length > 0 && (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {contactLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium underline-offset-4 transition-opacity hover:opacity-70"
                  style={{ color: accent }}
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </header>

        {bio && (
          <section className={`border-b py-10 ${borderClass}`}>
            <h2 className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${mutedClass}`}>
              About
            </h2>
            <p className={`mt-4 whitespace-pre-line text-base leading-8 ${bodyClass}`}>
              {bio}
            </p>
          </section>
        )}

        {stack.length > 0 && (
          <section className={`border-b py-10 ${borderClass}`}>
            <h2 className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${mutedClass}`}>
              Skills
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {stack.map((tech) => (
                <li
                  key={tech}
                  className={`text-sm ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}
                >
                  {tech}
                </li>
              ))}
            </ul>
          </section>
        )}

        {visibleExperience.length > 0 && (
          <section className={`border-b py-10 ${borderClass}`}>
            <h2 className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${mutedClass}`}>
              Experience
            </h2>
            <div className="mt-6 space-y-6">
              {visibleExperience.map((item, index) => (
                <article key={item.id || index}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className={`text-lg font-medium ${strongClass}`}>
                      {item.role || 'Role'}
                    </h3>
                    {item.dates && (
                      <span className={`text-xs uppercase tracking-wider ${mutedClass}`}>
                        {item.dates}
                      </span>
                    )}
                  </div>
                  {item.company && (
                    <p className="mt-1 text-sm font-medium" style={{ color: accent }}>
                      {item.company}
                    </p>
                  )}
                  {item.bullets && (
                    <p className={`mt-2 whitespace-pre-line text-sm leading-7 ${bodyClass}`}>
                      {item.bullets}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {visibleProjects.length > 0 && (
          <section className="py-10">
            <h2 className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${mutedClass}`}>
              Selected Work
            </h2>
            <div className={`mt-6 ${isMulti ? 'grid gap-8 sm:grid-cols-2' : 'space-y-8'}`}>
              {visibleProjects.map((project, index) => (
                <article
                  key={project.id || project.title || index}
                  className="group"
                >
                  {project.imageUrl && (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className={`mb-4 h-40 w-full rounded-xl object-cover border ${
                        isDark ? 'border-neutral-800' : 'border-neutral-200'
                      }`}
                    />
                  )}
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className={`text-xl font-medium ${strongClass}`}>
                      {project.title}
                    </h3>
                    {(project.techStack || project.languages) && (
                      <span className={`text-xs uppercase tracking-wider ${mutedClass}`}>
                        {project.techStack || project.languages}
                      </span>
                    )}
                  </div>
                  {project.description && (
                    <p className={`mt-2 text-sm leading-7 ${bodyClass}`}>
                      {project.description}
                    </p>
                  )}
                  {(project.liveUrl || project.repoUrl) && (
                    <div className="mt-3 flex gap-5 text-xs font-medium">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-4 transition-opacity hover:opacity-70"
                          style={{ color: accent }}
                        >
                          Live site
                        </a>
                      )}
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-4 transition-opacity hover:opacity-70"
                          style={{ color: accent }}
                        >
                          Source code
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        <footer className={`border-t pt-6 text-xs ${borderClass} ${mutedClass}`}>
          Built with DevCraft
        </footer>
      </div>
    </div>
  );
}
