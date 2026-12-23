import crypto from "node:crypto";
import { isSupabaseConfigured, getBackendMode } from "./env";
import { createSupabaseServerClient } from "./supabase/server";
import {
  readLocalStore,
  writeLocalStore,
  appendActivity,
} from "./local-store";
import type {
  AdminOverviewStats,
  CertificateEntry,
  ContactMessage,
  EducationEntry,
  ExperienceEntry,
  MessageStatus,
  Profile,
  Project,
  ProjectImage,
  PublicPortfolioBundle,
  SiteSettings,
  Skill,
  SkillCategory,
  SocialLink,
} from "./types";

function byOrder<T extends { display_order: number }>(a: T, b: T) {
  return a.display_order - b.display_order;
}

// ──────────────────────────────────────────────────────────
// PUBLIC READS
// ──────────────────────────────────────────────────────────

export async function getPublicPortfolioBundle(): Promise<PublicPortfolioBundle> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const [
      profileRes,
      catsRes,
      skillsRes,
      projectsRes,
      imagesRes,
      eduRes,
      expRes,
      certRes,
      socialRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").limit(1).single(),
      supabase.from("skill_categories").select("*").order("display_order"),
      supabase.from("skills").select("*").order("display_order"),
      supabase
        .from("projects")
        .select("*")
        .eq("publication_status", "published")
        .order("display_order"),
      supabase.from("project_images").select("*").order("display_order"),
      supabase.from("education").select("*").order("display_order"),
      supabase.from("experience").select("*").order("display_order"),
      supabase.from("certificates").select("*").order("display_order"),
      supabase
        .from("social_links")
        .select("*")
        .eq("is_visible", true)
        .order("display_order"),
      supabase.from("site_settings").select("*").limit(1).single(),
    ]);

    const fallback = readLocalStore();
    const profile = (profileRes.data as Profile) || fallback.profile;
    const cats = (catsRes.data as SkillCategory[]) || fallback.skill_categories;
    const skills = (skillsRes.data as Skill[]) || fallback.skills;
    const images = (imagesRes.data as ProjectImage[]) || [];
    const projects = ((projectsRes.data as Project[]) || []).map((p) => ({
      ...p,
      images: images.filter((img) => img.project_id === p.id),
    }));

    return {
      profile,
      skillCategories: cats.map((cat) => ({
        ...cat,
        skills: skills.filter((s) => s.category_id === cat.id),
      })),
      projects,
      education: (eduRes.data as EducationEntry[]) || [],
      experience: (expRes.data as ExperienceEntry[]) || [],
      certificates: (certRes.data as CertificateEntry[]) || [],
      socialLinks: (socialRes.data as SocialLink[]) || [],
      siteSettings: (settingsRes.data as SiteSettings) || fallback.site_settings,
    };
  }

  const data = readLocalStore();
  const sortedCats = [...data.skill_categories].sort(byOrder);
  const sortedSkills = [...data.skills].sort(byOrder);
  const publishedProjects = [...data.projects]
    .filter((p) => p.publication_status === "published")
    .sort(byOrder)
    .map((p) => ({
      ...p,
      images: data.project_images
        .filter((img) => img.project_id === p.id)
        .sort(byOrder),
    }));

  return {
    profile: data.profile,
    skillCategories: sortedCats.map((cat) => ({
      ...cat,
      skills: sortedSkills.filter((s) => s.category_id === cat.id),
    })),
    projects: publishedProjects,
    education: [...data.education].sort(byOrder),
    experience: [...data.experience].sort(byOrder),
    certificates: [...data.certificates].sort(byOrder),
    socialLinks: [...data.social_links]
      .filter((s) => s.is_visible)
      .sort(byOrder),
    siteSettings: data.site_settings,
  };
}

export async function getPublishedProjectBySlug(
  slug: string
): Promise<Project | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: project } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("publication_status", "published")
      .single();
    if (!project) return null;
    const { data: images } = await supabase
      .from("project_images")
      .select("*")
      .eq("project_id", project.id)
      .order("display_order");
    return { ...(project as Project), images: (images as ProjectImage[]) || [] };
  }

  const data = readLocalStore();
  const project = data.projects.find(
    (p) => p.slug === slug && p.publication_status === "published"
  );
  if (!project) return null;
  return {
    ...project,
    images: data.project_images
      .filter((img) => img.project_id === project.id)
      .sort(byOrder),
  };
}

