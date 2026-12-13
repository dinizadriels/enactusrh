import type { Metadata, Viewport } from "next";
import { Montserrat, Inter } from "next/font/google";
import { InstallProvider } from "@/components/install-app";
import { ServiceWorker } from "@/components/service-worker";
import { HOME_TITLE, pageTitle } from "@/lib/page-title";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#fcfaf4",
};

export const metadata: Metadata = {
  applicationName: "RH Enactus",
  appleWebApp: { capable: true, title: "RH Enactus", statusBarStyle: "default" },
  title: {
    template: pageTitle("%s"),
    default: HOME_TITLE,
  },
  description:
    "Conheça o time Enactus da UniMetrocamp Wyden, em Campinas, e acompanhe os comunicados, a agenda e o processo seletivo.",
  openGraph: {
    images: [{
      url: "https://rhenactus.tech/rh-enactus.png",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "rh enactus. — UniMetrocamp Campinas",
    }],
  },
  icons: {
    icon: { url: "/logo-enactus-brasil.svg", type: "image/svg+xml", sizes: "any" },
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${montserrat.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
        />
      </head>
      <body>
        <InstallProvider>{children}</InstallProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
