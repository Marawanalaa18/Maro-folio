"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  loginAdmin,
  logoutAdmin,
  requireAdminSession,
  setupInitialLocalAdmin,
} from "./auth";
import {
  addProjectImage,
  deleteCertificate,
  deleteEducation,
  deleteExperience,
  deleteMessage,
  deleteProject,
  deleteProjectImage,
  deleteSkill,
  deleteSkillCategory,
  deleteSocialLink,
  updateMessageStatus,
  updateProfile,
  updateSiteSettings,
  upsertCertificate,
  upsertEducation,
  upsertExperience,
  upsertProject,
  upsertSkill,
  upsertSkillCategory,
  upsertSocialLink,
} from "./repository";
import {
  certificateSchema,
  educationSchema,
  experienceSchema,
  profileSchema,
  projectImageSchema,
  projectSchema,
  siteSettingsSchema,
  skillCategorySchema,
  skillSchema,
  socialLinkSchema,
} from "./validation";
import type { MessageStatus } from "./types";

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/projects/[slug]", "page");
}

function handleActionError(err: unknown): { ok: false; error: string } {
  if (err instanceof Error) {
    if (err.message === "UNAUTHORIZED") {
      return { ok: false, error: "Your session expired. Please sign in again." };
    }
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "An unexpected error occurred." };
}

// ── AUTH ACTIONS ───────────────────────────────────────────

export async function loginAction(email: string, password: string) {
  return loginAdmin(email, password);
}

export async function setupAdminAction(email: string, password: string) {
  return setupInitialLocalAdmin(email, password);
}

export async function logoutAction() {
  await logoutAdmin();
  redirect("/admin/login");
}

// ── PROFILE & BEYOND THE CODE ──────────────────────────────

export async function saveProfileAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid profile data",
      };
    }
    const profile = await updateProfile(parsed.data);
    revalidateAll();
    return { ok: true as const, data: profile };
  } catch (err) {
    return handleActionError(err);
  }
}

// ── PROJECTS & GALLERIES ───────────────────────────────────

export async function saveProjectAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = projectSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid project data",
      };
    }
    const project = await upsertProject(parsed.data);
    revalidateAll();
    revalidatePath(`/projects/${project.slug}`);
    return { ok: true as const, data: project };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteProjectAction(id: string) {
  try {
    await requireAdminSession();
    await deleteProject(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function addProjectImageAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = projectImageSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid image data",
      };
    }
    const img = await addProjectImage(parsed.data);
    revalidateAll();
    return { ok: true as const, data: img };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteProjectImageAction(id: string) {
  try {
    await requireAdminSession();
    await deleteProjectImage(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

// ── SKILL CATEGORIES & SKILLS ──────────────────────────────

export async function saveSkillCategoryAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = skillCategorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid category data",
      };
    }
    const cat = await upsertSkillCategory(parsed.data);
    revalidateAll();
    return { ok: true as const, data: cat };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteSkillCategoryAction(id: string) {
  try {
    await requireAdminSession();
    await deleteSkillCategory(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function saveSkillAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = skillSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid skill data",
      };
    }
    const skill = await upsertSkill(parsed.data);
    revalidateAll();
    return { ok: true as const, data: skill };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteSkillAction(id: string) {
  try {
    await requireAdminSession();
    await deleteSkill(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

// ── EDUCATION, EXPERIENCE, CERTIFICATES ────────────────────

export async function saveEducationAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = educationSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid education data",
      };
    }
    const entry = await upsertEducation(parsed.data);
    revalidateAll();
    return { ok: true as const, data: entry };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteEducationAction(id: string) {
  try {
    await requireAdminSession();
    await deleteEducation(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function saveExperienceAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = experienceSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid experience data",
      };
    }
    const entry = await upsertExperience(parsed.data);
    revalidateAll();
    return { ok: true as const, data: entry };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteExperienceAction(id: string) {
  try {
    await requireAdminSession();
    await deleteExperience(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function saveCertificateAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = certificateSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid certificate data",
      };
    }
    const entry = await upsertCertificate(parsed.data);
    revalidateAll();
    return { ok: true as const, data: entry };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteCertificateAction(id: string) {
  try {
    await requireAdminSession();
    await deleteCertificate(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

// ── SOCIAL LINKS ───────────────────────────────────────────

export async function saveSocialLinkAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = socialLinkSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid social link data",
      };
    }
    const link = await upsertSocialLink(parsed.data);
    revalidateAll();
    return { ok: true as const, data: link };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteSocialLinkAction(id: string) {
  try {
    await requireAdminSession();
    await deleteSocialLink(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

// ── MESSAGES ───────────────────────────────────────────────

export async function setMessageStatusAction(id: string, status: MessageStatus) {
  try {
    await requireAdminSession();
    await updateMessageStatus(id, status);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteMessageAction(id: string) {
  try {
    await requireAdminSession();
    await deleteMessage(id);
    revalidateAll();
    return { ok: true as const };
  } catch (err) {
    return handleActionError(err);
  }
}

// ── SITE SETTINGS ──────────────────────────────────────────

export async function saveSiteSettingsAction(input: unknown) {
  try {
    await requireAdminSession();
    const parsed = siteSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false as const,
        error: parsed.error.issues[0]?.message || "Invalid settings data",
      };
    }
    const settings = await updateSiteSettings(parsed.data);
    revalidateAll();
    return { ok: true as const, data: settings };
  } catch (err) {
    return handleActionError(err);
  }
}
