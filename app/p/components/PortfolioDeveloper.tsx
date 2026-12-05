import React from 'react';
import { PortfolioTemplateProps, parseTechStack } from './types';

export default function PortfolioDeveloper({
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

  const isDark = appearance?.themeMode !== 'light';
  const accent = appearance?.accentColor || '#34d399';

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
            ? `rgba(15, 23, 42, ${0.15 + (glassIntensity / 100) * 0.45})`
            : `rgba(255, 255, 255, ${0.15 + (glassIntensity / 100) * 0.6})`,
        }
      : undefined;

  const contactLinks: { label: string; href: string }[] = [
    ...(contact?.email ? [{ label: 'email', href: `mailto:${contact.email}` }] : []),
    ...(contact?.linkedin ? [{ label: 'linkedin', href: contact.linkedin }] : []),
    ...(contact?.github ? [{ label: 'github', href: contact.github }] : []),
    ...(contact?.twitter ? [{ label: 'twitter', href: contact.twitter }] : []),
  ];

  const shellClass = isDark ? 'bg-[#0b1017] text-slate-200' : 'bg-slate-100 text-slate-700';
  const cardClass = isDark
    ? 'border-slate-800 bg-[#0f172a] shadow-2xl shadow-black/40'
    : 'border-slate-200 bg-white shadow-xl shadow-slate-200/70';
  const barClass = isDark ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-slate-50';
  const panelClass = isDark ? 'border-slate-800 bg-[#0b1017]' : 'border-slate-200 bg-slate-50';
  const subtleClass = isDark ? 'text-slate-500' : 'text-slate-400';
  const bodyClass = isDark ? 'text-slate-400' : 'text-slate-600';
  const strongClass = isDark ? 'text-white' : 'text-slate-900';

  return (
    <div
      className={`min-h-screen w-full px-4 py-10 sm:px-8 md:py-16 ${shellClass}`}
      style={rootStyle}
    >
      <div
        className={`mx-auto max-w-4xl overflow-hidden rounded-2xl border ${cardClass}`}
        style={glassStyle}
      >
        <div className={`flex items-center gap-2 border-b px-4 py-3 ${barClass}`}>
          <span className="h-3 w-3 rounded-full bg-red-500/80" />
          <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
          <span className={`ml-3 truncate font-mono text-xs ${subtleClass}`}>
            ~/{subdomain || 'portfolio'} — zsh
          </span>
        </div>

        <div className="space-y-12 p-6 font-mono sm:p-10">
          <header className="space-y-4">
            <div className="flex items-center gap-4">
              {avatarUrl && (
                <img
                  src={avatarUrl}
                  alt={`${name} avatar`}
                  className="w-14 h-14 rounded-full object-cover border-2 shrink-0"
                  style={{ borderColor: accent }}
                />
              )}
              <div>
                <p className={`text-xs ${subtleClass}`}>
                  <span style={{ color: accent }}>const</span> developer ={' '}
                  <span className="text-sky-300">{'{'}</span>
                </p>
                <h1 className={`pl-4 text-3xl font-bold tracking-tight sm:text-5xl ${strongClass}`}>
                  &quot;{name || 'Your Name'}&quot;
                </h1>
                {title && (
                  <p className={`pl-4 text-sm ${bodyClass}`}>
                    <span className={subtleClass}>{'// '}</span>
                    {title}
                  </p>
                )}
                <p className={`text-xs ${subtleClass}`}>
                  <span className="text-sky-300">{'}'}</span>;
                </p>
              </div>
            </div>

            {contactLinks.length > 0 && (
              <div className="flex flex-wrap gap-4 pl-1 text-xs">
                {contactLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-opacity hover:opacity-70"
                    style={{ color: accent }}
                  >
                    ./{link.label}
                  </a>
                ))}
              </div>
            )}
          </header>

          {bio && (
            <section className="space-y-3">
              <h2
                className="text-xs font-semibold uppercase tracking-[0.25em]"
                style={{ color: accent }}
              >
                {'// about.ts'}
              </h2>
              <div className={`rounded-xl border p-5 ${panelClass}`}>
                <p className={`whitespace-pre-line text-sm leading-7 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                  {bio}
                </p>
              </div>
            </section>
          )}

          {stack.length > 0 && (
            <section className="space-y-3">
              <h2
                className="text-xs font-semibold uppercase tracking-[0.25em]"
                style={{ color: accent }}
              >
                {'// stack.json'}
              </h2>
              <div className={`flex flex-wrap gap-2 rounded-xl border p-5 ${panelClass}`}>
                {stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border px-2.5 py-1 text-xs"
                    style={{
                      borderColor: `${accent}33`,
                      backgroundColor: `${accent}1a`,
                      color: accent,
                    }}
                  >
                    &quot;{tech}&quot;
                  </span>
                ))}
              </div>
            </section>
          )}

          {visibleExperience.length > 0 && (
            <section className="space-y-4">
              <h2
                className="text-xs font-semibold uppercase tracking-[0.25em]"
                style={{ color: accent }}
              >
                {'// experience.log'}
              </h2>
              <div className="space-y-3">
                {visibleExperience.map((item, index) => (
                  <article
                    key={item.id || index}
                    className={`rounded-xl border p-5 ${panelClass}`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className={`text-sm font-bold ${strongClass}`}>
                        {item.role || 'Role'}
                      </h3>
                      {item.dates && (
                        <span className={`text-[10px] ${subtleClass}`}>{item.dates}</span>
                      )}
                    </div>
                    {item.company && (
                      <p className="mt-1 text-[11px]" style={{ color: accent }}>
                        @{item.company}
                      </p>
                    )}
                    {item.bullets && (
                      <p className={`mt-3 whitespace-pre-line text-xs leading-6 ${bodyClass}`}>
                        {item.bullets}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {visibleProjects.length > 0 && (
            <section className="space-y-4">
              <h2
                className="text-xs font-semibold uppercase tracking-[0.25em]"
                style={{ color: accent }}
              >
                {'// projects/'}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {visibleProjects.map((project, index) => (
                  <article
                    key={project.id || project.title || index}
                    className={`group rounded-xl border p-5 transition-colors ${panelClass}`}
                  >
                    {project.imageUrl && (
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className={`mb-3 h-32 w-full rounded-lg object-cover border ${
                          isDark ? 'border-slate-800' : 'border-slate-200'
                        }`}
                      />
                    )}
                    <div className="flex items-center justify-between gap-3">
                      <h3 className={`text-sm font-bold ${strongClass}`}>
                        {project.title}
                      </h3>
                      <span className={`shrink-0 text-[10px] ${subtleClass}`}>
                        .tsx
                      </span>
                    </div>
                    {(project.techStack || project.languages) && (
                      <p className="mt-1 text-[10px] text-sky-300">
                        {project.techStack || project.languages}
                      </p>
                    )}
                    {project.description && (
                      <p className={`mt-3 text-xs leading-6 ${bodyClass}`}>
                        {project.description}
                      </p>
                    )}
                    {(project.liveUrl || project.repoUrl) && (
                      <div className="mt-4 flex flex-wrap gap-4 text-[11px]" style={{ color: accent }}>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transition-opacity hover:opacity-70"
                          >
                            $ open live
                          </a>
                        )}
                        {project.repoUrl && (
                          <a
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transition-opacity hover:opacity-70"
                          >
                            $ git clone
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          <footer className={`border-t pt-5 text-[11px] ${isDark ? 'border-slate-800' : 'border-slate-200'} ${subtleClass}`}>
            <span style={{ color: accent }}>➜</span>{' '}
            {subdomain ? `${subdomain}.devcraft.com` : 'devcraft.com'}{' '}
            <span className="animate-pulse">_</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
