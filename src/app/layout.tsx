import type { Metadata, Viewport } from 'next';
import '@fontsource/silkscreen/400.css';
import '@fontsource/silkscreen/700.css';
import '@fontsource/vt323/400.css';
import '@/gaya/global.css';

export const metadata: Metadata = {
  title: 'Desktop Pixel',
  description:
    'Wallpaper desktop pixel art interaktif dengan cuaca nyata, widget produktivitas, dan kucing peliharaan.',
};

export const viewport: Viewport = {
  themeColor: '#110F17',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
