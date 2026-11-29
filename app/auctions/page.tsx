import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { AuctionsClient } from './AuctionsClient';

export const dynamic = 'force-dynamic';

export default async function AuctionsPage() {
  const session = await getSession();
  const admin = await isAdmin();
  return (
    <>
      <Header nick={session?.nick} isAdmin={admin} />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">Аукционы</h1>
        <AuctionsClient isAdmin={admin} />
      </main>
    </>
  );
}
