"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type {
  CertificateEntry,
  EducationEntry,
  ExperienceEntry,
  ExperienceType,
  Skill,
  SkillCategory,
  SocialLink,
} from "@/lib/types";
import {
  deleteCertificateAction,
  deleteEducationAction,
  deleteExperienceAction,
  deleteSkillAction,
  deleteSkillCategoryAction,
  deleteSocialLinkAction,
  saveCertificateAction,
  saveEducationAction,
  saveExperienceAction,
  saveSkillAction,
  saveSkillCategoryAction,
  saveSocialLinkAction,
} from "@/lib/actions";
import { slugify } from "@/lib/validation";
import {
  FieldLabel,
  GhostButton,
  PrimaryButton,
  SelectInput,
  TextArea,
  TextInput,
} from "./ui";

interface NotifyProps {
  onNotify: (type: "success" | "error", msg: string) => void;
  onRefresh: () => void;
}

export function SkillsPanel({
  categories,
  skills,
  onNotify,
  onRefresh,
}: {
  categories: SkillCategory[];
  skills: Skill[];
} & NotifyProps) {
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [skillName, setSkillName] = useState("");
  const [skillNote, setSkillNote] = useState("");
  const [skillCategoryId, setSkillCategoryId] = useState(categories[0]?.id || "");
  const [skillPrimary, setSkillPrimary] = useState(false);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const res = await saveSkillCategoryAction({
      name: catName.trim(),
      slug: slugify(catName),
      description: catDesc.trim(),
      display_order: categories.length + 1,
    });
    if (!res.ok) return onNotify("error", res.error);
    setCatName("");
    setCatDesc("");
    onNotify("success", "Category added.");
    onRefresh();
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    const catId = skillCategoryId || categories[0]?.id;
    if (!skillName.trim() || !catId) return;
    const count = skills.filter((s) => s.category_id === catId).length;
    const res = await saveSkillAction({
      category_id: catId,
      name: skillName.trim(),
      note: skillNote.trim(),
      is_primary: skillPrimary,
      display_order: count + 1,
    });
    if (!res.ok) return onNotify("error", res.error);
    setSkillName("");
    setSkillNote("");
    setSkillPrimary(false);
    onNotify("success", "Skill added.");
    onRefresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
          Skills & Categories
        </h2>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Manage your technical index without artificial proficiency bars.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleAddCategory}
          className="space-y-3 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        >
          <p className="font-display text-xs uppercase tracking-[0.16em] text-[var(--accent-ink)]">
            Add Skill Category
          </p>
          <TextInput
            placeholder="Category name"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
          />
          <TextInput
            placeholder="Short description (optional)"
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
          />
          <PrimaryButton type="submit">
            <Plus className="h-3.5 w-3.5" /> Add Category
          </PrimaryButton>
        </form>

        <form
          onSubmit={handleAddSkill}
          className="space-y-3 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
        >
          <p className="font-display text-xs uppercase tracking-[0.16em] text-[var(--accent-ink)]">
            Add Skill
          </p>
          <SelectInput
            value={skillCategoryId || categories[0]?.id || ""}
            onChange={(e) => setSkillCategoryId(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </SelectInput>
          <div className="grid grid-cols-2 gap-3">
            <TextInput
              placeholder="Skill name"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              required
            />
            <TextInput
              placeholder="Note (e.g. Primary focus)"
              value={skillNote}
              onChange={(e) => setSkillNote(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={skillPrimary}
              onChange={(e) => setSkillPrimary(e.target.checked)}
            />
            <span>Highlight as primary focus</span>
          </label>
          <PrimaryButton type="submit">
            <Plus className="h-3.5 w-3.5" /> Add Skill
          </PrimaryButton>
        </form>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => {
          const catSkills = skills.filter((s) => s.category_id === cat.id);
          return (
            <div
              key={cat.id}
              className="border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <h3 className="font-display text-base font-medium text-[var(--text-primary)]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {cat.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete category "${cat.name}" and its skills?`)) return;
                    const res = await deleteSkillCategoryAction(cat.id);
                    if (!res.ok) return onNotify("error", res.error);
                    onNotify("success", "Category deleted.");
                    onRefresh();
                  }}
                  aria-label={`Delete ${cat.name}`}
                  className="text-[var(--danger)] hover:opacity-80"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {catSkills.length === 0 ? (
                  <span className="text-xs italic text-[var(--text-muted)]">
                    No skills in this category.
                  </span>
                ) : (
                  catSkills.map((sk) => (
                    <span
                      key={sk.id}
                      className="inline-flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                    >
                      {sk.is_primary ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                      ) : null}
                      <span>{sk.name}</span>
                      {sk.note ? (
                        <span className="text-[10px] text-[var(--text-muted)]">
                          ({sk.note})
                        </span>
                      ) : null}
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await deleteSkillAction(sk.id);
                          if (!res.ok) return onNotify("error", res.error);
                          onNotify("success", `Removed "${sk.name}".`);
                          onRefresh();
                        }}
                        aria-label={`Remove ${sk.name}`}
                        className="ml-1 text-[var(--text-muted)] hover:text-[var(--danger)]"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EducationPanel({
  items,
  onNotify,
  onRefresh,
}: {
  items: EducationEntry[];
} & NotifyProps) {
  const [institution, setInstitution] = useState("");
  const [degree, setDegree] = useState("");
  const [field, setField] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(true);
  const [description, setDescription] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveEducationAction({
      institution,
      degree,
      field_of_study: field,
      location,
      start_date: startDate,
      end_date: isCurrent ? "Present" : endDate,
      is_current: isCurrent,
      description,
      display_order: items.length + 1,
    });
    if (!res.ok) return onNotify("error", res.error);
    setInstitution("");
    setDegree("");
    setField("");
    setLocation("");
    setStartDate("");
    setEndDate("");
    setDescription("");
    onNotify("success", "Education entry added.");
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
        Education
      </h2>
      <form
        onSubmit={handleAdd}
        className="space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>Institution *</FieldLabel>
            <TextInput required value={institution} onChange={(e) => setInstitution(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Degree / Faculty *</FieldLabel>
            <TextInput required value={degree} onChange={(e) => setDegree(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Field of Study</FieldLabel>
            <TextInput value={field} onChange={(e) => setField(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Location</FieldLabel>
            <TextInput value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Start Date</FieldLabel>
            <TextInput value={startDate} onChange={(e) => setStartDate(e.target.value)} placeholder="e.g. 2023" />
          </div>
          <div>
            <FieldLabel>End Date</FieldLabel>
            <TextInput disabled={isCurrent} value={endDate} onChange={(e) => setEndDate(e.target.value)} placeholder="e.g. 2027" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs text-[var(--text-primary)]">
          <input type="checkbox" checked={isCurrent} onChange={(e) => setIsCurrent(e.target.checked)} />
          <span>Currently studying here</span>
        </label>
        <div>
          <FieldLabel>Description</FieldLabel>
          <TextArea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <PrimaryButton type="submit">
          <Plus className="h-3.5 w-3.5" /> Add Education
        </PrimaryButton>
      </form>

      <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        {items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4 p-5">
            <div>
              <h3 className="font-display text-base font-medium text-[var(--text-primary)]">
                {item.degree}
              </h3>
              <p className="text-xs text-[var(--accent-ink)]">
                {item.institution} · {item.start_date} — {item.is_current ? "Present" : item.end_date}
              </p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">{item.description}</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!window.confirm(`Delete "${item.institution}"?`)) return;
                const res = await deleteEducationAction(item.id);
                if (!res.ok) return onNotify("error", res.error);
                onNotify("success", "Education entry deleted.");
                onRefresh();
              }}
              className="text-[var(--danger)] hover:opacity-80"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExperiencePanel({
  items,
  onNotify,
  onRefresh,
}: {
  items: ExperienceEntry[];
} & NotifyProps) {
  const [entryType, setEntryType] = useState<ExperienceType>("experience");
  const [organization, setOrganization] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isCurrent, setIsCurrent] = useState(false);
  const [description, setDescription] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveExperienceAction({
      entry_type: entryType,
      organization,
      role,
      location,
      start_date: startDate,
      end_date: isCurrent ? "Present" : endDate,
      is_current: isCurrent,
      description,
      display_order: items.length + 1,
    });
    if (!res.ok) return onNotify("error", res.error);
    setOrganization("");
    setRole("");
    setLocation("");
    setStartDate("");
    setEndDate("");
    setDescription("");
    onNotify("success", "Entry added.");
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
        Experience, Training & Courses
      </h2>
      <form
        onSubmit={handleAdd}
        className="space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <FieldLabel>Type</FieldLabel>
            <SelectInput
              value={entryType}
              onChange={(e) => setEntryType(e.target.value as ExperienceType)}
            >
              <option value="experience">Work Experience</option>
              <option value="training">Training</option>
              <option value="course">Course</option>
              <option value="activity">Activity</option>
            </SelectInput>
          </div>
          <div>
            <FieldLabel>Role / Title *</FieldLabel>
            <TextInput required value={role} onChange={(e) => setRole(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Organization *</FieldLabel>
            <TextInput required value={organization} onChange={(e) => setOrganization(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Location</FieldLabel>
            <TextInput value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Start Date</FieldLabel>
            <TextInput value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <FieldLabel>End Date</FieldLabel>
            <TextInput disabled={isCurrent} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs text-[var(--text-primary)]">
          <input type="checkbox" checked={isCurrent} onChange={(e) => setIsCurrent(e.target.checked)} />
          <span>Ongoing / Current</span>
        </label>
        <div>
          <FieldLabel>Description</FieldLabel>
          <TextArea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <PrimaryButton type="submit">
          <Plus className="h-3.5 w-3.5" /> Add Entry
        </PrimaryButton>
      </form>

      <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-[var(--text-muted)]">
            No experience, training, or course entries yet.
          </p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-4 p-5">
              <div>
                <span className="inline-block border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                  {item.entry_type}
                </span>
                <h3 className="font-display mt-2 text-base font-medium text-[var(--text-primary)]">
                  {item.role}
                </h3>
                <p className="text-xs text-[var(--accent-ink)]">
                  {item.organization} · {item.start_date} — {item.is_current ? "Present" : item.end_date}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm(`Delete "${item.role}"?`)) return;
                  const res = await deleteExperienceAction(item.id);
                  if (!res.ok) return onNotify("error", res.error);
                  onNotify("success", "Entry deleted.");
                  onRefresh();
                }}
                className="text-[var(--danger)] hover:opacity-80"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function CertificatesPanel({
  items,
  onNotify,
  onRefresh,
}: {
  items: CertificateEntry[];
} & NotifyProps) {
  const [title, setTitle] = useState("");
  const [issuer, setIssuer] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [credentialUrl, setCredentialUrl] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveCertificateAction({
      title,
      issuer,
      issue_date: issueDate,
      credential_url: credentialUrl,
      description: "",
      display_order: items.length + 1,
    });
    if (!res.ok) return onNotify("error", res.error);
    setTitle("");
    setIssuer("");
    setIssueDate("");
    setCredentialUrl("");
    onNotify("success", "Certificate added.");
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
        Certificates
      </h2>
      <form
        onSubmit={handleAdd}
        className="space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>Title *</FieldLabel>
            <TextInput required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Issuer *</FieldLabel>
            <TextInput required value={issuer} onChange={(e) => setIssuer(e.target.value)} />
          </div>
          <div>
            <FieldLabel>Issue Date</FieldLabel>
            <TextInput value={issueDate} onChange={(e) => setIssueDate(e.target.value)} placeholder="e.g. 2026" />
          </div>
          <div>
            <FieldLabel>Credential URL</FieldLabel>
            <TextInput type="url" value={credentialUrl} onChange={(e) => setCredentialUrl(e.target.value)} placeholder="https://..." />
          </div>
        </div>
        <PrimaryButton type="submit">
          <Plus className="h-3.5 w-3.5" /> Add Certificate
        </PrimaryButton>
      </form>

      <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        {items.length === 0 ? (
          <p className="p-6 text-sm text-[var(--text-muted)]">No certificates added yet.</p>
        ) : (
          items.map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-4 p-4">
              <div>
                <h3 className="font-display text-sm font-medium text-[var(--text-primary)]">{c.title}</h3>
                <p className="text-xs text-[var(--text-muted)]">{c.issuer} {c.issue_date ? `· ${c.issue_date}` : ""}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm(`Delete "${c.title}"?`)) return;
                  const res = await deleteCertificateAction(c.id);
                  if (!res.ok) return onNotify("error", res.error);
                  onNotify("success", "Certificate deleted.");
                  onRefresh();
                }}
                className="text-[var(--danger)] hover:opacity-80"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function SocialLinksPanel({
  items,
  onNotify,
  onRefresh,
}: {
  items: SocialLink[];
} & NotifyProps) {
  const [platform, setPlatform] = useState("github");
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveSocialLinkAction({
      platform,
      label,
      url,
      display_order: items.length + 1,
      is_visible: true,
    });
    if (!res.ok) return onNotify("error", res.error);
    setLabel("");
    setUrl("");
    onNotify("success", "Social link added.");
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
        Social Links
      </h2>
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-4 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-5 md:grid-cols-4 md:items-end"
      >
        <div>
          <FieldLabel>Platform</FieldLabel>
          <TextInput required value={platform} onChange={(e) => setPlatform(e.target.value)} />
        </div>
        <div>
          <FieldLabel>Display Label *</FieldLabel>
          <TextInput required value={label} onChange={(e) => setLabel(e.target.value)} placeholder="X / Twitter" />
        </div>
        <div>
          <FieldLabel>URL *</FieldLabel>
          <TextInput required type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
        </div>
        <PrimaryButton type="submit">
          <Plus className="h-3.5 w-3.5" /> Add
        </PrimaryButton>
      </form>

      <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
        {items.map((link) => (
          <div key={link.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="font-display text-sm font-medium text-[var(--text-primary)]">
                {link.label}{" "}
                <span className="text-[11px] font-normal text-[var(--text-muted)]">
                  ({link.is_visible ? "Visible" : "Hidden"})
                </span>
              </p>
              <p className="text-xs text-[var(--text-secondary)]">{link.url}</p>
            </div>
            <div className="flex items-center gap-2">
              <GhostButton
                type="button"
                onClick={async () => {
                  const res = await saveSocialLinkAction({
                    ...link,
                    is_visible: !link.is_visible,
                  });
                  if (!res.ok) return onNotify("error", res.error);
                  onNotify("success", link.is_visible ? "Link hidden." : "Link visible.");
                  onRefresh();
                }}
              >
                {link.is_visible ? "Hide" : "Show"}
              </GhostButton>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm(`Delete "${link.label}"?`)) return;
                  const res = await deleteSocialLinkAction(link.id);
                  if (!res.ok) return onNotify("error", res.error);
                  onNotify("success", "Social link deleted.");
                  onRefresh();
                }}
                className="text-[var(--danger)] hover:opacity-80"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
