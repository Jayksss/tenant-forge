import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import Script from "next/script";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  display: "swap",
  weight: "45 920",
  variable: "--font-pretendard",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Tenant Forge — 서비스 생성 포털",
    template: "%s · Tenant Forge",
  },
  description:
    "기능 모듈을 조합해 게시판, 결제, 회원, 예약, 관리자 등을 갖춘 맞춤형 웹 서비스를 만드는 포털.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={`${pretendard.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="tenant-forge-theme-init" strategy="beforeInteractive">
          {themeInitScript()}
        </Script>
        {children}
      </body>
    </html>
  );
}
