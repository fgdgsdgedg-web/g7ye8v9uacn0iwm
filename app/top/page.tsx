import { Header } from '@/components/Header';
import { TopClient } from './TopClient';
import { getSession } from '@/lib/auth';
import { adminTgId } from '@/lib/telegram';

export const dynamic = 'force-dynamic';

export default async function TopPage() {
  const session = await getSession();
  const admin = !!(session && session.tgId === adminTgId());
  return (
    <main className="min-h-screen px-4 pb-16 pt-6">
      <Header nick={session?.nick} isAdmin={admin} />
      <div className="mt-6">
        <TopClient />
      </div>
    </main>
  );
}
