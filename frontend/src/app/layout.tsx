import type { Metadata, Viewport } from "next";
import { Michroma, Montserrat } from "next/font/google";

import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import AutoRefresh from "@/components/layout/AutoRefresh";
import NetworkStatus from "@/components/layout/NetworkStatus";
import { socialLinks } from "@/components/layout/SocialLinks";
import { AuthProvider } from "@/components/forms/AuthProvider";
import { getSettings } from "@/lib/api";
import { SITE_NAME, SITE_URL, SLOGAN } from "@/lib/config";

import "./globals.css";

// Polices de la charte : Michroma (titres) + Montserrat (texte courant)
const michroma = Michroma({ weight: "400", subsets: ["latin"], variable: "--font-michroma", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} – Microfinance au Cameroun`, template: `%s | ${SITE_NAME}` },
  description:
    "Infinia Finance SA, établissement de microfinance au Cameroun : épargne journalière, crédit petit commerce, " +
    "financements PME et services numériques pour les commerçants, artisans et travailleurs de l'informel.",
  // favicon.ico (16/32/48 px) pour les navigateurs et Google, PNG pour les écrans haute résolution
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "Infinia", statusBarStyle: "default" },
  formatDetection: { telephone: true },
  openGraph: {
    type: "website",
    locale: "fr_CM",
    siteName: SITE_NAME,
    title: `${SITE_NAME} – ${SLOGAN}`,
    images: [{ url: "/images/informel/commercantes-bafia.webp", width: 1400, height: 918 }],
  },
};

/** Mobile first : largeur de l'appareil, zoom autorisé (accessibilité), couleur de la barre du navigateur. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1C449C",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    name: SITE_NAME,
    slogan: SLOGAN,
    url: SITE_URL,
    logo: `${SITE_URL}/brand/logo-infinia.png`,
    telephone: settings?.phone,
    email: settings?.email,
    address: { "@type": "PostalAddress", addressLocality: "Douala", addressCountry: "CM" },
    sameAs: socialLinks(settings).map((n) => n.href),
  };

  return (
    <html lang="fr" className={`${michroma.variable} ${montserrat.variable}`}>
      <body>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-white focus:p-3">
          Aller au contenu
        </a>
        <AuthProvider>
          <Header />
          <main id="contenu">{children}</main>
          <Footer settings={settings} />
          <NetworkStatus />
          <AutoRefresh />
        </AuthProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </body>
    </html>
  );
}
