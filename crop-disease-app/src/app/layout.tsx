import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { Navbar } from "@/components/layout/navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CropGuard AI — Detect. Diagnose. Recover.",
  description:
    "AI-powered crop disease detection. Upload a photo of your crop and get instant diagnosis with treatment recommendations.",
  keywords: [
    "crop disease detection",
    "plant disease AI",
    "agriculture AI",
    "crop health",
    "disease diagnosis",
  ],
  authors: [{ name: "CropGuard AI" }],
  openGraph: {
    title: "CropGuard AI — Detect. Diagnose. Recover.",
    description: "AI-powered crop disease detection and treatment recommendations",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} noise`}>
        <Navbar />
        <main>{children}</main>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#0f1a12",
              color: "#dcfce7",
              border: "1px solid rgba(34,197,94,0.25)",
              fontFamily: "Inter, sans-serif",
            },
            success: {
              iconTheme: { primary: "#22c55e", secondary: "#052e16" },
            },
            error: {
              iconTheme: { primary: "#ef4444", secondary: "#1a0505" },
            },
          }}
        />
      </body>
    </html>
  );
}
