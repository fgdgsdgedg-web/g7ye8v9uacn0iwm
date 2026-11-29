import type { Metadata } from 'next';
import './globals.css';
import './styles-extra.css';
import { Tracker } from '@/components/Tracker';
import { ThemeProvider } from '@/components/ThemeProvider';
import { BanGuard } from '@/components/BanGuard';
import { MaintenanceGuard } from '@/components/MaintenanceGuard';
import { DevtoolsGuard } from '@/components/DevtoolsGuard';
import { LivingBg } from '@/components/LivingBg';
import { ThemeFx } from '@/components/ThemeFx';
import { Banner } from '@/components/Banner';
import { Footer } from '@/components/Footer';
import { SubGuard } from '@/components/SubGuard';

export const metadata: Metadata = {
  title: 'Furry Market',
  description: 'Digital market',
  robots: 'noindex, nofollow'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="antialiased">
        <LivingBg />
        <ThemeFx />
        <Tracker />
        <ThemeProvider />
        <BanGuard />
        <SubGuard />
        <MaintenanceGuard />
        <DevtoolsGuard />
        <div className="relative z-10 flex min-h-screen flex-col">
          <div className="flex-1">{children}</div>
          <Footer />
        </div>
        <Banner />
      </body>
    </html>
  );
}
