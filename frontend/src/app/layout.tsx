import type { Metadata } from "next";
import { Chivo, Geist } from "next/font/google";
import "./globals.css";
import "@/app/(produtos)/meu-ensaio-de-natal/tema.css";
import MetaPixel from "@/components/MetaPixel";
import { PRODUCTS } from "@/config/product";
import { siteDescription, siteName, siteTitle, siteUrl } from "@/config/site";
import { UsuarioProvider } from "@/contexts/UsuarioContext";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const chivo = Chivo({
  variable: "--font-chivo",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  applicationName: siteName,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName,
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
  authors: [{ name: "TecZed", url: "https://www.teczed.com.br" }],
  creator: "TecZed",
  publisher: "TecZed",
  icons: {
    icon: [
      { url: "/icons/favicon.ico", sizes: "any" },
      { url: "/icons/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/icons/favicon-32x32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/icons/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={cn("h-full", "antialiased", chivo.variable, geist.variable)}
    >
      <body className="flex min-h-full flex-col">
        <MetaPixel
          landings={Object.values(PRODUCTS).map((produto) => produto.landing)}
        />
        <UsuarioProvider>{children}</UsuarioProvider>
      </body>
    </html>
  );
}
