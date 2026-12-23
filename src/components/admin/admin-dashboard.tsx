"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
  User,
  Wrench,
  X,
} from "lucide-react";
import {
  deleteMessageAction,
  logoutAction,
  saveProfileAction,
  saveSiteSettingsAction,
  setMessageStatusAction,
} from "@/lib/actions";
import type {
  ActivityLog,
  CertificateEntry,
  ContactMessage,
  EducationEntry,
  ExperienceEntry,
  Profile,
  Project,
  ProjectImage,
  SiteSettings,
  Skill,
  SkillCategory,
  SocialLink,
} from "@/lib/types";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ProjectsPanel } from "./projects-panel";
import {
  CertificatesPanel,
  EducationPanel,
  ExperiencePanel,
  SkillsPanel,
  SocialLinksPanel,
} from "./collections-panel";
import {
  FieldLabel,
  GhostButton,
  ImageUploadControl,
  PrimaryButton,
  SelectInput,
  TextArea,
  TextInput,
} from "./ui";

type AdminTab =
  | "overview"
  | "profile"
  | "beyond"
  | "projects"
  | "skills"
  | "education"
  | "experience"
  | "certificates"
  | "social"
  | "messages"
  | "settings";

interface AdminDashboardProps {
  adminEmail: string;
  initialData: {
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
    backendMode: "supabase" | "local-store";
  };
}

const NAV: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & About", icon: User },
  { id: "beyond", label: "Beyond the Code", icon: Sparkles },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "social", label: "Social Links", icon: Link2 },
  { id: "messages", label: "Messages", icon: Inbox },
  { id: "settings", label: "Site Settings", icon: Settings },
];