// ──────────────────────────────────────────────────────────
// ADMIN READS
// ──────────────────────────────────────────────────────────

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const mode = getBackendMode();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const [projectsRes, messagesRes, skillsRes] = await Promise.all([
      supabase.from("projects").select("id, publication_status"),
      supabase.from("contact_messages").select("id, status"),
      supabase.from("skills").select("id"),
    ]);
    const projects = projectsRes.data || [];
    const messages = messagesRes.data || [];
    return {
      totalProjects: projects.length,
      publishedProjects: projects.filter(
        (p) => p.publication_status === "published"
      ).length,
      draftProjects: projects.filter((p) => p.publication_status === "draft")
        .length,
      totalMessages: messages.length,
      unreadMessages: messages.filter((m) => m.status === "unread").length,
      totalSkills: (skillsRes.data || []).length,
      recentActivity: [],
      backendMode: mode,
    };
  }

  const data = readLocalStore();
  return {
    totalProjects: data.projects.length,
    publishedProjects: data.projects.filter(
      (p) => p.publication_status === "published"
    ).length,
    draftProjects: data.projects.filter((p) => p.publication_status === "draft")
      .length,
    totalMessages: data.contact_messages.length,
    unreadMessages: data.contact_messages.filter((m) => m.status === "unread")
      .length,
    totalSkills: data.skills.length,
    recentActivity: (data.activity_logs || []).slice(0, 12),
    backendMode: mode,
  };
}

export async function getAdminFullData() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const [
      profileRes,
      catsRes,
      skillsRes,
      projectsRes,
      imagesRes,
      eduRes,
      expRes,
      certRes,
      socialRes,
      messagesRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").limit(1).single(),
      supabase.from("skill_categories").select("*").order("display_order"),
      supabase.from("skills").select("*").order("display_order"),
      supabase.from("projects").select("*").order("display_order"),
      supabase.from("project_images").select("*").order("display_order"),
      supabase.from("education").select("*").order("display_order"),
      supabase.from("experience").select("*").order("display_order"),
      supabase.from("certificates").select("*").order("display_order"),
      supabase.from("social_links").select("*").order("display_order"),
      supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("site_settings").select("*").limit(1).single(),
    ]);
    const fallback = readLocalStore();
    return {
      profile: (profileRes.data as Profile) || fallback.profile,
      skill_categories: (catsRes.data as SkillCategory[]) || [],
      skills: (skillsRes.data as Skill[]) || [],
      projects: (projectsRes.data as Project[]) || [],
      project_images: (imagesRes.data as ProjectImage[]) || [],
      education: (eduRes.data as EducationEntry[]) || [],
      experience: (expRes.data as ExperienceEntry[]) || [],
      certificates: (certRes.data as CertificateEntry[]) || [],
      social_links: (socialRes.data as SocialLink[]) || [],
      contact_messages: (messagesRes.data as ContactMessage[]) || [],
      site_settings: (settingsRes.data as SiteSettings) || fallback.site_settings,
      activity_logs: [],
      backendMode: "supabase" as const,
    };
  }

  const data = readLocalStore();
  return {
    ...data,
    skill_categories: [...data.skill_categories].sort(byOrder),
    skills: [...data.skills].sort(byOrder),
    projects: [...data.projects].sort(byOrder),
    project_images: [...data.project_images].sort(byOrder),
    education: [...data.education].sort(byOrder),
    experience: [...data.experience].sort(byOrder),
    certificates: [...data.certificates].sort(byOrder),
    social_links: [...data.social_links].sort(byOrder),
    contact_messages: [...data.contact_messages].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    ),
    backendMode: "local-store" as const,
  };
}

// ──────────────────────────────────────────────────────────
// PUBLIC CONTACT SUBMISSION
// ──────────────────────────────────────────────────────────

export async function createContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactMessage> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("contact_messages")
      .insert({
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
        status: "unread",
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ContactMessage;
  }

  const store = readLocalStore();
  const msg: ContactMessage = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name,
    email: input.email,
    subject: input.subject,
    message: input.message,
    status: "unread",
    created_at: now,
  };
  store.contact_messages.unshift(msg);
  appendActivity(store, "create", "message", `New inquiry from ${msg.name}`);
  writeLocalStore(store);
  return msg;
}

