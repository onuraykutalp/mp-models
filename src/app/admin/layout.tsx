import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/admin/PwaRegister";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — MP Admin" },
  robots: { index: false, follow: false },
  manifest: "/admin.webmanifest",
  applicationName: "Three15 Admin",
  appleWebApp: { capable: true, title: "Three15 Admin", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/pwa/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/pwa/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#f4f1ec",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin-light min-h-dvh antialiased">
      <PwaRegister />
      {children}
    </div>
  );
}
