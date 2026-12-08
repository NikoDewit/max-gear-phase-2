/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * The root layout that wraps every page in the MaxGear app. It takes the current page as its children prop.
 *
 * It loads the global Tailwind styles, sets the site title and description, and places the SiteHeader
 * navigation bar above every page. It outputs the html and body tags with the header followed by
 * whichever page the user is viewing.
 */
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Site-wide metadata
export const metadata: Metadata = {
  title: "MaxGear",
  description: "MaxGear online sporting goods store",
};

// Root html/body wrapper, with the header above every page
export default function RootLayout({ children }: LayoutProps<"/">) {
export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}