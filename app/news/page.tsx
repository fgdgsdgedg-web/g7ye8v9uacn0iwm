import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { NewsClient } from './NewsClient';

export const dynamic = 'force-dynamic';

export default async function NewsPage() {
  const session = await getSession();
  const admin = await isAdmin();
  return (
    <>
      <Header nick={session?.nick} isAdmin={admin} />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-4 text-xl font-bold text-purple-100">Новости</h1>
        <NewsClient />
      </main>
    </>
  );
}