export function AdminDashboard({ adminEmail, initialData }: AdminDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [profileForm, setProfileForm] = useState<Profile>(initialData.profile);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(initialData.site_settings);
  const [msgSearch, setMsgSearch] = useState("");
  const [msgFilter, setMsgFilter] = useState<"all" | "unread" | "read" | "archived">("all");
  const [saving, setSaving] = useState(false);

  const notify = (type: "success" | "error", msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => setToast(null), 4000);
  };

  const refresh = () => {
    router.refresh();
  };

  const publishedCount = initialData.projects.filter((p) => p.publication_status === "published").length;
  const draftCount = initialData.projects.filter((p) => p.publication_status === "draft").length;
  const unreadCount = initialData.contact_messages.filter((m) => m.status === "unread").length;

  const filteredMessages = useMemo(() => {
    return initialData.contact_messages.filter((m) => {
      if (msgFilter !== "all" && m.status !== msgFilter) return false;
      if (!msgSearch.trim()) return true;
      const q = msgSearch.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q)
      );
    });
  }, [initialData.contact_messages, msgFilter, msgSearch]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveProfileAction(profileForm);
    setSaving(false);
    if (!res.ok) return notify("error", res.error);
    notify("success", "Profile & homepage content saved.");
    refresh();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveSiteSettingsAction(settingsForm);
    setSaving(false);
    if (!res.ok) return notify("error", res.error);
    notify("success", "Site settings saved.");
    refresh();
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] lg:flex">
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-primary)] px-4 lg:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open admin menu"
          className="p-1.5"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-display text-xs font-semibold uppercase tracking-[0.16em]">
          Beyond the Code CMS
        </span>
        <ThemeToggle />
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-secondary)] transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-5">
          <Link href="/" className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            <span className="font-display text-xs font-semibold uppercase tracking-[0.14em]">
              BTC CMS
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`mb-0.5 flex w-full items-center justify-between px-3 py-2.5 text-left text-xs font-medium tracking-[0.04em] transition-colors ${
                  active
                    ? "bg-[var(--accent)] text-[#0A0A0A]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </span>
                {item.id === "messages" && unreadCount > 0 ? (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-semibold ${
                      active
                        ? "bg-[#0A0A0A] text-[#C5FF41]"
                        : "bg-[var(--accent)] text-[#0A0A0A]"
                    }`}
                  >
                    {unreadCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--border-subtle)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="truncate text-[11px] text-[var(--text-muted)]">
              {adminEmail}
            </span>
            <ThemeToggle />
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex flex-1 items-center justify-center gap-1 border border-[var(--border-subtle)] py-2 text-[11px] uppercase tracking-[0.1em] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Live Site
              <ArrowUpRight className="h-3 w-3" />
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex items-center justify-center border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:border-[var(--danger)] hover:text-[var(--danger)]"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 px-6 py-8 md:px-10 md:py-10">
        {/* Backend Mode Notice */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                initialData.backendMode === "supabase"
                  ? "bg-[#47CD89]"
                  : "bg-[var(--accent)]"
              }`}
            />
            <span className="font-medium text-[var(--text-primary)]">
              Backend:{" "}
              {initialData.backendMode === "supabase"
                ? "Supabase PostgreSQL & Auth"
                : "Local Persistent Store (data/portfolio.db.json)"}
            </span>
          </div>
          {initialData.backendMode === "local-store" ? (
            <span className="text-[11px] text-[var(--text-muted)]">
              Add Supabase env vars in .env.local to connect PostgreSQL & Supabase Storage.
            </span>
          ) : null}
        </div>

        {/* Toast Notification */}
        {toast ? (
          <div
            role="status"
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 border px-4 py-3 text-xs font-medium shadow-lg ${
              toast.type === "success"
                ? "border-[var(--accent)] bg-[#0A0A0A] text-[#F3F0E8]"
                : "border-[var(--danger)] bg-[#0A0A0A] text-[#F97066]"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-[#C5FF41]" />
            ) : null}
            <span>{toast.msg}</span>
          </div>
        ) : null}

        {/* OVERVIEW */}
        {tab === "overview" ? (
          <div className="space-y-10">
            <div>
              <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[var(--text-primary)]">
                Overview
              </h1>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Live counts from your portfolio database — zero fabricated metrics.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total Projects", value: initialData.projects.length, target: "projects" as AdminTab },
                { label: "Published Projects", value: publishedCount, target: "projects" as AdminTab },
                { label: "Draft Projects", value: draftCount, target: "projects" as AdminTab },
                { label: "Contact Messages", value: initialData.contact_messages.length, sub: `${unreadCount} unread`, target: "messages" as AdminTab },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setTab(stat.target)}
                  className="border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6 text-left transition-colors hover:border-[var(--accent)]"
                >
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    {stat.label}
                  </p>
                  <p className="font-display mt-3 text-4xl font-medium text-[var(--text-primary)]">
                    {stat.value}
                  </p>
                  {stat.sub ? (
                    <p className="mt-1 text-[11px] text-[var(--accent-ink)]">
                      {stat.sub}
                    </p>
                  ) : null}
                </button>
              ))}
            </div>

            <div className="border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
              <h2 className="font-display text-sm font-medium uppercase tracking-[0.14em] text-[var(--text-primary)]">
                Recent Activity
              </h2>
              {initialData.activity_logs.length === 0 ? (
                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  No recent activity logged yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
                  {initialData.activity_logs.slice(0, 8).map((log) => (
                    <li
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                    >
                      <span className="text-[var(--text-primary)]">
                        {log.summary}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}

        {/* PROFILE & ABOUT */}
        {tab === "profile" ? (
          <form onSubmit={handleSaveProfile} className="max-w-4xl space-y-6">
            <div>
              <h1 className="font-display text-2xl font-medium">
                Profile, Hero & About Me
              </h1>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Changes update the public homepage immediately on save.
              </p>
            </div>

            <div className="space-y-5 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <FieldLabel>Full Name</FieldLabel>
                  <TextInput
                    required
                    value={profileForm.full_name}
                    onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Brand Name</FieldLabel>
                  <TextInput
                    required
                    value={profileForm.brand_name}
                    onChange={(e) => setProfileForm({ ...profileForm, brand_name: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Professional Title</FieldLabel>
                  <TextInput
                    required
                    value={profileForm.title}
                    onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Main Technical Interest</FieldLabel>
                  <TextInput
                    value={profileForm.main_interest}
                    onChange={(e) => setProfileForm({ ...profileForm, main_interest: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Location</FieldLabel>
                  <TextInput
                    value={profileForm.location}
                    onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Public Email</FieldLabel>
                  <TextInput
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <FieldLabel>Availability Status</FieldLabel>
                <div className="mt-1.5 flex flex-wrap items-center gap-4">
                  <TextInput
                    value={profileForm.availability_status}
                    onChange={(e) => setProfileForm({ ...profileForm, availability_status: e.target.value })}
                    className="mt-0 flex-1"
                  />
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={profileForm.availability_active}
                      onChange={(e) => setProfileForm({ ...profileForm, availability_active: e.target.checked })}
                    />
                    <span>Active dot</span>
                  </label>
                </div>
              </div>

              <div>
                <FieldLabel>Hero Visual / Portrait</FieldLabel>
                <div className="mt-1.5">
                  <ImageUploadControl
                    value={profileForm.avatar_url}
                    onChange={(url) => setProfileForm({ ...profileForm, avatar_url: url })}
                  />
                </div>
              </div>

              <div>
                <FieldLabel>Hero Tagline</FieldLabel>
                <TextInput
                  required
                  value={profileForm.hero_tagline}
                  onChange={(e) => setProfileForm({ ...profileForm, hero_tagline: e.target.value })}
                />
              </div>

              <div>
                <FieldLabel>Hero Introduction</FieldLabel>
                <TextArea
                  rows={3}
                  value={profileForm.hero_intro}
                  onChange={(e) => setProfileForm({ ...profileForm, hero_intro: e.target.value })}
                />
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-5 space-y-4">
                <div>
                  <FieldLabel>About Headline</FieldLabel>
                  <TextInput
                    value={profileForm.about_headline}
                    onChange={(e) => setProfileForm({ ...profileForm, about_headline: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>About Introduction</FieldLabel>
                  <TextArea
                    rows={3}
                    value={profileForm.about_intro}
                    onChange={(e) => setProfileForm({ ...profileForm, about_intro: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Academic Background</FieldLabel>
                  <TextArea
                    rows={2}
                    value={profileForm.about_academic}
                    onChange={(e) => setProfileForm({ ...profileForm, about_academic: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Technical Philosophy</FieldLabel>
                  <TextArea
                    rows={2}
                    value={profileForm.about_philosophy}
                    onChange={(e) => setProfileForm({ ...profileForm, about_philosophy: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Approach to Building</FieldLabel>
                  <TextArea
                    rows={2}
                    value={profileForm.about_approach}
                    onChange={(e) => setProfileForm({ ...profileForm, about_approach: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <PrimaryButton type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Profile Changes"}
                </PrimaryButton>
              </div>
            </div>
          </form>
        ) : null}

        {/* BEYOND THE CODE */}
        {tab === "beyond" ? (
          <form onSubmit={handleSaveProfile} className="max-w-4xl space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-medium">
                  Beyond the Code
                </h1>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Edit the personal interests and perspectives displayed in the editorial spread.
                </p>
              </div>
              <GhostButton
                type="button"
                onClick={() =>
                  setProfileForm({
                    ...profileForm,
                    beyond_items: [
                      ...profileForm.beyond_items,
                      {
                        id: `beyond-${Date.now()}`,
                        index_label: `0${profileForm.beyond_items.length + 1}`,
                        title: "New Interest",
                        description: "Describe this interest...",
                      },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </GhostButton>
            </div>

            <div className="space-y-5 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
              <div>
                <FieldLabel>Section Headline</FieldLabel>
                <TextInput
                  value={profileForm.beyond_headline}
                  onChange={(e) => setProfileForm({ ...profileForm, beyond_headline: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                {profileForm.beyond_items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-3 border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs text-[var(--accent-ink)]">
                        Item {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setProfileForm({
                            ...profileForm,
                            beyond_items: profileForm.beyond_items.filter(
                              (b) => b.id !== item.id
                            ),
                          })
                        }
                        className="text-[var(--danger)] hover:opacity-80"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                      <TextInput
                        value={item.index_label}
                        onChange={(e) => {
                          const next = [...profileForm.beyond_items];
                          next[idx] = { ...item, index_label: e.target.value };
                          setProfileForm({ ...profileForm, beyond_items: next });
                        }}
                        placeholder="01"
                      />
                      <div className="sm:col-span-3">
                        <TextInput
                          value={item.title}
                          onChange={(e) => {
                            const next = [...profileForm.beyond_items];
                            next[idx] = { ...item, title: e.target.value };
                            setProfileForm({ ...profileForm, beyond_items: next });
                          }}
                          placeholder="Title"
                        />
                      </div>
                    </div>
                    <TextArea
                      rows={2}
                      value={item.description}
                      onChange={(e) => {
                        const next = [...profileForm.beyond_items];
                        next[idx] = { ...item, description: e.target.value };
                        setProfileForm({ ...profileForm, beyond_items: next });
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <PrimaryButton type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Beyond the Code"}
                </PrimaryButton>
              </div>
            </div>
          </form>
        ) : null}

        {tab === "projects" ? (
          <ProjectsPanel
            projects={initialData.projects}
            projectImages={initialData.project_images}
            onNotify={notify}
            onRefresh={refresh}
          />
        ) : null}

        {tab === "skills" ? (
          <SkillsPanel
            categories={initialData.skill_categories}
            skills={initialData.skills}
            onNotify={notify}
            onRefresh={refresh}
          />
        ) : null}

        {tab === "education" ? (
          <EducationPanel
            items={initialData.education}
            onNotify={notify}
            onRefresh={refresh}
          />
        ) : null}

        {tab === "experience" ? (
          <ExperiencePanel
            items={initialData.experience}
            onNotify={notify}
            onRefresh={refresh}
          />
        ) : null}

        {tab === "certificates" ? (
          <CertificatesPanel
            items={initialData.certificates}
            onNotify={notify}
            onRefresh={refresh}
          />
        ) : null}

        {tab === "social" ? (
          <SocialLinksPanel
            items={initialData.social_links}
            onNotify={notify}
            onRefresh={refresh}
          />
        ) : null}

        {/* CONTACT INBOX */}
        {tab === "messages" ? (
          <div className="space-y-6">
            <div>
              <h1 className="font-display text-2xl font-medium">
                Contact Inbox
              </h1>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Messages submitted through the public portfolio contact form.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={msgSearch}
                  onChange={(e) => setMsgSearch(e.target.value)}
                  placeholder="Search sender, email, or subject..."
                  className="w-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-2 pl-9 pr-3 text-sm focus:border-[var(--accent)] focus:outline-none"
                />
              </div>
              {(["all", "unread", "read", "archived"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setMsgFilter(st)}
                  className={`border px-3 py-2 text-[11px] font-medium uppercase tracking-[0.12em] ${
                    msgFilter === st
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[#0A0A0A]"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              {filteredMessages.length === 0 ? (
                <div className="p-10 text-center text-sm text-[var(--text-muted)]">
                  No messages found.
                </div>
              ) : (
                filteredMessages.map((msg) => (
                  <div key={msg.id} className="space-y-3 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-base font-medium text-[var(--text-primary)]">
                            {msg.subject}
                          </h3>
                          {msg.status === "unread" ? (
                            <span className="bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#0A0A0A]">
                              New
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {msg.name} ·{" "}
                          <a href={`mailto:${msg.email}`} className="underline">
                            {msg.email}
                          </a>{" "}
                          · {new Date(msg.created_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {msg.status !== "read" ? (
                          <GhostButton
                            type="button"
                            onClick={async () => {
                              const res = await setMessageStatusAction(msg.id, "read");
                              if (!res.ok) return notify("error", res.error);
                              notify("success", "Marked as read.");
                              refresh();
                            }}
                          >
                            Mark Read
                          </GhostButton>
                        ) : null}
                        {msg.status !== "archived" ? (
                          <GhostButton
                            type="button"
                            onClick={async () => {
                              const res = await setMessageStatusAction(msg.id, "archived");
                              if (!res.ok) return notify("error", res.error);
                              notify("success", "Archived.");
                              refresh();
                            }}
                          >
                            Archive
                          </GhostButton>
                        ) : null}
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm("Delete this message permanently?")) return;
                            const res = await deleteMessageAction(msg.id);
                            if (!res.ok) return notify("error", res.error);
                            notify("success", "Message deleted.");
                            refresh();
                          }}
                          aria-label="Delete message"
                          className="border border-[var(--border-subtle)] p-2 text-[var(--danger)] hover:border-[var(--danger)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                      {msg.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}

        {/* SITE SETTINGS */}
        {tab === "settings" ? (
          <form onSubmit={handleSaveSettings} className="max-w-3xl space-y-6">
            <div>
              <h1 className="font-display text-2xl font-medium">
                Site Settings & SEO
              </h1>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Global metadata, CTA labels, footer text, and default appearance.
              </p>
            </div>
            <div className="space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
              <div>
                <FieldLabel>Site Title (SEO)</FieldLabel>
                <TextInput
                  required
                  value={settingsForm.site_title}
                  onChange={(e) => setSettingsForm({ ...settingsForm, site_title: e.target.value })}
                />
              </div>
              <div>
                <FieldLabel>Meta Description</FieldLabel>
                <TextArea
                  rows={2}
                  required
                  value={settingsForm.site_description}
                  onChange={(e) => setSettingsForm({ ...settingsForm, site_description: e.target.value })}
                />
              </div>
              <div>
                <FieldLabel>SEO Keywords (comma-separated)</FieldLabel>
                <TextInput
                  value={settingsForm.seo_keywords}
                  onChange={(e) => setSettingsForm({ ...settingsForm, seo_keywords: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel>Primary Hero CTA</FieldLabel>
                  <TextInput
                    value={settingsForm.primary_cta_label}
                    onChange={(e) => setSettingsForm({ ...settingsForm, primary_cta_label: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Secondary Hero CTA</FieldLabel>
                  <TextInput
                    value={settingsForm.secondary_cta_label}
                    onChange={(e) => setSettingsForm({ ...settingsForm, secondary_cta_label: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel>Contact Email</FieldLabel>
                  <TextInput
                    type="email"
                    value={settingsForm.contact_email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, contact_email: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Default Theme</FieldLabel>
                  <SelectInput
                    value={settingsForm.default_theme}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        default_theme: e.target.value as "dark" | "light" | "system",
                      })
                    }
                  >
                    <option value="dark">Dark</option>
                    <option value="light">Light</option>
                    <option value="system">System Preference</option>
                  </SelectInput>
                </div>
              </div>
              <div>
                <FieldLabel>Footer Note</FieldLabel>
                <TextInput
                  value={settingsForm.footer_note}
                  onChange={(e) => setSettingsForm({ ...settingsForm, footer_note: e.target.value })}
                />
              </div>
              <div className="flex justify-end pt-3">
                <PrimaryButton type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Settings"}
                </PrimaryButton>
              </div>
            </div>
          </form>
        ) : null}
      </main>
    </div>
  );
}
