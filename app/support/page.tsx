import { redirect } from 'next/navigation';
import { Header } from '@/components/Header';
import { getSession, isAdmin } from '@/lib/auth';
import { SupportClient } from './SupportClient';

export const dynamic = 'force-dynamic';

export default async function SupportPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  const admin = await isAdmin();
  return (
    <>
      <Header nick={session.nick} isAdmin={admin} />
      <main className="mx-auto max-w-lg px-4 py-8">
        <h1 className="mb-4 text-xl font-bold">Поддержка</h1>
        <SupportClient />
      </main>
    </>
  );
}
