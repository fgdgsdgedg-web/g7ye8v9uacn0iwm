import type { Metadata } from 'next';
import './globals.css';
import { Tracker } from '@/components/Tracker';
import { ThemeProvider } from '@/components/ThemeProvider';
import { BanGuard } from '@/components/BanGuard';
import { MaintenanceGuard } from '@/components/MaintenanceGuard';
import { DevtoolsGuard } from '@/components/DevtoolsGuard';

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
        <ThemeProvider />
        <BanGuard />
        <MaintenanceGuard />
        <DevtoolsGuard />
        {children}
      </body>
    </html>
  );
}
