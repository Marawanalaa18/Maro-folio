import type { Metadata } from "next";
import { getPublicPortfolioBundle } from "@/lib/repository";
import { CinematicPreloader } from "@/components/ui/cinematic-preloader";
import { ScrollProgressBar } from "@/components/ui/scroll-progress";
import { SiteHeader } from "@/components/public/site-header";
import { HeroSection } from "@/components/public/hero-section";
import { AboutSection } from "@/components/public/about-section";
import { SkillsSection } from "@/components/public/skills-section";
import { ProjectsSection } from "@/components/public/projects-section";
import { TimelineSection } from "@/components/public/timeline-section";
import { BeyondSection } from "@/components/public/beyond-section";
import { ContactSection } from "@/components/public/contact-section";
import { SiteFooter } from "@/components/public/site-footer";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { siteSettings } = await getPublicPortfolioBundle();
  return {
    title: siteSettings.site_title,
    description: siteSettings.site_description,
    keywords: siteSettings.seo_keywords
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

export default async function HomePage() {
  const {
    profile,
    skillCategories,
    projects,
    education,
    experience,
    certificates,
    socialLinks,
    siteSettings,
  } = await getPublicPortfolioBundle();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.full_name,
    jobTitle: profile.title,
    affiliation: {
      "@type": "CollegeOrUniversity",
      name: "Minia University — Faculty of Computers and Information",
    },
    sameAs: socialLinks.map((l) => l.url),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CinematicPreloader />
      <ScrollProgressBar />
      <SiteHeader brandName={profile.brand_name} />
      <main id="main-content" className="min-h-screen">
        <HeroSection profile={profile} settings={siteSettings} />
        <AboutSection profile={profile} />
        <SkillsSection categories={skillCategories} />
        <ProjectsSection projects={projects} />
        <TimelineSection
          education={education}
          experience={experience}
          certificates={certificates}
        />
        <BeyondSection profile={profile} />
        <ContactSection
          email={siteSettings.contact_email || profile.email}
          socialLinks={socialLinks}
        />
      </main>
      <SiteFooter
        brandName={profile.brand_name}
        fullName={profile.full_name}
        footerNote={siteSettings.footer_note}
        socialLinks={socialLinks}
      />
    </>
  );
}