// ──────────────────────────────────────────────────────────
// ADMIN MUTATIONS
// ──────────────────────────────────────────────────────────

export async function updateProfile(
  input: Omit<Profile, "id" | "updated_at">
): Promise<Profile> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from("profiles")
      .select("id")
      .limit(1)
      .single();
    if (!existing) {
      const { data, error } = await supabase
        .from("profiles")
        .insert({ ...input })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Profile;
    }
    const { data, error } = await supabase
      .from("profiles")
      .update({ ...input, updated_at: now })
      .eq("id", existing.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Profile;
  }

  const store = readLocalStore();
  store.profile = { ...store.profile, ...input, updated_at: now };
  appendActivity(store, "update", "profile", "Updated profile & homepage content");
  writeLocalStore(store);
  return store.profile;
}

export async function upsertProject(
  input: Omit<Project, "id" | "created_at" | "updated_at" | "images"> & {
    id?: string;
  }
): Promise<Project> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (input.id) {
      const { data, error } = await supabase
        .from("projects")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Project;
    }
    const { id: _unused, ...rest } = input;
    void _unused;
    const { data, error } = await supabase
      .from("projects")
      .insert(rest)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Project;
  }

  const store = readLocalStore();
  if (input.id) {
    const idx = store.projects.findIndex((p) => p.id === input.id);
    if (idx === -1) throw new Error("Project not found");
    // Ensure unique slug
    const conflict = store.projects.find(
      (p) => p.slug === input.slug && p.id !== input.id
    );
    if (conflict) throw new Error("Another project already uses this slug.");
    const updated: Project = {
      ...store.projects[idx],
      ...input,
      id: input.id,
      updated_at: now,
    };
    store.projects[idx] = updated;
    appendActivity(store, "update", "project", `Updated project "${updated.title}"`);
    writeLocalStore(store);
    return updated;
  }

  if (store.projects.some((p) => p.slug === input.slug)) {
    throw new Error("A project with this slug already exists.");
  }
  const created: Project = {
    ...input,
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  store.projects.push(created);
  appendActivity(store, "create", "project", `Created project "${created.title}"`);
  writeLocalStore(store);
  return created;
}

export async function deleteProject(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const store = readLocalStore();
  const target = store.projects.find((p) => p.id === id);
  store.projects = store.projects.filter((p) => p.id !== id);
  store.project_images = store.project_images.filter((i) => i.project_id !== id);
  if (target) {
    appendActivity(store, "delete", "project", `Deleted project "${target.title}"`);
  }
  writeLocalStore(store);
}

export async function addProjectImage(
  input: Omit<ProjectImage, "id" | "created_at">
): Promise<ProjectImage> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("project_images")
      .insert(input)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ProjectImage;
  }

  const store = readLocalStore();
  const img: ProjectImage = {
    ...input,
    id: `img-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
  };
  store.project_images.push(img);
  appendActivity(store, "create", "gallery", "Added project gallery image");
  writeLocalStore(store);
  return img;
}

export async function deleteProjectImage(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("project_images")
      .delete()
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.project_images = store.project_images.filter((i) => i.id !== id);
  appendActivity(store, "delete", "gallery", "Removed project gallery image");
  writeLocalStore(store);
}

export async function upsertSkillCategory(
  input: Omit<SkillCategory, "id" | "created_at" | "updated_at"> & {
    id?: string;
  }
): Promise<SkillCategory> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (input.id) {
      const { data, error } = await supabase
        .from("skill_categories")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as SkillCategory;
    }
    const { id: _unused, ...rest } = input;
    void _unused;
    const { data, error } = await supabase
      .from("skill_categories")
      .insert(rest)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SkillCategory;
  }

  const store = readLocalStore();
  if (input.id) {
    const idx = store.skill_categories.findIndex((c) => c.id === input.id);
    if (idx === -1) throw new Error("Category not found");
    const updated: SkillCategory = {
      ...store.skill_categories[idx],
      ...input,
      id: input.id,
      updated_at: now,
    };
    store.skill_categories[idx] = updated;
    appendActivity(store, "update", "skill_category", `Updated category "${updated.name}"`);
    writeLocalStore(store);
    return updated;
  }
  const created: SkillCategory = {
    ...input,
    id: `cat-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  store.skill_categories.push(created);
  appendActivity(store, "create", "skill_category", `Added category "${created.name}"`);
  writeLocalStore(store);
  return created;
}

