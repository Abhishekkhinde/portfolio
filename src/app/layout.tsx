import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "Abhishek Khinde — Software Engineer",
  description: "Portfolio — software engineer building mobile and web products.",
  icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" } },
};

// Runs before first paint so a saved light theme doesn't flash dark.
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch{}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The theme script edits this class before React hydrates.
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
