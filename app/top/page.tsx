import { Nav } from '@/components/Nav';
import { TopClient } from './TopClient';

export const dynamic = 'force-dynamic';

export default function TopPage() {
  return (
    <main className="min-h-screen px-4 pb-16 pt-6">
      <Nav />
      <div className="mt-6">
        <TopClient />
      </div>
    </main>
  );
}
