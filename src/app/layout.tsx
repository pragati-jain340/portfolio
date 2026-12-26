import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BackgroundAnim from "@/components/BackgroundAnim";
import IntroLoader from "@/components/IntroLoader";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Pragati Jain | AI Engineer | ML & Deep Learning",
  description: "AI Engineer, Computer Vision Researcher, and Multimodal Systems builder.",
  icons: {
    icon: "/logo-icon.png",
    apple: "/logo-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Dark is the default so the page matches the intro video. The class can differ from
    // the server's once a visitor has chosen light, hence suppressHydrationWarning.
    <html lang="en" className="scroll-smooth dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: 'try{if(localStorage.getItem("theme")==="light")document.documentElement.classList.remove("dark")}catch(e){}',
          }}
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      {/* Extensions such as Grammarly can add body attributes before React hydrates. */}
      <body
        className={`${inter.variable} antialiased`}
        suppressHydrationWarning={process.env.NODE_ENV === "development"}
      >
        <IntroLoader />
        <BackgroundAnim />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
