'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  Save,
  Trash2,
  Loader2,
  Plus,
  Sparkles,
  User,
  FolderGit2,
  Briefcase,
  Palette,
  Sun,
  Moon,
  LayoutTemplate,
  Eye,
} from 'lucide-react';
import Link from 'next/link';
import PortfolioInterviewGuide from './components/PortfolioInterviewGuide';
import PortfolioMinimal from '@/app/p/components/PortfolioMinimal';
import PortfolioDeveloper from '@/app/p/components/PortfolioDeveloper';
import PortfolioCreative from '@/app/p/components/PortfolioCreative';
import AIAssistant from '@/app/components/AIAssistant';

const MAX_PROJECTS = 5;

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'design', label: 'Design', icon: Sparkles },
];

const ANIMATION_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'fade', label: 'Subtle Fade' },
  { value: 'slide-up', label: 'Slide Up' },
  { value: 'glow-pulse', label: 'Glow Pulse' },
];

const TEMPLATES = [
  { id: 'minimal', label: 'Minimal', description: 'Clean, text-focused' },
  { id: 'developer', label: 'Developer', description: 'Dark, code-inspired' },
  { id: 'creative', label: 'Creative', description: 'Bold colors, big type' },
];

const ACCENT_PRESETS = ['#6366f1', '#0ea5e9', '#10b981', '#f97316', '#ec4899', '#eab308'];

const inputClass =
  'w-full bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/60';
const labelClass =
  'block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5';

const createProject = (id) => ({
  id: id || Date.now().toString(),
  title: '',
  description: '',
  techStack: '',
  githubUrl: '',
  liveUrl: '',
  imageUrl: '',
});

const createExperience = (id) => ({
  id: id || Date.now().toString(),
  company: '',
  role: '',
  dates: '',
  bullets: '',
});

const normalizeProject = (project, index) => ({
  id: project.id || `project-${index + 1}`,
  title: project.title || '',
  description: project.description || '',
  techStack: project.techStack || project.tech_stack || project.languages || '',
  githubUrl: project.githubUrl || project.github_url || project.repoUrl || '',
  liveUrl: project.liveUrl || project.live_url || '',
  imageUrl: project.imageUrl || project.image_url || '',
});

const normalizeExperience = (item, index) => ({
  id: item.id || `experience-${index + 1}`,
  company: item.company || '',
  role: item.role || '',
  dates: item.dates || '',
  bullets: item.bullets || '',
});

