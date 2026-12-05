import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Generator - Team Kalki",
  description: "Generate and notarize AI content with cryptographic proof",
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🛡️</text></svg>",
        type: "image/svg+xml",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script src="https://js.puter.com/v2/"></script>
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
