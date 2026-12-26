import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shiksha — learn India's languages by speaking",
  description:
    "A voice-first playground where children learn Indian languages with words, stories and a talking parrot. Powered by Sarvam AI.",
};

export const viewport: Viewport = {
  themeColor: "#12183A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