export default function PortfolioBuilder() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState(null);
  const [showGuide, setShowGuide] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const [fullName, setFullName] = useState('');
  const [portfolioTitle, setPortfolioTitle] = useState('My Developer Portfolio');
  const [bio, setBio] = useState('');
  const [techStack, setTechStack] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('minimal');
  const [contact, setContact] = useState({
    email: '',
    linkedin: '',
    github: '',
    twitter: '',
  });
  const [projects, setProjects] = useState([createProject('project-1')]);
  const [experience, setExperience] = useState([createExperience('experience-1')]);
  const [themeMode, setThemeMode] = useState('dark');
  const [accentColor, setAccentColor] = useState('#6366f1');
  const [layout, setLayout] = useState('single');
  const [animation, setAnimation] = useState('none');
  const [gradientEnabled, setGradientEnabled] = useState(false);
  const [gradientStart, setGradientStart] = useState('#1e293b');
  const [gradientEnd, setGradientEnd] = useState('#0f172a');
  const [glassIntensity, setGlassIntensity] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchPortfolioData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUserId(user.id);

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .maybeSingle();
      if (profile) {
        setFullName(profile.full_name || '');
      }

      const { data: portfolio } = await supabase
        .from('portfolios')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (portfolio) {
        setPortfolioTitle(portfolio.title || 'My Developer Portfolio');
        setBio(portfolio.about_me || portfolio.bio || '');
        setTechStack(
          Array.isArray(portfolio.tools) && portfolio.tools.length > 0
            ? portfolio.tools.join(', ')
            : Array.isArray(portfolio.tech_stack)
              ? portfolio.tech_stack.join(', ')
              : portfolio.tech_stack || ''
        );
        setSubdomain(portfolio.custom_subdomain || '');
        setSelectedTemplate(portfolio.selected_template || 'minimal');

        if (portfolio.contact_links && typeof portfolio.contact_links === 'object') {
          setContact({
            email: portfolio.contact_links.email || '',
            linkedin: portfolio.contact_links.linkedin || '',
            github: portfolio.contact_links.github || '',
            twitter: portfolio.contact_links.twitter || '',
          });
        }

        const storedTheme =
          portfolio.theme_settings && typeof portfolio.theme_settings === 'object'
            ? portfolio.theme_settings
            : portfolio.appearance && typeof portfolio.appearance === 'object'
              ? portfolio.appearance
              : null;

        if (storedTheme) {
          setThemeMode(storedTheme.mode || storedTheme.themeMode || 'dark');
          setAccentColor(storedTheme.accent_color || storedTheme.accentColor || '#6366f1');
          setLayout(storedTheme.layout || 'single');
          setAnimation(storedTheme.animation || 'none');
          setGradientEnabled(
            storedTheme.gradient_enabled === true ||
              storedTheme.gradientEnabled === true
          );
          setGradientStart(
            storedTheme.gradient_start || storedTheme.gradientStart || '#1e293b'
          );
          setGradientEnd(
            storedTheme.gradient_end || storedTheme.gradientEnd || '#0f172a'
          );
          const storedGlass = Number(
            storedTheme.glass_intensity ?? storedTheme.glassIntensity ?? 0
          );
          setGlassIntensity(
            Number.isFinite(storedGlass)
              ? Math.min(100, Math.max(0, storedGlass))
              : 0
          );
        }

        if (Array.isArray(portfolio.projects) && portfolio.projects.length > 0) {
          setProjects(
            portfolio.projects
              .slice(0, MAX_PROJECTS)
              .map((project, index) => normalizeProject(project, index))
          );
        }
        if (Array.isArray(portfolio.experience) && portfolio.experience.length > 0) {
          setExperience(
            portfolio.experience.map((item, index) => normalizeExperience(item, index))
          );
        }
      }

      setLoading(false);
    };

    fetchPortfolioData();
  }, [router, refreshKey]);

  useEffect(() => {
    const handleAiUpdate = (event) => {
      const page = event?.detail?.page;
      if (page && page !== 'portfolio-builder') return;
      setRefreshKey((value) => value + 1);
    };

    window.addEventListener('ai-data-updated', handleAiUpdate);
    return () => window.removeEventListener('ai-data-updated', handleAiUpdate);
  }, []);

  const handleContactChange = (field, value) => {
    setContact((current) => ({ ...current, [field]: value }));
  };

  const handleAddProject = () => {
    if (projects.length >= MAX_PROJECTS) return;
    setProjects((current) => [...current, createProject()]);
  };

  const handleRemoveProject = (id) => {
    setProjects((current) => current.filter((project) => project.id !== id));
  };

  const handleProjectChange = (id, field, value) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, [field]: value } : project
      )
    );
  };

  const handleAddExperience = () => {
    setExperience((current) => [...current, createExperience()]);
  };

  const handleRemoveExperience = (id) => {
    setExperience((current) => current.filter((item) => item.id !== id));
  };

  const handleExperienceChange = (id, field, value) => {
    setExperience((current) =>
      current.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleGuideComplete = (data) => {
    setPortfolioTitle(data.portfolioTitle || 'My Developer Portfolio');
    setTechStack(data.techStack || '');
    setBio(data.bio || '');
    setSubdomain(data.subdomain || '');
    if (Array.isArray(data.projects) && data.projects.length > 0) {
      setProjects(
        data.projects
          .slice(0, MAX_PROJECTS)
          .map((project, index) => normalizeProject(project, index))
      );
    }
    setShowGuide(false);
  };

  const handleSavePortfolio = async () => {
    if (!userId) return;

    const trimmedSubdomain = subdomain ? subdomain.toLowerCase().trim() : '';
    const techStackArray = techStack
      ? techStack.split(',').map((item) => item.trim()).filter(Boolean)
      : [];

    const normalizedProjects = projects.map((project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      tech_stack: project.techStack,
      github_url: project.githubUrl,
      live_url: project.liveUrl,
      image_url: project.imageUrl,
    }));

    const basePayload = {
      user_id: userId,
      title: portfolioTitle,
      bio: bio,
      tech_stack: techStackArray,
      custom_subdomain: trimmedSubdomain || null,
      selected_template: selectedTemplate,
      projects: normalizedProjects,
    };

    const extendedPayload = {
      ...basePayload,
      about_me: bio,
      contact_links: contact,
      experience: experience,
      tools: techStackArray,
      theme_settings: {
        mode: themeMode,
        accent_color: accentColor,
        layout,
        animation,
        gradient_enabled: gradientEnabled,
        gradient_start: gradientStart,
        gradient_end: gradientEnd,
        glass_intensity: glassIntensity,
      },
    };

    setSaving(true);

    let { error } = await supabase
      .from('portfolios')
      .upsert(extendedPayload, { onConflict: 'user_id' });

    if (error) {
      const missingColumn =
        error.code === 'PGRST204' ||
        /column|schema cache/i.test(error.message || '');
      if (missingColumn) {
        const retry = await supabase
          .from('portfolios')
          .upsert(basePayload, { onConflict: 'user_id' });
        error = retry.error;
      }
    }

    if (!error && fullName.trim()) {
      await supabase
        .from('profiles')
        .update({ full_name: fullName.trim() })
        .eq('id', userId);
    }

    setSaving(false);
    alert(
      !error
        ? '✅ Portfolio saved successfully!'
        : '❌ Error: ' + error.message
    );
  };

  const previewProjects = projects.map((project) => ({
    id: project.id,
    title: project.title,
    description: project.description,
    languages: project.techStack,
    repoUrl: project.githubUrl,
    liveUrl: project.liveUrl,
    imageUrl: project.imageUrl,
  }));

  const previewProps = {
    name: fullName,
    title: portfolioTitle,
    bio,
    techStack,
    projects: previewProjects,
    subdomain: subdomain ? subdomain.toLowerCase().trim() : '',
    contact,
    experience,
    appearance: {
      themeMode,
      accentColor,
      layout,
      animation,
      gradientEnabled,
      gradientStart,
      gradientEnd,
      glassIntensity,
    },
  };

  const aiSkills = techStack
    ? techStack.split(',').map((item) => item.trim()).filter(Boolean)
    : [];

  const aiContext = {
    page: 'portfolio-builder',
    userName: fullName,
    userSkills: aiSkills,
    about_me: bio,
    projects: projects.map((project) => ({
      title: project.title,
      description: project.description,
      tech_stack: project.techStack,
      github_url: project.githubUrl,
      live_url: project.liveUrl,
      image_url: project.imageUrl,
    })),
    theme_settings: {
      mode: themeMode,
      accent_color: accentColor,
      layout,
      animation,
      gradient_enabled: gradientEnabled,
      gradient_start: gradientStart,
      gradient_end: gradientEnd,
      glass_intensity: glassIntensity,
    },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 gap-2">
        <Loader2 className="animate-spin text-indigo-500" size={20} />
        <span>Initializing Dev Workspace Console...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {showGuide ? (
        <PortfolioInterviewGuide
          onClose={() => setShowGuide(false)}
          onComplete={handleGuideComplete}
        />
      ) : null}

      <header className="border-b border-slate-900 bg-slate-900/40 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            href="/dashboard"
            className="p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
          >
            <ArrowLeft size={16} />
          </Link>
          <input
            type="text"
            value={portfolioTitle}
            onChange={(event) => setPortfolioTitle(event.target.value)}
            className="bg-transparent border-b border-transparent font-bold text-sm text-white px-2 py-1 focus:outline-none truncate"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSavePortfolio}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-500 disabled:opacity-50"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {' '}Save Portfolio
          </button>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto grid lg:grid-cols-2 min-h-[calc(100vh-65px)]">
        <div className="p-4 md:p-8 border-r border-slate-900 overflow-y-auto h-[calc(100vh-65px)]">
          <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden">
            <div className="flex flex-wrap gap-1 border-b border-slate-800 p-2">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon size={14} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-5 md:p-6 space-y-5">
              {activeTab === 'profile' && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowGuide(true)}
                    className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600/10 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/20 text-xs font-semibold py-3 rounded-xl transition-colors"
                  >
                    <Sparkles size={14} />
                    Start Guided Interview
                  </button>

                  <div>
                    <label className={labelClass}>Full Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className={inputClass}
                      placeholder="Jane Doe"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>About Me</label>
                    <textarea
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      rows={5}
                      className={`${inputClass} resize-none`}
                      placeholder="Tell visitors who you are, what you build, and what you care about..."
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300 mb-3">
                      Contact Links
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Email</label>
                        <input
                          type="email"
                          value={contact.email}
                          onChange={(event) => handleContactChange('email', event.target.value)}
                          className={inputClass}
                          placeholder="you@example.com"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>LinkedIn</label>
                        <input
                          type="url"
                          value={contact.linkedin}
                          onChange={(event) => handleContactChange('linkedin', event.target.value)}
                          className={inputClass}
                          placeholder="https://linkedin.com/in/you"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>GitHub</label>
                        <input
                          type="url"
                          value={contact.github}
                          onChange={(event) => handleContactChange('github', event.target.value)}
                          className={inputClass}
                          placeholder="https://github.com/you"
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Twitter</label>
                        <input
                          type="url"
                          value={contact.twitter}
                          onChange={(event) => handleContactChange('twitter', event.target.value)}
                          className={inputClass}
                          placeholder="https://twitter.com/you"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 space-y-4">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      Portfolio Details
                    </h3>
                    <div>
                      <label className={labelClass}>Portfolio Title</label>
                      <input
                        type="text"
                        value={portfolioTitle}
                        onChange={(event) => setPortfolioTitle(event.target.value)}
                        className={inputClass}
                        placeholder="My Developer Portfolio"
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Technical Skills</label>
                      <input
                        type="text"
                        value={techStack}
                        onChange={(event) => setTechStack(event.target.value)}
                        className={inputClass}
                        placeholder="React, TypeScript, Node.js..."
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Custom Subdomain</label>
                      <input
                        type="text"
                        value={subdomain}
                        onChange={(event) => setSubdomain(event.target.value)}
                        className={inputClass}
                        placeholder="my-handle"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'projects' && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-white">Projects</h2>
                      <p className="text-[11px] text-slate-500">
                        {projects.length} of {MAX_PROJECTS} project slots used
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddProject}
                      disabled={projects.length >= MAX_PROJECTS}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600/10 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold hover:bg-indigo-600/20 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Plus size={13} />
                      Add Project
                    </button>
                  </div>

                  {projects.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center">
                      <FolderGit2 className="mx-auto text-slate-600" size={24} />
                      <p className="mt-2 text-xs text-slate-500">
                        No projects yet. Add your first project to show off your work.
                      </p>
                    </div>
                  )}

                  {projects.map((project, index) => (
                    <div
                      key={project.id}
                      className="p-4 bg-slate-950/40 border border-slate-800 rounded-xl space-y-3 relative group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Project {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveProject(project.id)}
                          className="text-slate-600 hover:text-red-400"
                          aria-label={`Remove project ${index + 1}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div>
                        <label className={labelClass}>Title</label>
                        <input
                          type="text"
                          placeholder="Application title"
                          value={project.title}
                          onChange={(event) =>
                            handleProjectChange(project.id, 'title', event.target.value)
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Description</label>
                        <textarea
                          rows={3}
                          placeholder="What it does, what you built, and the outcome..."
                          value={project.description}
                          onChange={(event) =>
                            handleProjectChange(project.id, 'description', event.target.value)
                          }
                          className={`${inputClass} resize-none`}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Tech Stack</label>
                        <input
                          type="text"
                          placeholder="React, Supabase, Tailwind"
                          value={project.techStack}
                          onChange={(event) =>
                            handleProjectChange(project.id, 'techStack', event.target.value)
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>GitHub URL</label>
                          <input
                            type="url"
                            placeholder="https://github.com/you/project"
                            value={project.githubUrl}
                            onChange={(event) =>
                              handleProjectChange(project.id, 'githubUrl', event.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Live URL</label>
                          <input
                            type="url"
                            placeholder="https://yourproject.com"
                            value={project.liveUrl}
                            onChange={(event) =>
                              handleProjectChange(project.id, 'liveUrl', event.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Image URL</label>
                        <input
                          type="url"
                          placeholder="https://.../screenshot.png"
                          value={project.imageUrl}
                          onChange={(event) =>
                            handleProjectChange(project.id, 'imageUrl', event.target.value)
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))}
                </>
              )}

              {activeTab === 'experience' && (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-sm font-semibold text-white">Work Experience</h2>
                      <p className="text-[11px] text-slate-500">
                        Add the roles that shaped your career.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddExperience}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600/10 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold hover:bg-indigo-600/20"
                    >
                      <Plus size={13} />
                      Add Experience
                    </button>
                  </div>

                  {experience.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center">
                      <Briefcase className="mx-auto text-slate-600" size={24} />
                      <p className="mt-2 text-xs text-slate-500">
                        No experience entries yet. Add a role to get started.
                      </p>
                    </div>
                  )}

                  {experience.map((item, index) => (
                    <div
                      key={item.id}
                      className="p-4 bg-slate-950/40 border border-slate-800 rounded-xl space-y-3 relative group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          Role {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveExperience(item.id)}
                          className="text-slate-600 hover:text-red-400"
                          aria-label={`Remove experience ${index + 1}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Company</label>
                          <input
                            type="text"
                            placeholder="Company or institution"
                            value={item.company}
                            onChange={(event) =>
                              handleExperienceChange(item.id, 'company', event.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Role</label>
                          <input
                            type="text"
                            placeholder="Official role position"
                            value={item.role}
                            onChange={(event) =>
                              handleExperienceChange(item.id, 'role', event.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Dates</label>
                        <input
                          type="text"
                          placeholder="Jan 2022 — Present"
                          value={item.dates}
                          onChange={(event) =>
                            handleExperienceChange(item.id, 'dates', event.target.value)
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Highlights</label>
                        <textarea
                          rows={3}
                          placeholder="Key accomplishments and measurable outcomes..."
                          value={item.bullets}
                          onChange={(event) =>
                            handleExperienceChange(item.id, 'bullets', event.target.value)
                          }
                          className={`${inputClass} resize-none`}
                        />
                      </div>
                    </div>
                  ))}
                </>
              )}

              {activeTab === 'appearance' && (
                <>
                  <div>
                    <h2 className="text-sm font-semibold text-white">Template</h2>
                    <p className="text-[11px] text-slate-500 mb-3">
                      Choose the layout used for your live preview and public page.
                    </p>
                    <div className="grid sm:grid-cols-3 gap-2">
                      {TEMPLATES.map((template) => {
                        const isActive = selectedTemplate === template.id;
                        return (
                          <button
                            key={template.id}
                            type="button"
                            onClick={() => setSelectedTemplate(template.id)}
                            className={`rounded-xl border p-3 text-left transition-colors ${
                              isActive
                                ? 'border-indigo-500 bg-indigo-600/10'
                                : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                            }`}
                          >
                            <span className="block text-xs font-semibold text-white">
                              {template.label}
                            </span>
                            <span className="mt-1 block text-[10px] leading-4 text-slate-500">
                              {template.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <label className={labelClass}>Theme Mode</label>
                    <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/60 p-1">
                      <button
                        type="button"
                        onClick={() => setThemeMode('dark')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          themeMode === 'dark'
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <Moon size={14} />
                        Dark
                      </button>
                      <button
                        type="button"
                        onClick={() => setThemeMode('light')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          themeMode === 'light'
                            ? 'bg-slate-200 text-slate-900'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <Sun size={14} />
                        Light
                      </button>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <label className={labelClass}>Accent Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(event) => setAccentColor(event.target.value)}
                        className="h-10 w-14 cursor-pointer rounded-lg border border-slate-800 bg-slate-950"
                        aria-label="Accent color picker"
                      />
                      <input
                        type="text"
                        value={accentColor}
                        onChange={(event) => setAccentColor(event.target.value)}
                        className={`${inputClass} max-w-[140px] font-mono uppercase`}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {ACCENT_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAccentColor(preset)}
                          className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                            accentColor.toLowerCase() === preset.toLowerCase()
                              ? 'border-white'
                              : 'border-transparent'
                          }`}
                          style={{ backgroundColor: preset }}
                          aria-label={`Use accent color ${preset}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <label className={labelClass}>Layout</label>
                    <div className="inline-flex rounded-xl border border-slate-800 bg-slate-950/60 p-1">
                      <button
                        type="button"
                        onClick={() => setLayout('single')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          layout === 'single'
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <LayoutTemplate size={14} />
                        Single Page
                      </button>
                      <button
                        type="button"
                        onClick={() => setLayout('multi')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                          layout === 'multi'
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        <LayoutTemplate size={14} />
                        Multi-Page
                      </button>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'design' && (
                <>
                  <div>
                    <h2 className="text-sm font-semibold text-white">Design Effects</h2>
                    <p className="text-[11px] text-slate-500">
                      Add motion, gradients, and glass effects to your portfolio.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <label className={labelClass}>Accent Color</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(event) => setAccentColor(event.target.value)}
                        className="h-10 w-14 cursor-pointer rounded-lg border border-slate-800 bg-slate-950"
                        aria-label="Design accent color picker"
                      />
                      <input
                        type="text"
                        value={accentColor}
                        onChange={(event) => setAccentColor(event.target.value)}
                        className={`${inputClass} max-w-[140px] font-mono uppercase`}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {ACCENT_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAccentColor(preset)}
                          className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                            accentColor.toLowerCase() === preset.toLowerCase()
                              ? 'border-white'
                              : 'border-transparent'
                          }`}
                          style={{ backgroundColor: preset }}
                          aria-label={`Use design accent color ${preset}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <label className={labelClass} htmlFor="animation-style">
                      Animation Style
                    </label>
                    <select
                      id="animation-style"
                      value={animation}
                      onChange={(event) => setAnimation(event.target.value)}
                      className={inputClass}
                    >
                      {ANIMATION_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <label className={`${labelClass} mb-0`}>
                          Enable Gradient Background
                        </label>
                        <p className="text-[10px] text-slate-500">
                          Blend two colors behind your portfolio content.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={gradientEnabled}
                        onClick={() => setGradientEnabled((value) => !value)}
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                          gradientEnabled ? 'bg-indigo-600' : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                            gradientEnabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    {gradientEnabled && (
                      <div className="mt-4 grid sm:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>Gradient Start</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              value={gradientStart}
                              onChange={(event) => setGradientStart(event.target.value)}
                              className="h-10 w-14 cursor-pointer rounded-lg border border-slate-800 bg-slate-950"
                              aria-label="Gradient start color"
                            />
                            <span className="font-mono text-[11px] uppercase text-slate-400">
                              {gradientStart}
                            </span>
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Gradient End</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              value={gradientEnd}
                              onChange={(event) => setGradientEnd(event.target.value)}
                              className="h-10 w-14 cursor-pointer rounded-lg border border-slate-800 bg-slate-950"
                              aria-label="Gradient end color"
                            />
                            <span className="font-mono text-[11px] uppercase text-slate-400">
                              {gradientEnd}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <label className={labelClass} htmlFor="glass-intensity">
                        Glassmorphism Intensity
                      </label>
                      <span className="text-[11px] font-mono text-slate-400">
                        {glassIntensity}%
                      </span>
                    </div>
                    <input
                      id="glass-intensity"
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={glassIntensity}
                      onChange={(event) => setGlassIntensity(Number(event.target.value))}
                      className="w-full accent-indigo-500"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-slate-600">
                      <span>0</span>
                      <span>50</span>
                      <span>100</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 md:p-8 bg-slate-900/10 overflow-y-auto h-[calc(100vh-65px)]">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <Eye size={13} />
              Live Preview
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <span className="rounded-full border border-slate-800 px-2 py-0.5 capitalize">
                {selectedTemplate}
              </span>
              <span className="rounded-full border border-slate-800 px-2 py-0.5 capitalize">
                {themeMode}
              </span>
            </div>
          </div>

          <div className="w-full max-w-3xl mx-auto h-[calc(100vh-200px)] min-h-[600px] overflow-y-auto rounded-2xl border border-slate-800 bg-white shadow-2xl">
            {selectedTemplate === 'developer' ? (
              <PortfolioDeveloper {...previewProps} />
            ) : selectedTemplate === 'creative' ? (
              <PortfolioCreative {...previewProps} />
            ) : (
              <PortfolioMinimal {...previewProps} />
            )}
          </div>
        </div>
      </div>

      <AIAssistant
        title="Portfolio Design Critic"
        triggerLabel="Review my portfolio"
        prompt="Review my portfolio's about section, projects, and theme settings. Suggest specific improvements to the layout, color contrast, and project descriptions."
        context={aiContext}
        userName={fullName}
        userSkills={aiSkills}
      />
    </div>
  );
}
