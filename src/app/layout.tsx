import "@fontsource-variable/cairo";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "react-day-picker/style.css";
import "./globals.css";
export const metadata = {
  icons: { icon: "/logo.png" },
  title: "سفريات سناء تورز | Sana Tours Kuwait",
  description: "معاينة البحث عن رحلات الطيران من الكويت ومقارنة أسعار الأمتعة",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html dir="rtl" lang="ar">
      <body>{children}</body>
    </html>
  );
}
