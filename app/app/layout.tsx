import type { Metadata , Viewport  } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  title: "SketchConnect",
  description: "SketchConnect: A fun drawing and guessing game.",
  keywords: [
    "drawing game",
    "guessing game",
    "multiplayer game",
    "online drawing",
    "fun game",
    "art game",
    "sketch and guess"
  ],
  metadataBase: new URL('https://sketchconnect.example.com'),
  robots: "index, follow, cache",
  alternates: {
    canonical: 'https://sketchconnect.vercel.app',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Toaster position="top-left" reverseOrder={false} />
        {children}

        {/* JSON-LD for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "SketchConnect",
              url: "https://sketchconnect.vercel.app",
              description:
                "SketchConnect: A fun drawing and guessing game.",
            }),
          }}
        />
      </body>
    </html>
  );
}