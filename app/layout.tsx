import type { Metadata } from 'next';
import './globals.css';
import { Tracker } from '@/components/Tracker';

export const metadata: Metadata = {
  title: 'Furry Market',
  description: 'Digital market',
  robots: 'noindex, nofollow'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="antialiased">
        <Tracker />
        {children}
      </body>
    </html>
  );
}
