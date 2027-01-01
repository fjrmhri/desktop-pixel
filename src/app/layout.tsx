import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/space-grotesk/wght.css';
import '@/gaya/global.css';

export const metadata: Metadata = {
  title: 'Desktop Pixel',
  description:
    'Panel kerja hitam putih untuk wallpaper desktop, dengan gambar sendiri atau adegan pixel art sebagai latar.',
};

export const viewport: Viewport = {
  themeColor: '#000000',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
