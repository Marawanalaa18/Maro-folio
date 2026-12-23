import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or relative path" }
  );

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  brand_name: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2).max(120),
  hero_tagline: z.string().trim().min(4).max(240),
  hero_intro: z.string().trim().min(10).max(600),
  availability_status: z.string().trim().min(2).max(160),
  availability_active: z.boolean(),
  location: z.string().trim().max(120),
  email: z.string().trim().email().or(z.literal("")),
  main_interest: z.string().trim().max(160),
  avatar_url: optionalUrl,
  about_headline: z.string().trim().max(240),
  about_intro: z.string().trim().max(1500),
  about_academic: z.string().trim().max(1500),
  about_philosophy: z.string().trim().max(1500),
  about_approach: z.string().trim().max(1500),
  beyond_headline: z.string().trim().max(240),
  beyond_items: z.array(
    z.object({
      id: z.string().trim().min(1),
      index_label: z.string().trim().min(1).max(10),
      title: z.string().trim().min(1).max(120),
      description: z.string().trim().min(1).max(600),
    })
  ),
});

export const projectSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only"),
  title: z.string().trim().min(2).max(140),
  subtitle: z.string().trim().max(180),
  summary: z.string().trim().min(10).max(500),
  overview: z.string().trim().max(3000),
  problem: z.string().trim().max(2000),
  solution: z.string().trim().max(2000),
  features: z.array(z.string().trim().min(1).max(300)),
  technologies: z.array(z.string().trim().min(1).max(80)),
  category: z.string().trim().min(1).max(100),
  main_image_url: optionalUrl,
  github_url: optionalUrl,
  live_demo_url: optionalUrl,
  is_featured: z.boolean(),
  publication_status: z.enum(["draft", "published"]),
  project_date: z.string().trim().max(80),
  display_order: z.number().int().min(0).max(9999),
});

export const projectImageSchema = z.object({
  project_id: z.string().trim().min(1),
  image_url: z.string().trim().min(1).refine(
    (val) => val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
    "Invalid image URL"
  ),
  caption: z.string().trim().max(240),
  alt_text: z.string().trim().max(240),
  display_order: z.number().int().min(0).max(9999),
});

export const skillCategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(100),
  description: z.string().trim().max(300),
  display_order: z.number().int().min(0).max(9999),
});

export const skillSchema = z.object({
  id: z.string().optional(),
  category_id: z.string().trim().min(1),
  name: z.string().trim().min(1).max(100),
  note: z.string().trim().max(120),
  is_primary: z.boolean(),
  display_order: z.number().int().min(0).max(9999),
});

export const educationSchema = z.object({
  id: z.string().optional(),
  institution: z.string().trim().min(2).max(160),
  degree: z.string().trim().min(2).max(180),
  field_of_study: z.string().trim().max(160),
  location: z.string().trim().max(120),
  start_date: z.string().trim().max(60),
  end_date: z.string().trim().max(60),
  is_current: z.boolean(),
  description: z.string().trim().max(1200),
  display_order: z.number().int().min(0).max(9999),
});

export const experienceSchema = z.object({
  id: z.string().optional(),
  entry_type: z.enum(["experience", "training", "course", "activity"]),
  organization: z.string().trim().min(2).max(160),
  role: z.string().trim().min(2).max(160),
  location: z.string().trim().max(120),
  start_date: z.string().trim().max(60),
  end_date: z.string().trim().max(60),
  is_current: z.boolean(),
  description: z.string().trim().max(1500),
  display_order: z.number().int().min(0).max(9999),
});

export const certificateSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(180),
  issuer: z.string().trim().min(2).max(160),
  issue_date: z.string().trim().max(60),
  credential_url: optionalUrl,
  description: z.string().trim().max(1000),
  display_order: z.number().int().min(0).max(9999),
});

export const socialLinkSchema = z.object({
  id: z.string().optional(),
  platform: z.string().trim().min(1).max(60),
  label: z.string().trim().min(1).max(80),
  url: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .refine(
      (val) => val.startsWith("https://") || val.startsWith("http://") || val.startsWith("mailto:"),
      "Only http(s) and mailto URLs are permitted"
    ),
  display_order: z.number().int().min(0).max(9999),
  is_visible: z.boolean(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  subject: z.string().trim().min(3, "Please enter a brief subject").max(180),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  // Honeypot anti-spam field (must remain empty)
  website: z.string().max(0).optional().default(""),
});

export const siteSettingsSchema = z.object({
  site_title: z.string().trim().min(2).max(140),
  site_description: z.string().trim().min(10).max(320),
  seo_keywords: z.string().trim().max(400),
  primary_cta_label: z.string().trim().min(2).max(60),
  secondary_cta_label: z.string().trim().min(2).max(60),
  footer_note: z.string().trim().max(240),
  contact_email: z.string().trim().email().or(z.literal("")),
  default_theme: z.enum(["dark", "light", "system"]),
  show_custom_cursor: z.boolean(),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
