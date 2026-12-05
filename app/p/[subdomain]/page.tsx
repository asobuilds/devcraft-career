import React from 'react';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import PortfolioMinimal from '@/app/p/components/PortfolioMinimal';
import PortfolioDeveloper from '@/app/p/components/PortfolioDeveloper';
import PortfolioCreative from '@/app/p/components/PortfolioCreative';
import UserHeader from '@/app/components/UserHeader';
import type {
  PortfolioProject,
  PortfolioContact,
  PortfolioExperience,
  PortfolioAppearance,
  PortfolioTemplateProps,
} from '@/app/p/components/types';

type PortfolioRow = {
  user_id: string;
  title?: string | null;
  bio?: string | null;
  about_me?: string | null;
  tech_stack?: string | string[] | null;
  tools?: string[] | null;
  projects?: PortfolioProject[] | null;
  custom_subdomain?: string | null;
  selected_template?: string | null;
  contact_links?: PortfolioContact | null;
  experience?: PortfolioExperience[] | null;
  appearance?: PortfolioAppearance | null;
  theme_settings?: {
    mode?: 'dark' | 'light';
    accent_color?: string;
    layout?: 'single' | 'multi';
    animation?: 'none' | 'fade' | 'slide-up' | 'glow-pulse';
    gradient_enabled?: boolean;
    gradient_start?: string;
    gradient_end?: string;
    glass_intensity?: number;
  } | null;
};

function normalizeProjects(projects: PortfolioRow['projects']): PortfolioProject[] {
  if (!Array.isArray(projects)) return [];

  return projects.map((project) => ({
    id: project.id,
    title: project.title,
    description: project.description,
    languages: project.tech_stack || project.languages || project.techStack,
    repoUrl: project.github_url || project.repoUrl,
    liveUrl: project.live_url || project.liveUrl,
    imageUrl: project.image_url || project.imageUrl,
  }));
}

function renderTemplate(
  template: string | null | undefined,
  props: PortfolioTemplateProps
) {
  switch (template) {
    case 'developer':
      return <PortfolioDeveloper {...props} />;
    case 'creative':
      return <PortfolioCreative {...props} />;
    case 'minimal':
    default:
      return <PortfolioMinimal {...props} />;
  }
}

export default async function PublicPortfolioView({
  params,
}: {
  params: Promise<{ subdomain?: string | string[] }>;
}) {
  const rawSubdomain = (await params)?.subdomain;
  const subdomainSlug = (Array.isArray(rawSubdomain)
    ? rawSubdomain[0]
    : rawSubdomain ?? ''
  )
    .toString()
    .toLowerCase()
    .trim();

  if (!subdomainSlug) {
    notFound();
  }

  // Fetch portfolio first
  const { data: portfolioData, error: portfolioError } = await supabase
    .from('portfolios')
    .select('*')
    .eq('custom_subdomain', subdomainSlug)
    .maybeSingle();

  if (portfolioError || !portfolioData) {
    notFound();
  }

  const portfolio = portfolioData as PortfolioRow;

  // Fetch profile separately to avoid join issues with anon key
  const { data: profileData } = await supabase
    .from('profiles')
    .select('full_name, avatar_url, cover_url')
    .eq('id', portfolio.user_id)
    .maybeSingle();

  const developerName = profileData?.full_name || '';
  const avatarUrl = profileData?.avatar_url ?? null;
  const coverUrl = profileData?.cover_url ?? null;

  const appearance: PortfolioAppearance = {
    themeMode:
      portfolio.theme_settings?.mode || portfolio.appearance?.themeMode || undefined,
    accentColor:
      portfolio.theme_settings?.accent_color ||
      portfolio.appearance?.accentColor ||
      undefined,
    layout:
      portfolio.theme_settings?.layout || portfolio.appearance?.layout || undefined,
    animation:
      portfolio.theme_settings?.animation ||
      portfolio.appearance?.animation ||
      undefined,
    gradientEnabled:
      portfolio.theme_settings?.gradient_enabled ??
      portfolio.appearance?.gradientEnabled ??
      undefined,
    gradientStart:
      portfolio.theme_settings?.gradient_start ||
      portfolio.appearance?.gradientStart ||
      undefined,
    gradientEnd:
      portfolio.theme_settings?.gradient_end ||
      portfolio.appearance?.gradientEnd ||
      undefined,
    glassIntensity:
      typeof portfolio.theme_settings?.glass_intensity === 'number'
        ? portfolio.theme_settings.glass_intensity
        : portfolio.appearance?.glassIntensity ?? undefined,
  };

  return (
    <main className="min-h-screen">
      <UserHeader
        avatarUrl={avatarUrl}
        coverUrl={coverUrl}
        name={developerName || null}
      />
      {renderTemplate(portfolio.selected_template, {
        name: developerName || 'DevCraft Engineer',
        title: portfolio.title,
        bio: portfolio.about_me || portfolio.bio,
        techStack:
          portfolio.tools && portfolio.tools.length > 0
            ? portfolio.tools
            : portfolio.tech_stack ?? [],
        projects: normalizeProjects(portfolio.projects),
        subdomain: portfolio.custom_subdomain || subdomainSlug,
        avatarUrl,
        contact: portfolio.contact_links ?? null,
        experience: portfolio.experience ?? [],
        appearance,
      })}
    </main>
  );
}
