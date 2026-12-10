import type { Metadata } from "next";
import { DM_Sans, Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Hang a Wish 🎄 Decorate a tree together for someone you love",
  description: "Friends and family each hang a wish on one Christmas tree. Your loved one unwraps them all at the moment you choose.",
};

const display = Inter({
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
  subsets: ["latin"],
});

const geistSans = DM_Sans({
  variable: "--font-sans",
  weight: ["400", "500", "600"],
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.className} ${display.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
