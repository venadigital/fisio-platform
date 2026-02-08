import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Sans } from "next/font/google";
import { PwaRegister } from "@/components/PwaRegister";
import { OfflineSync } from "@/components/OfflineSync";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "600", "700"]
});

const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "Centro Fisio · Plataforma Clínica",
  description: "Extensión digital de sesiones de fisioterapia y rehabilitación."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${fraunces.variable} ${plex.variable} antialiased`}>
        <PwaRegister />
        <OfflineSync />
        {children}
      </body>
    </html>
  );
}
