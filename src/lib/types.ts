export type ThemePreference = "dark" | "light" | "system";
export type PublicationStatus = "draft" | "published";
export type MessageStatus = "unread" | "read" | "archived";
export type ExperienceType = "experience" | "training" | "course" | "activity";

export interface BeyondItem {
  id: string;
  index_label: string;
  title: string;
  description: string;
}

export interface Profile {
  id: string;
  full_name: string;
  brand_name: string;
  title: string;
  hero_tagline: string;
  hero_intro: string;
  availability_status: string;
  availability_active: boolean;
  location: string;
  email: string;
  main_interest: string;
  avatar_url: string;
  about_headline: string;
  about_intro: string;
  about_academic: string;
  about_philosophy: string;
  about_approach: string;
  beyond_headline: string;
  beyond_items: BeyondItem[];
  updated_at: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Skill {
  id: string;
  category_id: string;
  name: string;
  note: string;
  is_primary: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  caption: string;
  alt_text: string;
  display_order: number;
  created_at: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  technologies: string[];
  category: string;
  main_image_url: string;
  github_url: string;
  live_demo_url: string;
  is_featured: boolean;
  publication_status: PublicationStatus;
  project_date: string;
  display_order: number;
  images?: ProjectImage[];
  created_at: string;
  updated_at: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  field_of_study: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ExperienceEntry {
  id: string;
  entry_type: ExperienceType;
  organization: string;
  role: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface CertificateEntry {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_url: string;
  description: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  site_title: string;
  site_description: string;
  seo_keywords: string;
  primary_cta_label: string;
  secondary_cta_label: string;
  footer_note: string;
  contact_email: string;
  default_theme: ThemePreference;
  show_custom_cursor: boolean;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  summary: string;
  created_at: string;
}

export interface PortfolioData {
  profile: Profile;
  skill_categories: SkillCategory[];
  skills: Skill[];
  projects: Project[];
  project_images: ProjectImage[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  certificates: CertificateEntry[];
  social_links: SocialLink[];
  contact_messages: ContactMessage[];
  site_settings: SiteSettings;
  activity_logs: ActivityLog[];
}

export interface PublicPortfolioBundle {
  profile: Profile;
  skillCategories: Array<SkillCategory & { skills: Skill[] }>;
  projects: Project[];
  education: EducationEntry[];
  experience: ExperienceEntry[];
  certificates: CertificateEntry[];
  socialLinks: SocialLink[];
  siteSettings: SiteSettings;
}

export interface AdminOverviewStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalMessages: number;
  unreadMessages: number;
  totalSkills: number;
  recentActivity: ActivityLog[];
  backendMode: "supabase" | "local-store";
}
