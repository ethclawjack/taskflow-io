import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ZiggieWidget } from "@/components/ZiggieWidget";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TaskFlow",
  description: "Project management platform powered by Ziggie AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <ZiggieWidget apiUrl="http://localhost:3001" appName="TaskFlow" />
      </body>
    </html>
  );
}
