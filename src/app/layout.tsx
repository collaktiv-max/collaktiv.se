import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/config";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const description =
  "Collaktiv belönar dig som åker kollektivt med rabatter hos lokala företag – och hjälper företag att nå stadens resenärer.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Collaktiv – kollektivtrafik som lönar sig",
  description,
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: "Collaktiv",
    url: "/",
    title: "Collaktiv – bli belönad för ditt hållbara val",
    description,
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sv" className={`${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-[var(--color-brand-ink)]">
        {children}
      </body>
    </html>
  );
}
