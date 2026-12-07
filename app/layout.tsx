import type { Metadata } from "next";
import "./globals.css";

// Site-wide metadata
export const metadata: Metadata = {
  title: "MaxGear",
  description: "MaxGear online sporting goods store",
};

// Root html/body wrapper
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
