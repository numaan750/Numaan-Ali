import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { portfolio } from "@/data/portfolio";
import { siteConfig } from "@/config/site";
import { getSocialLinks } from "@/lib/content";
import { buildRootMetadata } from "@/lib/seo";
import { getBootScript } from "@/lib/boot-script";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

export const metadata = buildRootMetadata();

export const viewport = {
  themeColor: siteConfig.themeColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  const { site, ui, navigation, navbar, availability, contact } = portfolio;
  const socials = getSocialLinks().map(({ name, url }) => ({ name, url }));

  return (
    <html
      lang={site.language}
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: getBootScript() }} />
      </head>
      <body>
        <Link href="/" className="skip-link" data-scroll-section="main">
          {ui.skipToContent}
        </Link>
        <div className="atmosphere" aria-hidden="true" />
        <AppProviders cursorLabel={ui.cursorView}>
          <Navbar
            brand={{ name: site.brandName, initials: site.initials }}
            links={navigation}
            cta={navbar.cta}
            availability={availability}
            labels={ui}
            socials={socials}
            email={contact.email}
          />
          {children}
          <Footer />
        </AppProviders>
        <div className="grain" aria-hidden="true" />
      </body>
    </html>
  );
}
