import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

// SUIT (SIL Open Font License). 가변 폰트 하나로 본문부터 굵은 가격 표시까지 처리합니다.
const suit = localFont({
  src: "./fonts/SUIT-Variable.woff2",
  variable: "--font-suit",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "오늘결", template: "%s | 오늘결" },
  description: "제형으로 고르는 뷰티 스토어 (포트폴리오용 데모, 상품은 모두 가상입니다)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${suit.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-white"
        >
          본문으로 건너뛰기
        </a>
        <SiteHeader />
        <main id="main" className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6">
          {children}
        </main>
        <footer className="border-t border-line">
          <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-sub sm:px-6">
            포트폴리오용 데모입니다. 브랜드, 상품, 가격, 리뷰 수는 모두 가상이며 실제로 주문되지 않습니다.
          </p>
        </footer>
      </body>
    </html>
  );
}
