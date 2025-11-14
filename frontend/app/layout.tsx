import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Sans_SC } from 'next/font/google';
import './globals.css';
import { AnimatePresenceProvider } from '@/components/providers/AnimatePresenceProvider';
import { SWRProvider } from '@/components/providers/SWRProvider';
import { Toaster } from '@/components/ui/toaster';

// Configure Inter font for Latin characters
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

// Configure Noto Sans SC for Chinese characters
const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  display: 'swap',
  variable: '--font-noto-sans-sc',
});

export const metadata: Metadata = {
  title: 'Photo Gallery | 图库',
  description: 'A modern photo gallery application with EXIF support and live photos',
  keywords: ['photo', 'gallery', 'EXIF', 'photography', '图库', '摄影'],
  authors: [{ name: 'Photo Gallery Team' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className={`${inter.variable} ${notoSansSC.variable}`}>
      <body className="font-sans antialiased">
        <SWRProvider>
          <AnimatePresenceProvider>{children}</AnimatePresenceProvider>
        </SWRProvider>
        <Toaster />
      </body>
    </html>
  );
}
