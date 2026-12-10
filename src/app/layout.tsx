import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_TC, Noto_Serif_TC } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ApiKeySettings from "@/components/ApiKeySettings";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 中文字型檔案很大，不預先載入，由瀏覽器依需要分段下載
const notoSans = Noto_Sans_TC({
  variable: "--font-noto-sans",
  preload: false,
});

const notoSerif = Noto_Serif_TC({
  variable: "--font-noto-serif",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "AI 面試模擬器｜下一場面試，先在這裡練過",
    template: "%s｜AI 面試模擬器",
  },
  description: "貼上職缺描述，AI 面試官依職缺出題、追問，最後給出三面向評分與逐題參考回答。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-Hant"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSans.variable} ${notoSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter />
        <ApiKeySettings />
      </body>
    </html>
  );
}
