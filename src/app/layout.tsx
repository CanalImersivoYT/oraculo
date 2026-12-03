import type { Metadata, Viewport } from "next";
import { SCRIPT_TEMA } from "@/components/chave-tema";
import "./globals.css";

export const metadata: Metadata = {
  title: "Oráculo",
  description: "Saiba o lucro real de cada lanche e do mês, já descontando a taxa do iFood.",
  applicationName: "Oráculo",
  appleWebApp: { capable: true, title: "Oráculo", statusBarStyle: "default" },
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#059669" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
