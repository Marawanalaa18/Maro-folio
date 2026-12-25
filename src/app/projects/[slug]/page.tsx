import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Code2, Globe } from "lucide-react";
import {
  getPublicPortfolioBundle,
  getPublishedProjectBySlug,
} from "@/lib/repository";
import { ScrollProgressBar } from "@/components/ui/scroll-progress";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} — Beyond the Code`,
      description: project.summary,
      images: project.main_image_url ? [project.main_image_url] : undefined,
    },
    alternates: {
      canonical: `/projects/${project.slug}`,
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [project, bundle] = await Promise.all([
    getPublishedProjectBySlug(slug),
    getPublicPortfolioBundle(),
  ]);

  if (!project) {
    notFound();
  }

  const total = bundle.projects.length;
  const currentIdx = bundle.projects.findIndex((p) => p.slug === slug);
  const prevProject =
    currentIdx >= 0 && total > 1
      ? bundle.projects[(currentIdx - 1 + total) % total]
      : null;
  const nextProject =
    currentIdx >= 0 && total > 1
      ? bundle.projects[(currentIdx + 1) % total]
      : null;
  const num = String(Math.max(1, currentIdx + 1)).padStart(2, "0");

  return (
    <>
      <ScrollProgressBar />
      <SiteHeader brandName={bundle.profile.brand_name} />
      <main className="min-h-screen bg-[var(--bg-primary)] pb-24">
        {/* Full-Bleed Dramatic Case-Study Cover */}
        <section className="relative flex min-h-[76svh] flex-col justify-end overflow-hidden bg-[#080808] pt-28 pb-12 md:pb-16">
          {project.main_image_url ? (
            <Image
              src={project.main_image_url}
              alt={`${project.title} cover visual`}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-70"
            />
          ) : null}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/45 to-[#080808]/55"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 md:px-10 lg:px-14">
            <Link
              href="/#projects"
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#F4F1E9]/75 transition-colors hover:text-[#C5FF41]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Case Studies</span>
            </Link>

            <div className="mt-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em]">
                  <span className="text-[#C5FF41]">Case {num}</span>
                  <span className="text-[#F4F1E9]/40">·</span>
                  <span className="text-[#F4F1E9]/80">{project.category}</span>
                  <span className="text-[#F4F1E9]/40">·</span>
                  <span className="text-[#F4F1E9]/65">{project.project_date}</span>
                </div>
                <h1 className="font-display mt-3 text-[clamp(2.6rem,7.2vw,6.8rem)] font-medium uppercase leading-[0.92] tracking-[-0.04em] text-[#F4F1E9]">
                  {project.title}
                </h1>
                {project.subtitle ? (
                  <p className="font-editorial mt-4 text-lg text-[#F4F1E9]/75 md:text-2xl">
                    {project.subtitle}
                  </p>
                ) : null}
              </div>

              {project.github_url || project.live_demo_url ? (
                <div className="flex shrink-0 flex-wrap gap-3">
                  {project.github_url ? (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 border border-[#F4F1E9]/35 bg-[#080808]/60 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F4F1E9] transition-colors hover:border-[#C5FF41] hover:text-[#C5FF41]"
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      <span>Source Code</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                  {project.live_demo_url ? (
                    <a
                      href={project.live_demo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#C5FF41] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#080808] transition-opacity hover:opacity-90"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>Live Preview</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* Content Spread */}
        <article className="mx-auto max-w-[1600px] px-5 pt-20 md:px-10 md:pt-28 lg:px-14">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
            <div className="space-y-16 lg:col-span-8">
              <section>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
                  01 / Overview
                </p>
                <p className="font-editorial mt-5 text-xl leading-relaxed text-[var(--text-primary)] md:text-2xl">
                  {project.overview || project.summary}
                </p>
              </section>

              {project.problem || project.solution ? (
                <div className="hairline-t grid grid-cols-1 gap-10 pt-12 md:grid-cols-2">
                  {project.problem ? (
                    <section>
                      <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                        02 / The Problem
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                        {project.problem}
                      </p>
                    </section>
                  ) : null}
                  {project.solution ? (
                    <section>
                      <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                        03 / The Approach
                      </p>
                      <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] md:text-base">
                        {project.solution}
                      </p>
                    </section>
                  ) : null}
                </div>
              ) : null}

              {project.features.length > 0 ? (
                <section className="hairline-t pt-12">
                  <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
                    04 / Key Features
                  </p>
                  <ul className="mt-6 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                    {project.features.map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-baseline gap-6 py-5 text-sm text-[var(--text-primary)] md:text-base"
                      >
                        <span className="font-display text-xs text-[var(--accent-ink)]">
                          0{i + 1}
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>

            {/* Sticky Technical Ledger */}
            <aside className="lg:col-span-4">
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-7 lg:sticky lg:top-28">
                <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
                  Technology Stack
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="hairline-t mt-8 pt-6 space-y-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                      Category
                    </p>
                    <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                      {project.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                      Status
                    </p>
                    <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                      {project.project_date}
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Gallery */}
          {project.images && project.images.length > 0 ? (
            <section className="hairline-t mt-24 pt-14">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
                05 / Visual Archive
              </p>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                {project.images.map((img) => (
                  <figure
                    key={img.id}
                    className="overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
                  >
                    <div className="relative aspect-[16/10] w-full">
                      <Image
                        src={img.image_url}
                        alt={img.alt_text || img.caption || project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                    {img.caption ? (
                      <figcaption className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                        {img.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          {/* Previous / Next Case Study Navigation */}
          {prevProject || nextProject ? (
            <div className="hairline-t mt-28 grid grid-cols-1 gap-8 pt-12 md:grid-cols-2">
              {prevProject ? (
                <Link
                  href={`/projects/${prevProject.slug}`}
                  className="group flex flex-col items-start gap-2"
                >
                  <span className="inline-flex items-center gap-2 font-display text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)] group-hover:text-[var(--accent-ink)]">
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                    Previous Case Study
                  </span>
                  <span className="font-display text-2xl font-medium uppercase tracking-[-0.03em] text-[var(--text-primary)] group-hover:text-[var(--accent-ink)] md:text-4xl">
                    {prevProject.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}

              {nextProject ? (
                <Link
                  href={`/projects/${nextProject.slug}`}
                  className="group flex flex-col items-start gap-2 md:items-end md:text-right"
                >
                  <span className="inline-flex items-center gap-2 font-display text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)] group-hover:text-[var(--accent-ink)]">
                    Next Case Study
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                  <span className="font-display text-2xl font-medium uppercase tracking-[-0.03em] text-[var(--text-primary)] group-hover:text-[var(--accent-ink)] md:text-4xl">
                    {nextProject.title}
                  </span>
                </Link>
              ) : null}
            </div>
          ) : null}
        </article>
      </main>
      <SiteFooter
        brandName={bundle.profile.brand_name}
        fullName={bundle.profile.full_name}
        footerNote={bundle.siteSettings.footer_note}
        socialLinks={bundle.socialLinks}
      />
    </>
  );
}
