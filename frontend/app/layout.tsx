import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "smart url shortener",
  description: "create smart short links and monitor clicks in realtime",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
