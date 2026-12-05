export type PortfolioProject = {
  id?: string;
  title?: string;
  description?: string;
  liveUrl?: string;
  repoUrl?: string;
  languages?: string;
  techStack?: string;
  imageUrl?: string;
  tech_stack?: string;
  github_url?: string;
  live_url?: string;
  image_url?: string;
};

export type PortfolioExperience = {
  id?: string;
  company?: string;
  role?: string;
  dates?: string;
  bullets?: string;
};

export type PortfolioContact = {
  email?: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
};

export type PortfolioAnimation =
  | 'none'
  | 'fade'
  | 'slide-up'
  | 'glow-pulse';

export type PortfolioAppearance = {
  themeMode?: 'dark' | 'light';
  accentColor?: string;
  layout?: 'single' | 'multi';
  animation?: PortfolioAnimation;
  gradientEnabled?: boolean;
  gradientStart?: string;
  gradientEnd?: string;
  glassIntensity?: number;
};

export type PortfolioTemplateProps = {
  name: string;
  title?: string | null;
  bio?: string | null;
  techStack?: string | string[] | null;
  projects?: PortfolioProject[] | null;
  subdomain?: string | null;
  avatarUrl?: string | null;
  contact?: PortfolioContact | null;
  experience?: PortfolioExperience[] | null;
  appearance?: PortfolioAppearance | null;
};

export function parseTechStack(
  techStack: string | string[] | null | undefined
): string[] {
  if (!techStack) return [];

  if (Array.isArray(techStack)) {
    return techStack.map((tech) => String(tech).trim()).filter(Boolean);
  }

  return techStack
    .split(/[,\n]/)
    .map((tech) => tech.trim())
    .filter(Boolean);
}
