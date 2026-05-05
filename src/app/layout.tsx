import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nghe Truyện — Admin",
  description: "Bảng điều khiển quản trị nội dung",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
