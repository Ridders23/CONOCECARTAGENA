import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Toaster } from "@/components/ui/sonner";
import { getSiteSettings } from "@/lib/site-data";
import { buildThemeVariables } from "@/lib/theme";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Conoce Cartagena | Planes, Tours y Experiencias",
  description: "Descubre la magia de Cartagena. Reserva los mejores tours, pasadias en yates y experiencias unicas con confirmacion inmediata.",
  keywords: ["Cartagena", "Tours", "Yates", "Islas del Rosario", "Turismo", "Planes"],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const themeVariables = buildThemeVariables(settings.primaryColorHex);

  return (
    <html lang="es" className="scroll-smooth">
      <body style={themeVariables} className={`${inter.className} min-h-screen flex flex-col bg-background text-foreground`}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster richColors />
      </body>
    </html>
  );
}