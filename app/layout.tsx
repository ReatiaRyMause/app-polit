import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import SessionProvider from "@/components/SessionProvider";
import { auth } from "@/auth";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Inteligencia Política Integral",
  description: "Plataforma de análisis político, opinión pública y social listening",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const isAuthPage = false; // middleware handles redirects

  return (
    <html lang="es" className={`${geist.variable} h-full`}>
      <body className="min-h-full flex antialiased" style={{ backgroundColor: "var(--bg)", color: "var(--text)" }}>
        <SessionProvider>
          {session ? (
            <>
              <Sidebar />
              <main className="flex-1 overflow-auto">{children}</main>
            </>
          ) : (
            <main className="flex-1">{children}</main>
          )}
        </SessionProvider>
      </body>
    </html>
  );
}
