import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Conoce Cartagena | Planes, Tours y Experiencias",
  description: "Descubre la magia de Cartagena. Reserva los mejores tours, pasadías en yates y experiencias únicas con confirmación inmediata.",
  keywords: ["Cartagena", "Tours", "Yates", "Islas del Rosario", "Turismo", "Planes"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className={`${inter.className} min-h-screen flex flex-col bg-background text-foreground`}>
        <Header />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
