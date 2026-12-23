"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Image as ImageIcon,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import type { Project, ProjectImage } from "@/lib/types";
import {
  addProjectImageAction,
  deleteProjectAction,
  deleteProjectImageAction,
  saveProjectAction,
} from "@/lib/actions";
import { slugify } from "@/lib/validation";
import {
  FieldLabel,
  GhostButton,
  ImageUploadControl,
  PrimaryButton,
  SelectInput,
  TextArea,
  TextInput,
} from "./ui";

interface ProjectsPanelProps {
  projects: Project[];
  projectImages: ProjectImage[];
  onNotify: (type: "success" | "error", msg: string) => void;
  onRefresh: () => void;
}

const EMPTY_PROJECT: Omit<Project, "id" | "created_at" | "updated_at" | "images"> = {
  slug: "",
  title: "",
  subtitle: "",
  summary: "",
  overview: "",
  problem: "",
  solution: "",
  features: [],
  technologies: [],
  category: "Web Application",
  main_image_url: "",
  github_url: "",
  live_demo_url: "",
  is_featured: false,
  publication_status: "draft",
  project_date: "Draft",
  display_order: 10,
};

export function ProjectsPanel({
  projects,
  projectImages,
  onNotify,
  onRefresh,
}: ProjectsPanelProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [editing, setEditing] = useState<
    (Omit<Project, "id" | "created_at" | "updated_at" | "images"> & { id?: string }) | null
  >(null);
  const [featuresText, setFeaturesText] = useState("");
  const [techText, setTechText] = useState("");
  const [saving, setSaving] = useState(false);

  // Gallery upload draft
  const [galleryUrl, setGalleryUrl] = useState("");
  const [galleryCaption, setGalleryCaption] = useState("");

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (statusFilter !== "all" && p.publication_status !== statusFilter) {
        return false;
      }
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, search, statusFilter]);

  const startNew = () => {
    setEditing({ ...EMPTY_PROJECT, display_order: projects.length + 1 });
    setFeaturesText("");
    setTechText("");
    setGalleryUrl("");
    setGalleryCaption("");
  };

  const startEdit = (p: Project) => {
    setEditing({
      id: p.id,
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle,
      summary: p.summary,
      overview: p.overview,
      problem: p.problem,
      solution: p.solution,
      features: p.features,
      technologies: p.technologies,
      category: p.category,
      main_image_url: p.main_image_url,
      github_url: p.github_url,
      live_demo_url: p.live_demo_url,
      is_featured: p.is_featured,
      publication_status: p.publication_status,
      project_date: p.project_date,
      display_order: p.display_order,
    });
    setFeaturesText(p.features.join("\n"));
    setTechText(p.technologies.join(", "));
    setGalleryUrl("");
    setGalleryCaption("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const payload = {
      ...editing,
      slug: editing.slug || slugify(editing.title),
      features: featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: techText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    const res = await saveProjectAction(payload);
    setSaving(false);
    if (!res.ok) {
      onNotify("error", res.error);
      return;
    }
    onNotify("success", editing.id ? "Project updated." : "Project created.");
    setEditing(null);
    onRefresh();
  };

  const handleDelete = async (p: Project) => {
    if (!window.confirm(`Delete "${p.title}" and all its gallery images?`)) return;
    const res = await deleteProjectAction(p.id);
    if (!res.ok) {
      onNotify("error", res.error);
      return;
    }
    onNotify("success", `Deleted "${p.title}".`);
    if (editing?.id === p.id) setEditing(null);
    onRefresh();
  };

  const handleAddGallery = async () => {
    if (!editing?.id || !galleryUrl.trim()) return;
    const current = projectImages.filter((i) => i.project_id === editing.id);
    const res = await addProjectImageAction({
      project_id: editing.id,
      image_url: galleryUrl.trim(),
      caption: galleryCaption.trim(),
      alt_text: galleryCaption.trim() || editing.title,
      display_order: current.length + 1,
    });
    if (!res.ok) {
      onNotify("error", res.error);
      return;
    }
    setGalleryUrl("");
    setGalleryCaption("");
    onNotify("success", "Gallery image added.");
    onRefresh();
  };

  const handleRemoveGallery = async (imgId: string) => {
    const res = await deleteProjectImageAction(imgId);
    if (!res.ok) {
      onNotify("error", res.error);
      return;
    }
    onNotify("success", "Gallery image removed.");
    onRefresh();
  };

  const activeGallery = editing?.id
    ? projectImages.filter((i) => i.project_id === editing.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
            Projects & Galleries
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Only published projects appear on the public portfolio.
          </p>
        </div>
        <PrimaryButton type="button" onClick={startNew}>
          <Plus className="h-3.5 w-3.5" />
          <span>New Project</span>
        </PrimaryButton>
      </div>

      {/* Filters */}
      {!editing ? (
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects, categories, or stack..."
              className="w-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
          {(["all", "published", "draft"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`border px-3 py-2 text-[11px] font-medium uppercase tracking-[0.12em] ${
                statusFilter === st
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[#0A0A0A]"
                  : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      ) : null}

      {/* Editor */}
      {editing ? (
        <form
          onSubmit={handleSave}
          className="space-y-6 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <h3 className="font-display text-lg font-medium text-[var(--text-primary)]">
              {editing.id ? `Edit: ${editing.title}` : "Create New Project"}
            </h3>
            <GhostButton type="button" onClick={() => setEditing(null)}>
              Cancel
            </GhostButton>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <FieldLabel>Project Title *</FieldLabel>
              <TextInput
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing({
                    ...editing,
                    title,
                    slug: editing.id ? editing.slug : slugify(title),
                  });
                }}
              />
            </div>
            <div>
              <FieldLabel>URL Slug *</FieldLabel>
              <TextInput
                required
                value={editing.slug}
                onChange={(e) =>
                  setEditing({ ...editing, slug: slugify(e.target.value) })
                }
              />
            </div>
            <div>
              <FieldLabel>Subtitle</FieldLabel>
              <TextInput
                value={editing.subtitle}
                onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Category</FieldLabel>
              <TextInput
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Publication Status</FieldLabel>
              <SelectInput
                value={editing.publication_status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    publication_status: e.target.value as "draft" | "published",
                  })
                }
              >
                <option value="draft">Draft (hidden from public)</option>
                <option value="published">Published (visible publicly)</option>
              </SelectInput>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <FieldLabel>Date / Status Label</FieldLabel>
                <TextInput
                  value={editing.project_date}
                  onChange={(e) =>
                    setEditing({ ...editing, project_date: e.target.value })
                  }
                />
              </div>
              <div>
                <FieldLabel>Display Order</FieldLabel>
                <TextInput
                  type="number"
                  min={0}
                  value={editing.display_order}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      display_order: Number(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div>
            <FieldLabel>Main Cover Image</FieldLabel>
            <div className="mt-1.5">
              <ImageUploadControl
                value={editing.main_image_url}
                onChange={(url) => setEditing({ ...editing, main_image_url: url })}
              />
            </div>
          </div>

          <div>
            <FieldLabel>Short Summary *</FieldLabel>
            <TextArea
              required
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
            />
          </div>

          <div>
            <FieldLabel>Full Overview</FieldLabel>
            <TextArea
              rows={3}
              value={editing.overview}
              onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <FieldLabel>Problem Statement</FieldLabel>
              <TextArea
                rows={3}
                value={editing.problem}
                onChange={(e) => setEditing({ ...editing, problem: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel>Solution / Approach</FieldLabel>
              <TextArea
                rows={3}
                value={editing.solution}
                onChange={(e) => setEditing({ ...editing, solution: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <FieldLabel>Key Features (one per line)</FieldLabel>
              <TextArea
                rows={4}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Technologies (comma-separated)</FieldLabel>
              <TextArea
                rows={4}
                value={techText}
                onChange={(e) => setTechText(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <FieldLabel>GitHub URL</FieldLabel>
              <TextInput
                type="url"
                value={editing.github_url}
                onChange={(e) => setEditing({ ...editing, github_url: e.target.value })}
                placeholder="https://github.com/..."
              />
            </div>
            <div>
              <FieldLabel>Live Demo URL</FieldLabel>
              <TextInput
                type="url"
                value={editing.live_demo_url}
                onChange={(e) =>
                  setEditing({ ...editing, live_demo_url: e.target.value })
                }
                placeholder="https://..."
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={editing.is_featured}
              onChange={(e) =>
                setEditing({ ...editing, is_featured: e.target.checked })
              }
            />
            <span>Mark as featured project</span>
          </label>

          {/* Gallery Manager (only for saved projects) */}
          {editing.id ? (
            <div className="border-t border-[var(--border-subtle)] pt-6">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-[var(--accent-ink)]" />
                <h4 className="font-display text-sm font-medium text-[var(--text-primary)]">
                  Project Gallery ({activeGallery.length})
                </h4>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="md:col-span-2">
                  <ImageUploadControl
                    value={galleryUrl}
                    onChange={setGalleryUrl}
                    label="Upload Gallery Image"
                  />
                </div>
                <div>
                  <TextInput
                    value={galleryCaption}
                    onChange={(e) => setGalleryCaption(e.target.value)}
                    placeholder="Caption (optional)"
                    className="mt-0"
                  />
                  <GhostButton
                    type="button"
                    onClick={handleAddGallery}
                    disabled={!galleryUrl.trim()}
                    className="mt-2 w-full"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add to Gallery
                  </GhostButton>
                </div>
              </div>
              {activeGallery.length > 0 ? (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {activeGallery.map((img) => (
                    <div
                      key={img.id}
                      className="relative border border-[var(--border-subtle)] bg-[var(--bg-primary)]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.image_url}
                        alt={img.alt_text || img.caption}
                        className="h-28 w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 px-2 py-1.5">
                        <span className="truncate text-[11px] text-[var(--text-secondary)]">
                          {img.caption || "Untitled"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveGallery(img.id)}
                          aria-label="Remove image"
                          className="text-[var(--danger)] hover:opacity-80"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="text-xs italic text-[var(--text-muted)]">
              Save this project first to attach additional gallery images.
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[var(--border-subtle)] pt-5">
            <GhostButton type="button" onClick={() => setEditing(null)}>
              Cancel
            </GhostButton>
            <PrimaryButton type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Project"}
            </PrimaryButton>
          </div>
        </form>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--text-muted)]">
              No projects match your filters.
            </div>
          ) : (
            filtered.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="h-14 w-24 shrink-0 overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
                    {p.main_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.main_image_url}
                        alt={p.title}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-medium text-[var(--text-primary)]">
                        {p.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] ${
                          p.publication_status === "published"
                            ? "bg-[var(--accent)] text-[#0A0A0A]"
                            : "border border-[var(--border-strong)] text-[var(--text-muted)]"
                        }`}
                      >
                        {p.publication_status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {p.category} · Order {p.display_order}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {p.publication_status === "published" ? (
                    <Link
                      href={`/projects/${p.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 border border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      View
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  ) : null}
                  <GhostButton type="button" onClick={() => startEdit(p)}>
                    Edit
                  </GhostButton>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    aria-label={`Delete ${p.title}`}
                    className="border border-[var(--border-subtle)] p-2 text-[var(--danger)] hover:border-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