export async function deleteSkillCategory(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("skill_categories")
      .delete()
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.skill_categories = store.skill_categories.filter((c) => c.id !== id);
  store.skills = store.skills.filter((s) => s.category_id !== id);
  appendActivity(store, "delete", "skill_category", "Deleted skill category");
  writeLocalStore(store);
}

export async function upsertSkill(
  input: Omit<Skill, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<Skill> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (input.id) {
      const { data, error } = await supabase
        .from("skills")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as Skill;
    }
    const { id: _unused, ...rest } = input;
    void _unused;
    const { data, error } = await supabase
      .from("skills")
      .insert(rest)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Skill;
  }

  const store = readLocalStore();
  if (input.id) {
    const idx = store.skills.findIndex((s) => s.id === input.id);
    if (idx === -1) throw new Error("Skill not found");
    const updated: Skill = {
      ...store.skills[idx],
      ...input,
      id: input.id,
      updated_at: now,
    };
    store.skills[idx] = updated;
    appendActivity(store, "update", "skill", `Updated skill "${updated.name}"`);
    writeLocalStore(store);
    return updated;
  }
  const created: Skill = {
    ...input,
    id: `sk-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  store.skills.push(created);
  appendActivity(store, "create", "skill", `Added skill "${created.name}"`);
  writeLocalStore(store);
  return created;
}

export async function deleteSkill(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.skills = store.skills.filter((s) => s.id !== id);
  appendActivity(store, "delete", "skill", "Deleted skill");
  writeLocalStore(store);
}

export async function upsertEducation(
  input: Omit<EducationEntry, "id" | "created_at" | "updated_at"> & {
    id?: string;
  }
): Promise<EducationEntry> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (input.id) {
      const { data, error } = await supabase
        .from("education")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as EducationEntry;
    }
    const { id: _unused, ...rest } = input;
    void _unused;
    const { data, error } = await supabase
      .from("education")
      .insert(rest)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as EducationEntry;
  }

  const store = readLocalStore();
  if (input.id) {
    const idx = store.education.findIndex((e) => e.id === input.id);
    if (idx === -1) throw new Error("Education entry not found");
    const updated: EducationEntry = {
      ...store.education[idx],
      ...input,
      id: input.id,
      updated_at: now,
    };
    store.education[idx] = updated;
    appendActivity(store, "update", "education", `Updated education "${updated.institution}"`);
    writeLocalStore(store);
    return updated;
  }
  const created: EducationEntry = {
    ...input,
    id: `edu-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  store.education.push(created);
  appendActivity(store, "create", "education", `Added education "${created.institution}"`);
  writeLocalStore(store);
  return created;
}

export async function deleteEducation(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("education").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.education = store.education.filter((e) => e.id !== id);
  appendActivity(store, "delete", "education", "Deleted education entry");
  writeLocalStore(store);
}

export async function upsertExperience(
  input: Omit<ExperienceEntry, "id" | "created_at" | "updated_at"> & {
    id?: string;
  }
): Promise<ExperienceEntry> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (input.id) {
      const { data, error } = await supabase
        .from("experience")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as ExperienceEntry;
    }
    const { id: _unused, ...rest } = input;
    void _unused;
    const { data, error } = await supabase
      .from("experience")
      .insert(rest)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ExperienceEntry;
  }

  const store = readLocalStore();
  if (input.id) {
    const idx = store.experience.findIndex((e) => e.id === input.id);
    if (idx === -1) throw new Error("Experience entry not found");
    const updated: ExperienceEntry = {
      ...store.experience[idx],
      ...input,
      id: input.id,
      updated_at: now,
    };
    store.experience[idx] = updated;
    appendActivity(store, "update", "experience", `Updated "${updated.role}"`);
    writeLocalStore(store);
    return updated;
  }
  const created: ExperienceEntry = {
    ...input,
    id: `exp-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  store.experience.push(created);
  appendActivity(store, "create", "experience", `Added "${created.role}"`);
  writeLocalStore(store);
  return created;
}

export async function deleteExperience(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("experience").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.experience = store.experience.filter((e) => e.id !== id);
  appendActivity(store, "delete", "experience", "Deleted experience entry");
  writeLocalStore(store);
}

export async function upsertCertificate(
  input: Omit<CertificateEntry, "id" | "created_at" | "updated_at"> & {
    id?: string;
  }
): Promise<CertificateEntry> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (input.id) {
      const { data, error } = await supabase
        .from("certificates")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as CertificateEntry;
    }
    const { id: _unused, ...rest } = input;
    void _unused;
    const { data, error } = await supabase
      .from("certificates")
      .insert(rest)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CertificateEntry;
  }

  const store = readLocalStore();
  if (input.id) {
    const idx = store.certificates.findIndex((c) => c.id === input.id);
    if (idx === -1) throw new Error("Certificate not found");
    const updated: CertificateEntry = {
      ...store.certificates[idx],
      ...input,
      id: input.id,
      updated_at: now,
    };
    store.certificates[idx] = updated;
    appendActivity(store, "update", "certificate", `Updated certificate "${updated.title}"`);
    writeLocalStore(store);
    return updated;
  }
  const created: CertificateEntry = {
    ...input,
    id: `cert-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  store.certificates.push(created);
  appendActivity(store, "create", "certificate", `Added certificate "${created.title}"`);
  writeLocalStore(store);
  return created;
}

