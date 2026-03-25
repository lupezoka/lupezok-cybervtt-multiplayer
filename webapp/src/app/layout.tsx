import type { Metadata } from "next";
import { Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const shareTechMono = Share_Tech_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-share-tech",
});

export const metadata: Metadata = {
  title: "Neural Link",
  description: "MVP cyberpunk para fichas de RPG, HUD do mestre e login visual.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`h-full antialiased ${shareTechMono.variable}`}>
      <body suppressHydrationWarning className="min-h-dvh bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
