import type { Metadata, Viewport } from 'next';
import '@fontsource/jersey-15/latin-400.css';
import '@/gaya/global.css';

export const metadata: Metadata = {
  title: 'Desktop Pixel',
  description:
    'Wallpaper desktop pixel art interaktif dengan cuaca nyata, widget produktivitas, dan kucing peliharaan.',
};

export const viewport: Viewport = {
  themeColor: '#2A1A22',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
