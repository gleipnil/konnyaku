import type { Metadata } from "next";
import "./globals.css";
import ClientProvider from "@/components/auth/ClientProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Konnyaku - イベント情報管理システム",
  description: "首都圏の美術館・博物館・イベント情報をキュレーション",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
        <ClientProvider>
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </ClientProvider>
      </body>
    </html>
  );
}