export async function deleteCertificate(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("certificates").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.certificates = store.certificates.filter((c) => c.id !== id);
  appendActivity(store, "delete", "certificate", "Deleted certificate");
  writeLocalStore(store);
}

export async function upsertSocialLink(
  input: Omit<SocialLink, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<SocialLink> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (input.id) {
      const { data, error } = await supabase
        .from("social_links")
        .update({ ...input, updated_at: now })
        .eq("id", input.id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as SocialLink;
    }
    const { id: _unused, ...rest } = input;
    void _unused;
    const { data, error } = await supabase
      .from("social_links")
      .insert(rest)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SocialLink;
  }

  const store = readLocalStore();
  if (input.id) {
    const idx = store.social_links.findIndex((s) => s.id === input.id);
    if (idx === -1) throw new Error("Social link not found");
    const updated: SocialLink = {
      ...store.social_links[idx],
      ...input,
      id: input.id,
      updated_at: now,
    };
    store.social_links[idx] = updated;
    appendActivity(store, "update", "social_link", `Updated link "${updated.label}"`);
    writeLocalStore(store);
    return updated;
  }
  const created: SocialLink = {
    ...input,
    id: `soc-${crypto.randomUUID().slice(0, 8)}`,
    created_at: now,
    updated_at: now,
  };
  store.social_links.push(created);
  appendActivity(store, "create", "social_link", `Added link "${created.label}"`);
  writeLocalStore(store);
  return created;
}

export async function deleteSocialLink(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("social_links").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.social_links = store.social_links.filter((s) => s.id !== id);
  appendActivity(store, "delete", "social_link", "Deleted social link");
  writeLocalStore(store);
}

export async function updateMessageStatus(
  id: string,
  status: MessageStatus
): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("contact_messages")
      .update({ status })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  const msg = store.contact_messages.find((m) => m.id === id);
  if (msg) {
    msg.status = status;
    appendActivity(store, "update", "message", `Marked message from ${msg.name} as ${status}`);
    writeLocalStore(store);
  }
}

export async function deleteMessage(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  const store = readLocalStore();
  store.contact_messages = store.contact_messages.filter((m) => m.id !== id);
  appendActivity(store, "delete", "message", "Deleted contact message");
  writeLocalStore(store);
}

export async function updateSiteSettings(
  input: Omit<SiteSettings, "id" | "updated_at">
): Promise<SiteSettings> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data: existing } = await supabase
      .from("site_settings")
      .select("id")
      .limit(1)
      .single();
    if (!existing) {
      const { data, error } = await supabase
        .from("site_settings")
        .insert(input)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return data as SiteSettings;
    }
    const { data, error } = await supabase
      .from("site_settings")
      .update({ ...input, updated_at: now })
      .eq("id", existing.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SiteSettings;
  }

  const store = readLocalStore();
  store.site_settings = {
    ...store.site_settings,
    ...input,
    updated_at: now,
  };
  appendActivity(store, "update", "settings", "Updated site settings");
  writeLocalStore(store);
  return store.site_settings;
}
