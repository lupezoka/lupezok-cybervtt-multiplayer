import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-dvh bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
