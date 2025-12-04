import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/contexts/ThemeContext";

export const metadata: Metadata = {
  title: "Todo Quest",
  description: "픽셀 스타일 할 일 관리 앱",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="scanlines">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
