import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Code2, Globe } from "lucide-react";
import {
  getPublicPortfolioBundle,
  getPublishedProjectBySlug,
} from "@/lib/repository";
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

  const currentIdx = bundle.projects.findIndex((p) => p.slug === slug);
  const nextProject =
    currentIdx >= 0 && bundle.projects.length > 1
      ? bundle.projects[(currentIdx + 1) % bundle.projects.length]
      : null;

  return (
    <>
      <SiteHeader brandName={bundle.profile.brand_name} />
      <main className="min-h-screen bg-[var(--bg-primary)] pt-28 pb-24 md:pt-36">
        <article className="mx-auto max-w-[1280px] px-6 md:px-10 lg:px-14">
          {/* Back link */}
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-ink)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Selected Work</span>
          </Link>

          {/* Header */}
          <header className="mt-10 border-b border-[var(--border-subtle)] pb-10">
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
              <span className="text-[var(--accent-ink)]">{project.category}</span>
              <span>·</span>
              <span>{project.project_date}</span>
            </div>
            <h1 className="font-display mt-4 text-[clamp(2.4rem,6vw,5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)]">
              {project.title}
            </h1>
            {project.subtitle ? (
              <p className="font-editorial mt-4 text-xl text-[var(--text-secondary)] md:text-2xl">
                {project.subtitle}
              </p>
            ) : null}

            {/* External links */}
            {(project.github_url || project.live_demo_url) ? (
              <div className="mt-8 flex flex-wrap gap-3">
                {project.github_url ? (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-[var(--border-strong)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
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
                    className="inline-flex items-center gap-2 bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0A0A0A] transition-opacity hover:opacity-90"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    <span>Live Preview</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </div>
            ) : (
              <p className="mt-6 text-xs text-[var(--text-muted)]">
                Repository and live demo links can be added via the Admin Dashboard.
              </p>
            )}
          </header>

          {/* Hero Image */}
          {project.main_image_url ? (
            <div className="relative mt-12 aspect-[16/9] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
              <Image
                src={project.main_image_url}
                alt={`${project.title} preview`}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover"
              />
            </div>
          ) : null}

          {/* Content Grid */}
          <div className="mt-16 grid grid-cols-1 gap-14 lg:grid-cols-12">
            <div className="space-y-12 lg:col-span-8">
              <section>
                <h2 className="font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
                  Overview
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                  {project.overview || project.summary}
                </p>
              </section>

              {(project.problem || project.solution) ? (
                <div className="hairline-t grid grid-cols-1 gap-10 pt-10 md:grid-cols-2">
                  {project.problem ? (
                    <section>
                      <h2 className="font-display text-xs uppercase tracking-[0.18em] text-[var(--text-primary)]">
                        The Problem
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.problem}
                      </p>
                    </section>
                  ) : null}
                  {project.solution ? (
                    <section>
                      <h2 className="font-display text-xs uppercase tracking-[0.18em] text-[var(--text-primary)]">
                        The Approach
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.solution}
                      </p>
                    </section>
                  ) : null}
                </div>
              ) : null}

              {project.features.length > 0 ? (
                <section className="hairline-t pt-10">
                  <h2 className="font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
                    Key Features
                  </h2>
                  <ul className="mt-5 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                    {project.features.map((feat, i) => (
                      <li
                        key={i}
                        className="flex items-baseline gap-4 py-4 text-sm text-[var(--text-primary)]"
                      >
                        <span className="font-display text-xs text-[var(--text-muted)]">
                          0{i + 1}
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
            </div>

            {/* Sidebar metadata */}
            <aside className="lg:col-span-4">
              <div className="border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-6">
                <h2 className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Technologies
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="border border-[var(--border-strong)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="hairline-t mt-8 pt-6">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    Status
                  </p>
                  <p className="mt-1 text-sm font-medium capitalize text-[var(--text-primary)]">
                    {project.project_date}
                  </p>
                </div>
              </div>
            </aside>
          </div>

          {/* Gallery */}
          {project.images && project.images.length > 0 ? (
            <section className="hairline-t mt-20 pt-14">
              <h2 className="font-display text-xs uppercase tracking-[0.18em] text-[var(--accent-ink)]">
                Gallery
              </h2>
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

          {/* Next Project */}
          {nextProject ? (
            <div className="hairline-t mt-24 pt-12">
              <p className="font-display text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Next Case Study
              </p>
              <Link
                href={`/projects/${nextProject.slug}`}
                className="group mt-4 flex items-center justify-between gap-6"
              >
                <span className="font-display text-[clamp(1.8rem,4vw,3.5rem)] font-medium tracking-[-0.03em] text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent-ink)]">
                  {nextProject.title}
                </span>
                <ArrowUpRight className="h-8 w-8 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[var(--accent-ink)]" />
              </Link>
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
