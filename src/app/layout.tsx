import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, Manrope } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { CustomCursor } from "@/components/ui/custom-cursor";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Beyond the Code — Marawan Alaa",
    template: "%s | Beyond the Code",
  },
  description:
    "Personal portfolio of Marawan Alaa — Full-Stack Web Developer focused on C# / .NET development and modern web architecture. Student at Faculty of Computers and Information, Minia University, Egypt.",
  keywords: [
    "Marawan Alaa",
    "Beyond the Code",
    "Full-Stack Web Developer",
    "C#",
    ".NET",
    "ASP.NET Core MVC",
    "Next.js",
    "Minia University",
    "Software Engineer Portfolio",
  ],
  authors: [{ name: "Marawan Alaa" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title: "Beyond the Code — Marawan Alaa",
    description:
      "Full-Stack Web Developer focused on C# / .NET development and thoughtful, real-world web applications.",
    siteName: "Beyond the Code",
  },
  twitter: {
    card: "summary_large_image",
    title: "Beyond the Code — Marawan Alaa",
    description:
      "Full-Stack Web Developer focused on C# / .NET development and modern web applications.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
    { media: "(prefers-color-scheme: light)", color: "#F3F0E8" },
  ],
};

// Prevent theme flash before hydration
const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('btc-theme');
    var theme = stored || 'dark';
    var root = document.documentElement;
    if (theme === 'system') {
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', prefersDark);
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${manrope.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[#C5FF41] selection:text-[#0A0A0A]">
        <ThemeProvider>
          <div className="editorial-grain" aria-hidden="true" />
          <CustomCursor />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
