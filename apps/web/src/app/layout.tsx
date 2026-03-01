import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Speakly — Learn English with AI",
  description:
    "AI-powered English learning platform. Practice conversation, build vocabulary, track progress — speak with confidence.",
  keywords: ["learn english", "english learning", "AI tutor", "english practice"],
  openGraph: {
    title: "Speakly — Learn English with AI",
    description: "AI-powered English learning — speak with confidence.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: "12px", fontFamily: "Inter" },
          }}
        />
      </body>
    </html>
  );
}
